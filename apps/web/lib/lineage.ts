/**
 * Honey Chain — Lineage Engine
 * 
 * Implements the Directed Acyclic Graph (DAG) for supply chain ancestry.
 * Each supply-chain event creates a LineageNode. At packaging, the graph
 * branches: 1 PACKAGING parent → N BOTTLE children.
 * 
 * Walking up parentId from any BOTTLE node reconstructs:
 *   BOTTLE → PACKAGING → LAB_REPORT → TRANSFER_ACCEPTED → TRANSFER_INITIATED → HARVEST
 */

import { prisma } from "@/lib/prisma";
import { keccak256, toUtf8Bytes, solidityPackedKeccak256 } from "ethers";

// ─── Types ───────────────────────────────────────────────────────────────

export type LineageNodeType =
  | "HARVEST"
  | "TRANSFER_INITIATED"
  | "TRANSFER_ACCEPTED"
  | "FILTERED"
  | "LAB_SAMPLE"
  | "LAB_REPORT"
  | "PACKAGING"
  | "BOTTLE";

export interface LineageNodeData {
  batchId: number;
  parentId?: number | null;
  nodeType: LineageNodeType;
  dataHash: string;
  metadata?: Record<string, unknown>;
  bottleSerial?: string | null;
  jarSerial?: string | null;
}

export interface AncestryNode {
  id: number;
  nodeType: string;
  dataHash: string;
  metadata: unknown;
  bottleSerial?: string | null;
  jarSerial?: string | null;
  createdAt: Date;
  childCount?: number;
}

// ─── Hash Helpers ────────────────────────────────────────────────────────

/**
 * Compute a deterministic keccak256 hash from arbitrary event data.
 * Used as the `dataHash` for each lineage node.
 */
export function computeNodeHash(data: Record<string, unknown>): string {
  const payload = JSON.stringify(data, Object.keys(data).sort());
  return keccak256(toUtf8Bytes(payload));
}

/**
 * Compute a bottle's leaf hash that matches HoneyChain.sol `computeBottleLeaf`:
 *   keccak256(abi.encodePacked(parentMetadataHash, bottleSerial, unitWeightGrams))
 */
export function computeBottleLeafHash(
  parentMetadataHash: string,
  bottleSerial: string,
  unitWeightGrams: number
): string {
  return solidityPackedKeccak256(
    ["bytes32", "string", "uint256"],
    [parentMetadataHash, bottleSerial, unitWeightGrams]
  );
}

// ─── Core Operations ─────────────────────────────────────────────────────

/**
 * Create a single lineage node in the DAG.
 */
export async function createLineageNode(data: LineageNodeData) {
  return prisma.lineageNode.create({
    data: {
      batchId: data.batchId,
      parentId: data.parentId ?? null,
      nodeType: data.nodeType,
      dataHash: data.dataHash,
      metadata: (data.metadata as any) ?? undefined,
      bottleSerial: data.bottleSerial ?? data.jarSerial ?? null,
    },
  });
}

/**
 * Get the latest (tip) lineage node for a batch, excluding BOTTLE nodes.
 * This is the node that new events should chain from.
 */
