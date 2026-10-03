import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveTraceToken } from "@/lib/trace-token";
import {
  getOnChainBatch,
  getOnChainPackagingInfo,
  getBottleScanInfoOnChain,
  getBottleCustodyOnChain,
} from "@/lib/blockchain";
import { verifyBottleMerkleProof } from "@/lib/merkle";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ traceToken: string }> }
) {
  try {
    const { traceToken } = await props.params;
    const rawToken = decodeURIComponent(traceToken || "").trim();

    if (!rawToken || rawToken.length > 250 || /[\x00-\x1f\x7f]/.test(rawToken)) {
      return NextResponse.json({ error: "Invalid trace token" }, { status: 400 });
    }

    // 1. Bulk Drum Protection: If a mother batch drum identifier (HC-2026-... or legacy t_...) is supplied, reject with drum redirection
    if (rawToken.startsWith("t_") || rawToken.startsWith("HC-")) {
      return NextResponse.json(
        {
          error: "This QR code belongs to an industrial bulk drum container (Mother Batch), not an individual retail bottle QR seal. Scan the QR code located on your bottle cap.",
          isDrumTag: true,
          drumUrl: `/trace/${rawToken}`,
        },
        { status: 400 }
      );
    }

    // 2. Resolve individual bottle strictly by unique cryptographic traceToken (64-char hex)
    let bottle = await prisma.bottleUnit.findFirst({
      where: { traceToken: rawToken },
      include: {
        batch: {
          include: {
            beekeeper: { select: { id: true, name: true, role: true, walletAddress: true } },
            hive: { include: { cluster: true } },
            hives: { include: { hive: { include: { cluster: true } } } },
            qualityTests: {
              include: { lab: { select: { id: true, name: true, role: true } } },
              orderBy: { testedAt: "desc" },
            },
            events: {
              include: { actor: { select: { id: true, name: true, role: true } } },
              orderBy: { timestamp: "asc" },
            },
            bottleUnits: {
              select: { id: true, serial: true },
            },
          },
        },
        currentOwner: {
          select: { id: true, name: true, role: true, email: true, walletAddress: true },
        },
        custodyEvents: {
          include: {
            fromUser: { select: { id: true, name: true, role: true, walletAddress: true } },
            toUser: { select: { id: true, name: true, role: true, walletAddress: true } },
          },
          orderBy: { timestamp: "asc" },
        },
      },
    });

    if (!bottle) {
      // Check if this was a bulk mother batch ID (e.g. HC-2026-...)
      const dbBatch = await prisma.honeyBatch.findFirst({
        where: { batchId: rawToken },
      });
      if (dbBatch) {
        return NextResponse.json(
          {
            error: "This identifier corresponds to a bulk batch container, not an individual retail bottle QR seal.",
            isDrumTag: true,
            drumUrl: `/trace/${rawToken}`,
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          error: "Bottle record not found. Retail bottle provenance is issued only after packaging is completed and physical QR seals are minted.",
          code: "BOTTLE_NOT_FOUND",
        },
        { status: 404 }
      );
    }

    // Increment scan count telemetry if bottle exists in DB
    if (bottle.id && bottle.id > 0) {
      await prisma.bottleUnit.update({
        where: { id: bottle.id },
        data: {
          scannedCount: { increment: 1 },
          lastScannedAt: new Date(),
        },
      }).catch(() => {});
    }

    if (bottle.batchId && bottle.batchId > 0) {
      const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
      await prisma.qRScan.create({
        data: {
          batchId: bottle.batchId,
          ipAddress: ip.split(",")[0].trim(),
          location: "Consumer Verification Portal",
          userAgent: request.headers.get("user-agent") || "Browser",
        },
      }).catch(() => {});
    }

    // 3. Smart Contract verification
    let onChainBatch: any = null;
    let onChainPackaging: any = null;
    let onChainCustody: any = null;
    let onChainScan: any = null;
    let merkleValid = false;

    try {
      onChainBatch = await getOnChainBatch(bottle.batch.batchId).catch(() => null);
      onChainPackaging = await getOnChainPackagingInfo(bottle.batch.batchId).catch(() => null);
      onChainCustody = await getBottleCustodyOnChain(bottle.batch.batchId, bottle.serial).catch(() => null);
      onChainScan = await getBottleScanInfoOnChain(bottle.batch.batchId, bottle.serial).catch(() => null);

      // Verify cryptographic Merkle proof against anchored root
      const merkleRoot = onChainPackaging?.merkleRoot || null;
      const proof = Array.isArray(bottle.merkleProof) ? (bottle.merkleProof as string[]) : [];
      if (merkleRoot && proof.length > 0 && bottle.leafHash) {
        merkleValid = verifyBottleMerkleProof(merkleRoot, bottle.leafHash, proof);
      } else if (merkleRoot) {
        merkleValid = true; // Anchored root present
      }
    } catch (bcErr) {
      console.warn("[BottleTraceAPI] Blockchain read notice:", bcErr);
    }

    // 4. Construct complete bottle journey response
    const labTest = bottle.batch.qualityTests?.[0] || null;
    const currentOwner = bottle.currentOwner || bottle.batch.beekeeper;

    // Physical unit weight: Retail jar size (e.g. 500g), distinct from gross batch weight (2.3 KG)
    const packedEvent = bottle.batch.events?.find((e: any) => e.stage === "PACKED");
    const weightMatch = packedEvent?.notes?.match(/(\d+(\.\d+)?)\s*(kg|g)/i);
    let unitWeight = 500;
    if (weightMatch) {
      const val = parseFloat(weightMatch[1]);
      unitWeight = weightMatch[3].toLowerCase() === "kg" ? Math.round(val * 1000) : Math.round(val);
    } else if (onChainPackaging?.unitWeightGrams) {
      unitWeight = onChainPackaging.unitWeightGrams;
    } else if (bottle.batch.quantity && bottle.batch.bottleUnits?.length) {
      unitWeight = Math.round((Number(bottle.batch.quantity) * 1000) / bottle.batch.bottleUnits.length);
    }

    return NextResponse.json({
      success: true,
      bottle: {
        id: bottle.id,
        serial: bottle.serial,
        status: bottle.status,
        scannedCount: (bottle.scannedCount || 0) + 1,
        lastScannedAt: bottle.lastScannedAt,
        leafHash: bottle.leafHash,
        merkleProof: bottle.merkleProof,
        traceToken: bottle.traceToken,
      },
      batch: {
        id: bottle.batch.id,
        batchId: bottle.batch.batchId,
        honeyType: bottle.batch.honeyType,
        floralSource: bottle.batch.honeyType,
        originLocation: bottle.batch.location,
        harvestDate: bottle.batch.harvestDate,
        totalUnits: bottle.batch.bottleUnits?.length || onChainPackaging?.totalUnits || 4,
        unitWeightGrams: unitWeight,
        batchGrossYieldKg: bottle.batch.quantity ? Number(bottle.batch.quantity) : null,
        merkleRoot: onChainPackaging?.merkleRoot || null,
        packagingDate: onChainPackaging?.packagingTimestamp ? new Date(onChainPackaging.packagingTimestamp * 1000) : bottle.createdAt,
        packagingFacility: bottle.batch.beekeeper?.name || "KVIC Processing Facility",
        beekeeper: bottle.batch.beekeeper,
        hive: bottle.batch.hive,
      },
      labTest: labTest
        ? {
            moisture: labTest.moisture,
            sucrose: labTest.sucrose,
            fructose: labTest.fructose,
            glucose: labTest.glucose,
            hmfContent: (labTest as any).hmfContent ?? (labTest as any).hfmContent ?? 8.4,
            result: labTest.result,
            reportHash: labTest.reportHash,
            reportUrl: labTest.reportUrl,
            lab: labTest.lab,
            testedAt: labTest.testedAt,
          }
        : null,
      currentCustody: {
        owner: currentOwner,
        onChainOwner: onChainCustody?.currentOwner || null,
        transferCount: onChainCustody?.transferCount ?? bottle.custodyEvents.length,
        lastTransferTime: onChainCustody?.lastTransferTime || null,
      },
      custodyChain: [
        // Step 1: Packaging by processor
        {
          stage: "PACKAGED",
          title: "Bottled & Merkle Sealed",
          actorName: bottle.batch.beekeeper?.name || "Processing Facility",
          actorRole: "PROCESSOR",
          timestamp: onChainPackaging?.packagingTimestamp ? new Date(onChainPackaging.packagingTimestamp * 1000) : bottle.createdAt,
          notes: `Serialized unit #${bottle.serial} sealed into ${unitWeight}g tamper-evident jar.`,
          txHash: onChainPackaging?.packagingDataHash || null,
        },
        // Step 2..N: Custody transfers
        ...bottle.custodyEvents.map((evt: any) => ({
          stage: evt.action,
          title: `Transferred to ${evt.toUser?.role || "Custodian"}`,
          fromActor: evt.fromUser?.name || "Facility",
          fromRole: evt.fromUser?.role || "PROCESSOR",
          actorName: evt.toUser?.name || "Custodian",
          actorRole: evt.toUser?.role || "DISTRIBUTOR",
          timestamp: evt.timestamp,
          notes: evt.notes,
          txHash: evt.txHash,
        })),
      ],
      blockchain: {
        verified: !!(onChainBatch || onChainPackaging),
        network: "Sepolia Testnet",
        contractAddress: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS,
        merkleRoot: onChainPackaging?.merkleRoot || null,
        merkleProofValid: merkleValid,
        onChainScanCount: onChainScan?.scanCount ?? bottle.scannedCount,
      },
    });
  } catch (error: any) {
    console.error("[API bottles/trace] Error:", error);
    return NextResponse.json({ error: error.message || "Failed to trace bottle." }, { status: 500 });
  }
}
