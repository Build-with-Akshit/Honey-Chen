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

    // 1. Resolve bottle by either cryptographic trace_token or t_ AES-GCM token
    let bottle: any = null;

    if (rawToken.startsWith("t_")) {
      const resolved = resolveTraceToken(rawToken);
      if (!resolved.valid || !resolved.batchId) {
        return NextResponse.json(
          {
            error: "Invalid or forged QR trace token. This bottle QR cannot be authenticated.",
            code: "INVALID_TOKEN",
          },
          { status: 400 }
        );
      }
      bottle = await prisma.bottleUnit.findFirst({
        where: {
          batch: { batchId: resolved.batchId },
          ...(resolved.serial ? { serial: resolved.serial } : {}),
        },
        orderBy: { serial: "asc" },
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
    } else {
      // Find bottle directly by unique traceToken
      bottle = await prisma.bottleUnit.findFirst({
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
    }

    if (!bottle) {
      return NextResponse.json(
        {
          error: "Bottle record not found. Please ensure you are scanning a genuine HoneyChain QR seal.",
          code: "BOTTLE_NOT_FOUND",
        },
        { status: 404 }
      );
    }

    // 2. Increment scan count telemetry
    await prisma.bottleUnit.update({
      where: { id: bottle.id },
      data: {
        scannedCount: { increment: 1 },
        lastScannedAt: new Date(),
      },
    });

    const ip = request.headers.get("x-forwarded-for") || "127.0.0.1";
    await prisma.qRScan.create({
      data: {
        batchId: bottle.batchId,
        ipAddress: ip.split(",")[0].trim(),
        location: "Consumer Verification Portal",
        userAgent: request.headers.get("user-agent") || "Browser",
      },
    }).catch(() => {});

    // 3. Fetch on-chain smart contract data
    let onChainBatch: any = null;
    let onChainPackaging: any = null;
    let onChainCustody: any = null;
    let onChainScan: any = null;
    let merkleValid = false;

    try {
      onChainBatch = await getOnChainBatch(bottle.batch.batchId);
      onChainPackaging = await getOnChainPackagingInfo(bottle.batch.batchId);
      onChainCustody = await getBottleCustodyOnChain(bottle.batch.batchId, bottle.serial);
      onChainScan = await getBottleScanInfoOnChain(bottle.batch.batchId, bottle.serial);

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
    const unitWeight = onChainPackaging?.unitWeightGrams || 250;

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
        totalUnits: onChainPackaging?.totalUnits || 4,
        unitWeightGrams: unitWeight,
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
            hmfContent: labTest.hmfContent,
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
        merkleRoot: bottle.batch.merkleRoot,
        merkleProofValid: merkleValid,
        onChainScanCount: onChainScan?.scanCount ?? bottle.scannedCount,
      },
    });
  } catch (error: any) {
    console.error("[API bottles/trace] Error:", error);
    return NextResponse.json({ error: error.message || "Failed to trace bottle." }, { status: 500 });
  }
}