export async function getLatestLineageNode(batchId: number) {
  return prisma.lineageNode.findFirst({
    where: {
      batchId,
      nodeType: { not: "BOTTLE" },
    },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Walk up the parent chain from a given node, returning the full ancestry
 * from HARVEST → ... → current node (reversed for chronological order).
 */
export async function getAncestry(nodeId: number): Promise<AncestryNode[]> {
  const chain: AncestryNode[] = [];
  let currentId: number | null = nodeId;

  // Walk up the parent chain (max 50 hops for safety)
  let hops = 0;
  while (currentId !== null && hops < 50) {
    const node: any = await prisma.lineageNode.findUnique({
      where: { id: currentId },
      include: {
        _count: { select: { children: true } },
      },
    });

    if (!node) break;

    chain.push({
      id: node.id,
      nodeType: node.nodeType,
      dataHash: node.dataHash,
      metadata: node.metadata,
      bottleSerial: node.bottleSerial,
      jarSerial: node.bottleSerial,
      createdAt: node.createdAt,
      childCount: node._count.children,
    });

    currentId = node.parentId;
    hops++;
  }

  // Reverse so it goes from HARVEST → ... → BOTTLE
  return chain.reverse();
}

/**
 * Get the full ancestry for a specific bottle by serial number.
 * Returns the chain: HARVEST → TRANSFER → ... → PACKAGING → BOTTLE
 */
export async function getBottleLineage(
  batchDbId: number,
  serial: string
): Promise<AncestryNode[] | null> {
  const paddedSerial = serial.padStart(4, "0");

  const bottleNode = await prisma.lineageNode.findFirst({
    where: {
      batchId: batchDbId,
      nodeType: "BOTTLE",
      bottleSerial: paddedSerial,
    },
  });

  if (!bottleNode) return null;
  return getAncestry(bottleNode.id);
}

/**
 * Get the entire lineage tree for a batch (all nodes).
 */
export async function getBatchLineageTree(batchDbId: number) {
  const allNodes = await prisma.lineageNode.findMany({
    where: { batchId: batchDbId },
    orderBy: { createdAt: "asc" },
    include: {
      _count: { select: { children: true } },
    },
  });

  return allNodes.map((node) => ({
    id: node.id,
    parentId: node.parentId,
    nodeType: node.nodeType,
    dataHash: node.dataHash,
    metadata: node.metadata,
    bottleSerial: node.bottleSerial,
    jarSerial: node.bottleSerial, // backward compat
    createdAt: node.createdAt,
    childCount: node._count.children,
  }));
}

// ─── Branching: Packaging → Bottles ──────────────────────────────────────

export interface BranchingInput {
  batchDbId: number;
  batchId: string;
  parentMetadataHash: string;
  unitWeightGrams: number;
  merkleRoot: string;
  bottles?: Array<{ serial: string; secret?: string }>;
  jars?: Array<{ serial: string; secret?: string }>;
  merkleProofs: Record<string, string[]>;
  packagingTxHash?: string;
}

/**
 * Create the branching lineage at packaging time:
 * 1. Create PACKAGING node (parent = latest non-BOTTLE node)
 * 2. Create N BOTTLE child nodes (parent = PACKAGING node)
 * 3. Update BottleUnit records with Merkle proofs and leaf hashes
 * 
 * Returns the PACKAGING node and count of bottle nodes created.
 */
export async function createBranchNodes(input: BranchingInput) {
  const {
    batchDbId,
    batchId,
    parentMetadataHash,
    unitWeightGrams,
    merkleRoot,
    merkleProofs,
    packagingTxHash,
  } = input;
  const bottles = input.bottles || input.jars || [];

  // Clean up any existing packaging / bottle nodes for this batch if repackaging
  await prisma.lineageNode.deleteMany({
    where: {
      batchId: batchDbId,
      nodeType: { in: ["PACKAGING", "BOTTLE"] },
    },
  });

  // Find the latest non-BOTTLE node to chain from
  const latestNode = await getLatestLineageNode(batchDbId);

  // 1. Create PACKAGING node
  const packagingHash = computeNodeHash({
    batchId,
    event: "PACKAGING",
    totalUnits: bottles.length,
    unitWeightGrams,
    merkleRoot,
    timestamp: Date.now(),
  });

  const packagingNode = await createLineageNode({
    batchId: batchDbId,
    parentId: latestNode?.id ?? null,
    nodeType: "PACKAGING",
    dataHash: packagingHash,
    metadata: {
      totalUnits: bottles.length,
      unitWeightGrams,
      merkleRoot,
      txHash: packagingTxHash || null,
    },
  });

  // 2. Create N BOTTLE child nodes
  const bottleNodesData = bottles.map((bottle) => {
    const paddedSerial = bottle.serial.padStart(4, "0");
    const leafHash = computeBottleLeafHash(
      parentMetadataHash,
      paddedSerial,
      unitWeightGrams
    );

    return {
      batchId: batchDbId,
      parentId: packagingNode.id,
      nodeType: "BOTTLE" as const,
      dataHash: leafHash,
      metadata: {
        serial: paddedSerial,
        weightGrams: unitWeightGrams,
        parentBatchId: batchId,
      },
      bottleSerial: paddedSerial,
    };
  });

  // Batch insert all bottle nodes
  await prisma.lineageNode.createMany({
    data: bottleNodesData.map((d) => ({
      batchId: d.batchId,
      parentId: d.parentId,
      nodeType: d.nodeType,
      dataHash: d.dataHash,
      metadata: d.metadata,
      bottleSerial: d.bottleSerial,
    })),
  });

  // 3. Update BottleUnit records with Merkle proofs and leaf hashes
  for (const bottle of bottles) {
    const paddedSerial = bottle.serial.padStart(4, "0");
    const leafHash = computeBottleLeafHash(
      parentMetadataHash,
      paddedSerial,
      unitWeightGrams
    );
    const proof = merkleProofs[paddedSerial] || merkleProofs[bottle.serial] || [];

    try {
      await prisma.bottleUnit.updateMany({
        where: {
          batchId: batchDbId,
          serial: paddedSerial,
        },
        data: {
          merkleProof: proof,
          leafHash: leafHash,
        },
      });
    } catch (e) {
      // Bottle might not exist yet if createMany hasn't run; skip silently
    }
  }

  return {
    packagingNode,
    bottleCount: bottles.length,
  };
}

// ─── Auto-Lineage for Supply Chain Events ────────────────────────────────

/**
 * Ensures a HARVEST lineage node exists for a batch.
 * Called when a batch is first created.
 */
export async function ensureHarvestNode(
  batchDbId: number,
  batchId: string,
  metadataHash: string,
  metadata?: Record<string, unknown>
) {
  const existing = await prisma.lineageNode.findFirst({
    where: { batchId: batchDbId, nodeType: "HARVEST" },
  });

  if (existing) return existing;

  return createLineageNode({
    batchId: batchDbId,
    parentId: null,
    nodeType: "HARVEST",
    dataHash: metadataHash || computeNodeHash({ batchId, event: "HARVEST" }),
    metadata: metadata ?? { batchId },
  });
}

/**
 * Append a supply-chain event as a lineage node.
 * Automatically chains from the latest non-BOTTLE node.
 */
export async function appendLineageEvent(
  batchDbId: number,
  nodeType: LineageNodeType,
  eventData: Record<string, unknown>
) {
  // Ensure HARVEST node exists first
  const harvestNode = await prisma.lineageNode.findFirst({
    where: { batchId: batchDbId, nodeType: "HARVEST" },
  });

  if (!harvestNode && nodeType !== "HARVEST") {
    // Auto-create a harvest node from batch data
    const batch = await prisma.honeyBatch.findUnique({
      where: { id: batchDbId },
    });
    if (batch) {
      await ensureHarvestNode(
        batchDbId,
        batch.batchId,
        batch.metadataHash || computeNodeHash({ batchId: batch.batchId }),
        { batchId: batch.batchId, quantity: batch.quantity?.toString() }
      );
    }
  }

  const latestNode = await getLatestLineageNode(batchDbId);
  const dataHash = computeNodeHash(eventData);

  return createLineageNode({
    batchId: batchDbId,
    parentId: latestNode?.id ?? null,
    nodeType,
    dataHash,
    metadata: eventData,
  });
}
