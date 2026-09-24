import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import {
  getBatchLineageTree,
  getBottleLineage,
  getAncestry,
} from "@/lib/lineage";
import {
  getOnChainPackagingInfo,
  verifyBottleUnitOnChain,
} from "@/lib/blockchain";
import { verifyBottleMerkleProof } from "@/lib/merkle";

/**
 * GET /api/batches/:id/lineage
 * 
 * Returns the full lineage tree for a batch.
 * With ?jar=0001 — returns bottle-specific ancestry + Merkle proof + on-chain verification.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Find batch
    const batch = await prisma.honeyBatch.findFirst({
      where: {
        OR: [
          { batchId: id },
          ...(!isNaN(Number(id)) ? [{ id: Number(id) }] : []),
        ],
      },
    });

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    const url = new URL(req.url);
    const bottleSerial = url.searchParams.get("jar");

    // ─── Bottle-Specific Lineage ──────────────────────────────────────
    if (bottleSerial) {
      const paddedSerial = bottleSerial.padStart(4, "0");

      // Get bottle lineage from DAG
      const lineage = await getBottleLineage(batch.id, paddedSerial);

      if (!lineage || lineage.length === 0) {
        return NextResponse.json(
          { error: `No lineage found for bottle ${paddedSerial} in batch ${batch.batchId}` },
          { status: 404 }
        );
      }

      // Get the BottleUnit record for Merkle proof
      const bottleUnit = await prisma.bottleUnit.findUnique({
        where: {
          batchId_serial: { batchId: batch.id, serial: paddedSerial },
        },
      });

      // Off-chain Merkle verification
      let merkleVerified = false;
      let onChainVerified = false;
      let packagingInfo: any = null;

      if (bottleUnit?.leafHash && bottleUnit?.merkleProof) {
        // Get on-chain packaging info for Merkle root
        try {
          packagingInfo = await getOnChainPackagingInfo(batch.batchId);

          if (packagingInfo?.isPackaged && packagingInfo?.merkleRoot) {
            // Off-chain verification against on-chain root
            merkleVerified = verifyBottleMerkleProof(
              packagingInfo.merkleRoot,
              bottleUnit.leafHash,
              bottleUnit.merkleProof as string[]
            );

            // On-chain verification via smart contract
            try {
              onChainVerified = await verifyBottleUnitOnChain(
                batch.batchId,
                paddedSerial,
                packagingInfo.unitWeightGrams,
                bottleUnit.merkleProof as string[]
              );
            } catch (e) {
              // On-chain call might fail; off-chain proof is sufficient
            }
          }
        } catch (e) {
          // Blockchain might be unreachable
        }
      }

      return NextResponse.json({
        batchId: batch.batchId,
        bottleSerial: paddedSerial,
        lineage,
        merkle: {
          leafHash: bottleUnit?.leafHash || null,
          proof: bottleUnit?.merkleProof || null,
          root: packagingInfo?.merkleRoot || null,
          offChainVerified: merkleVerified,
          onChainVerified,
        },
        packagingInfo: packagingInfo
          ? {
              totalUnits: packagingInfo.totalUnits,
              unitWeightGrams: packagingInfo.unitWeightGrams,
              merkleRoot: packagingInfo.merkleRoot,
              packagingTimestamp: packagingInfo.packagingTimestamp,
              isPackaged: packagingInfo.isPackaged,
            }
          : null,
      });
    }

    // ─── Full Batch Lineage Tree ──────────────────────────────────────
    const tree = await getBatchLineageTree(batch.id);

    // Count nodes by type
    const nodeCounts: Record<string, number> = {};
    for (const node of tree) {
      nodeCounts[node.nodeType] = (nodeCounts[node.nodeType] || 0) + 1;
    }

    // Get on-chain packaging info
    let packagingInfo = null;
    try {
      packagingInfo = await getOnChainPackagingInfo(batch.batchId);
    } catch (e) {}

    return NextResponse.json({
      batchId: batch.batchId,
      tree,
      nodeCounts,
      totalNodes: tree.length,
      hasBranching: (nodeCounts["BOTTLE"] || 0) > 0,
      packagingInfo: packagingInfo
        ? {
            totalUnits: packagingInfo.totalUnits,
            unitWeightGrams: packagingInfo.unitWeightGrams,
            merkleRoot: packagingInfo.merkleRoot,
            isPackaged: packagingInfo.isPackaged,
          }
        : null,
    });
  } catch (error: any) {
    console.error("[Lineage API] Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch lineage" },
      { status: 500 }
    );
  }
}
