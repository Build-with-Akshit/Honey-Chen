import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { ethers } from "ethers";
import { getProvider } from "@/lib/blockchain";
import {
  createBranchNodes,
  ensureHarvestNode,
  appendLineageEvent,
  computeNodeHash,
} from "@/lib/lineage";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const body = await req.json();
    const { jarSize, bottleSize, totalUnits, unitWeightGrams, merkleRoot, jars, bottles, clientTxHash } = body;
    const effectiveBottles = bottles || jars || [];
    const effectiveBottleSize = bottleSize || jarSize;

    // Find batch by string id or batchId or integer id
    const batch = await prisma.honeyBatch.findFirst({
      where: {
        OR: [
          { batchId: id },
          ...(!isNaN(Number(id)) ? [{ id: Number(id) }] : []),
        ],
      },
      include: {
        bottleUnits: true,
      },
    });

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    // Mathematical reconciliation check: Conservation of mass
    const batchQtyKg = Number(batch.quantity || 0);
    const batchQtyGrams = Math.round(batchQtyKg * 1000);
    const requestedUnits = Number(totalUnits || effectiveBottles.length || 0);
    const requestedUnitWeightGrams = Number(unitWeightGrams || Math.round(Number(effectiveBottleSize || 1.0) * 1000));
    const totalPackagedGrams = requestedUnits * requestedUnitWeightGrams;

    if (batchQtyGrams > 0 && totalPackagedGrams > batchQtyGrams) {
      return NextResponse.json(
        {
          error: `Reconciliation Limit Exceeded: Cannot package ${totalPackagedGrams}g (${(totalPackagedGrams / 1000).toFixed(2)} KG) from a batch of only ${batchQtyGrams}g (${batchQtyKg} KG). Maximum physical yield is ${Math.floor(batchQtyGrams / requestedUnitWeightGrams)} full units.`,
          code: "RECONCILIATION_LIMIT_EXCEEDED",
        },
        { status: 400 }
      );
    }

    // Require authentic client MetaMask on-chain transaction hash
    if (!clientTxHash || !/^0x[0-9a-fA-F]{64}$/.test(clientTxHash)) {
      return NextResponse.json(
        {
          error: "MetaMask transaction hash required. recordPackaging must be directly signed on Sepolia by the authorized processor wallet.",
          code: "METAMASK_TX_REQUIRED",
        },
        { status: 400 }
      );
    }

    // Verify on-chain execution on Sepolia RPC
    const provider = getProvider();
    const receipt = await provider.getTransactionReceipt(clientTxHash);
    if (!receipt) {
      return NextResponse.json(
        { error: "Transaction receipt not found on Sepolia yet. Please wait for block confirmation.", code: "TX_NOT_MINED" },
        { status: 400 }
      );
    }
    if (receipt.status !== 1) {
      return NextResponse.json(
        { error: "Transaction was reverted on Sepolia blockchain. Packaging was not anchored.", code: "TX_REVERTED" },
        { status: 400 }
      );
    }

    const finalTxHash = clientTxHash;

    // Persist bottle units to database with custody tracking
    // Delete previous bottles if repackaging to avoid unique constraint conflict on [batchId, serial]
    if (effectiveBottles && Array.isArray(effectiveBottles) && effectiveBottles.length > 0) {
      // Clean up any previous packaging attempt
      await prisma.bottleCustodyEvent.deleteMany({
        where: { bottle: { batchId: batch.id } },
      });
      await prisma.bottleUnit.deleteMany({
        where: { batchId: batch.id },
      });

      // Generate cryptographic trace tokens for each bottle (non-guessable)
      const { randomBytes } = await import("crypto");

      const bottleData = effectiveBottles.map((b: { serial: string; secret?: string }) => {
        const serial = b.serial.padStart(4, "0");
        const traceToken = randomBytes(32).toString("hex"); // 64-char hex, impossible to predict
        return {
          batchId: batch.id,
          serial,
          secret: b.secret || "",
          status: "MINTED",
          scannedCount: 0,
          currentOwnerId: user!.id, // Processor who packaged owns all bottles initially
          traceToken,
        };
      });

      await prisma.bottleUnit.createMany({ data: bottleData });

      // Create initial PACKAGED custody events for all bottles
      const createdBottles = await prisma.bottleUnit.findMany({
        where: { batchId: batch.id },
        select: { id: true, serial: true },
      });

      if (createdBottles.length > 0) {
        await prisma.bottleCustodyEvent.createMany({
          data: createdBottles.map((bottle) => ({
            bottleId: bottle.id,
            fromUserId: null, // No previous owner — just minted
            toUserId: user!.id,
            action: "PACKAGED",
            txHash: finalTxHash,
            notes: `Bottle #${bottle.serial} packaged from batch ${batch.batchId}`,
            timestamp: new Date(),
          })),
        });
      }
    }


    // Log the PACKED supply chain event in Supabase
    await prisma.supplyChainEvent.create({
      data: {
        batchId: batch.id,
        stage: "PACKED",
        location: "KVIC Honey Bottling & Processing Facility",
        notes: `Packaged ${requestedUnits} bottles (${effectiveBottleSize || 1.0}kg each) with serialized anti-counterfeit QR seals. Merkle Root: ${merkleRoot}`,
        txHash: finalTxHash,
        actorId: user?.id || batch.beekeeperId || 2,
        timestamp: new Date(),
      },
    });

    // Update batch status and blockchain tx
    const updatedBatch = await prisma.honeyBatch.update({
      where: { id: batch.id },
      data: {
        status: "PACKED",
        blockchainTx: finalTxHash,
      },
      include: {
        bottleUnits: true,
        events: true,
      },
    });

    // ─── LINEAGE GRAPH: Build the branching tree ─────────────────────
    let lineageResult = null;
    try {
      // Build Merkle proofs from the merkle tree for each bottle
      const { buildBottleMerkleTree } = await import("@/lib/merkle");
      const metadataHash = batch.metadataHash || ethers.keccak256(ethers.toUtf8Bytes(batch.batchId));
      const bottleItems = (effectiveBottles || []).map((b: { serial: string }) => ({
        serial: b.serial.padStart(4, "0"),
        weightGrams: unitWeightGrams || 1000,
      }));
      const tree = buildBottleMerkleTree(metadataHash, bottleItems);

      // Ensure HARVEST node exists in lineage
      await ensureHarvestNode(
        batch.id,
        batch.batchId,
        metadataHash,
        {
          batchId: batch.batchId,
          quantity: batch.quantity?.toString(),
          honeyType: batch.honeyType,
          harvestDate: batch.harvestDate?.toISOString(),
        }
      );

      // Create the branching lineage: PACKAGING → N BOTTLEs
      lineageResult = await createBranchNodes({
        batchDbId: batch.id,
        batchId: batch.batchId,
        parentMetadataHash: metadataHash,
        unitWeightGrams: unitWeightGrams || 1000,
        merkleRoot: tree.root,
        bottles: effectiveBottles,
        jars: effectiveBottles,
        merkleProofs: tree.proofs,
        packagingTxHash: finalTxHash,
      });
    } catch (lineageErr: any) {
      console.warn("[Package API] Lineage graph creation fallback:", lineageErr?.message || lineageErr);
    }

    return NextResponse.json({
      success: true,
      txHash: finalTxHash,
      merkleRoot,
      bottleCount: effectiveBottles?.length || 0,
      jarCount: effectiveBottles?.length || 0,
      batch: updatedBatch,
      lineage: lineageResult
        ? {
            packagingNodeId: lineageResult.packagingNode.id,
            bottleCount: lineageResult.bottleCount,
          }
        : null,
    });
  } catch (error: any) {
    console.error("[Package API] Fatal Error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to package batch" },
      { status: 500 }
    );
  }
}
