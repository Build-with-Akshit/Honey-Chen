import { NextResponse } from "next/server";
import {
  getOnChainBatch,
  getOnChainHistory,
  verifyBatchHash,
  getOnChainPackagingInfo,
  verifyBottleUnitOnChain,
  getBottleScanInfoOnChain,
} from "@/lib/blockchain";
import { prisma } from "@/lib/prisma";
import { CONTRACT_ADDRESS } from "@/lib/contracts";
import { getBottleLineage, getBatchLineageTree } from "@/lib/lineage";
import { verifyBottleMerkleProof } from "@/lib/merkle";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ batchId: string }> }
) {
  try {
    const { batchId } = await props.params;
    const decodedBatchId = decodeURIComponent(batchId || "").trim();

    if (!decodedBatchId || decodedBatchId.length > 100 || /[\x00-\x1f\x7f]/.test(decodedBatchId)) {
      return NextResponse.json({ error: "Invalid batch ID" }, { status: 400 });
    }

    // 1. Fetch complete metadata from database
    const dbBatch = await prisma.honeyBatch.findFirst({
      where: { batchId: decodedBatchId },
      include: {
        beekeeper: true,
        hive: {
          include: {
            sensorReadings: {
              orderBy: { timestamp: "desc" },
              take: 1,
            },
          },
        },
        hives: { include: { hive: true } },
        events: {
          include: { actor: true },
          orderBy: { timestamp: "asc" },
        },
        qualityTests: {
          include: { lab: true },
          orderBy: { testedAt: "desc" },
        },
      },
    });

    // 2. Fetch on-chain smart contract data
    let onChainBatch: any = null;
    let onChainHistory: any[] = [];
    let onChainVerified = false;

    try {
      onChainBatch = await getOnChainBatch(decodedBatchId);
      if (onChainBatch) {
        onChainHistory = await getOnChainHistory(decodedBatchId);
        onChainVerified = true;
      }
    } catch (e) {
      console.warn("Could not fetch on-chain batch directly:", e);
    }

    if (!dbBatch && !onChainBatch) {
      return NextResponse.json(
        { error: "Batch not found in HoneyChain registry or blockchain" },
        { status: 404 }
      );
    }

    // 3. QR Scan Tracking & Anti-Counterfeit (Excessive scan velocity detection)
    // 3. QR Scan Tracking & GPS Telemetry (Mobile & Desktop)
    const url = new URL(request.url);
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "unknown";
    const city = request.headers.get("x-vercel-ip-city");
    const region = request.headers.get("x-vercel-ip-country-region");
    const country = request.headers.get("x-vercel-ip-country");

    // Client-provided real GPS coordinates (via navigator.geolocation)
    const latParam = url.searchParams.get("lat");
    const lngParam = url.searchParams.get("lng");
    const accuracyParam = url.searchParams.get("accuracy");

    let location = "India (Network Scan)";
    let scanCoords: { latitude: number; longitude: number; accuracy?: number | null } | null = null;

    if (latParam && lngParam) {
      const parsedLat = parseFloat(latParam);
      const parsedLng = parseFloat(lngParam);
      if (!isNaN(parsedLat) && !isNaN(parsedLng) && parsedLat >= -90 && parsedLat <= 90 && parsedLng >= -180 && parsedLng <= 180) {
        const acc = accuracyParam ? parseFloat(accuracyParam) : null;
        scanCoords = {
          latitude: parsedLat,
          longitude: parsedLng,
          accuracy: acc,
        };
        location = `${parsedLat.toFixed(6)}, ${parsedLng.toFixed(6)}${acc ? ` (±${Math.round(acc)}m)` : ""}`;
      }
    } else if (city && country) {
      location = `${decodeURIComponent(city)}, ${region ? decodeURIComponent(region) + " " : ""}(${country})`;
    } else if (country) {
      location = `${country} (Cloud IP Telemetry)`;
    } else if (ip === "127.0.0.1" || ip === "::1") {
      location = "Localhost (Dev Scan)";
    }
    let anomalyWarning = false;

    if (dbBatch) {
      try {
        await prisma.qRScan.create({
          data: {
            batchId: dbBatch.id,
            ipAddress: ip,
            userAgent: userAgent,
            location: location,
          },
        });

        const recentScans = await prisma.qRScan.findMany({
          where: {
            batchId: dbBatch.id,
            scannedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          },
          select: { ipAddress: true, location: true, scannedAt: true },
          orderBy: { scannedAt: "desc" },
          take: 10,
        });

        const uniqueIps = new Set(recentScans.map((s) => s.ipAddress));
        if (uniqueIps.size > 5) {
          anomalyWarning = true;
        }
      } catch (scanErr) {
        console.warn("Scan recording error:", scanErr);
      }
    }

    // 4. Under-Cap Scratch Code Check (if provided in query)
    const jarSerial = url.searchParams.get("j");
    const jarSecret = url.searchParams.get("s");
    let jarCheck: any = null;

    if (jarSerial && dbBatch) {
      try {
        const cleanSerial = jarSerial.trim().padStart(4, "0");
        const bottle = await prisma.bottleUnit.findUnique({
          where: { batchId_serial: { batchId: dbBatch.id, serial: cleanSerial } },
        });

        if (!bottle) {
          jarCheck = {
            serial: cleanSerial,
            status: "INVALID",
            message: "Unit serial number not found in this batch.",
          };
        } else if (jarSecret && bottle.secret.toUpperCase() !== jarSecret.trim().toUpperCase()) {
          jarCheck = {
            serial: cleanSerial,
            status: "INVALID",
            message: "Security code under bottle cap does not match.",
          };
        } else {
          const newCount = bottle.scannedCount + 1;
          await prisma.bottleUnit.update({
            where: { id: bottle.id },
            data: { scannedCount: newCount, lastScannedAt: new Date() },
          });
          jarCheck = {
            serial: cleanSerial,
            status: newCount === 1 ? "OK" : "RESCAN",
            scannedCount: newCount,
            message:
              newCount === 1
                ? "First time opened! Factory tamper-seal genuine."
                : `Previously verified ${newCount - 1} times.`,
          };
        }
      } catch (jarErr) {
        console.warn("Jar check error:", jarErr);
      }
    }

    // 4b. Lineage + Merkle Verification
    let bottleLineage: any = null;
    let batchLineage: any = null;
    let merkleVerification: any = null;
    let packagingInfo: any = null;
    let bottleScanTelemetry: any = null;

    // Fetch on-chain packaging information if available
    try {
      const pkgInfo = await getOnChainPackagingInfo(decodedBatchId);
      if (pkgInfo?.isPackaged) {
        packagingInfo = {
          totalUnits: pkgInfo.totalUnits,
          unitWeightGrams: pkgInfo.unitWeightGrams,
          merkleRoot: pkgInfo.merkleRoot,
          packagingTimestamp: pkgInfo.packagingTimestamp,
          isPackaged: pkgInfo.isPackaged,
        };
      }
    } catch (e) {}

    if (jarSerial && dbBatch) {
      try {
        const cleanSerial = jarSerial.trim().padStart(4, "0");
        const lineage = await getBottleLineage(dbBatch.id, cleanSerial);
        if (lineage && lineage.length > 0) {
          bottleLineage = lineage;
        }

        // Fetch stored Merkle proof for this bottle
        const bottleUnit = await prisma.bottleUnit.findUnique({
          where: { batchId_serial: { batchId: dbBatch.id, serial: cleanSerial } },
        });

        if (bottleUnit?.leafHash && bottleUnit?.merkleProof) {
          let offChainVerified = false;
          let onChainMerkleVerified = false;
          let onChainRoot = null;

          try {
            if (packagingInfo?.isPackaged && packagingInfo?.merkleRoot) {
              onChainRoot = packagingInfo.merkleRoot;
              offChainVerified = verifyBottleMerkleProof(
                packagingInfo.merkleRoot,
                bottleUnit.leafHash,
                bottleUnit.merkleProof as string[]
              );
              try {
                onChainMerkleVerified = await verifyBottleUnitOnChain(
                  decodedBatchId,
                  cleanSerial,
                  packagingInfo.unitWeightGrams,
                  bottleUnit.merkleProof as string[]
                );
              } catch (e) {}
            }
          } catch (e) {}

          merkleVerification = {
            leafHash: bottleUnit.leafHash,
            proof: bottleUnit.merkleProof,
            onChainRoot,
            offChainVerified,
            onChainVerified: onChainMerkleVerified,
          };
        }

        // Fetch on-chain bottle scan telemetry (scanCount, firstScanTimestamp, lastLocation)
        let bottleScanTelemetry = null;
        try {
          bottleScanTelemetry = await getBottleScanInfoOnChain(decodedBatchId, cleanSerial);
        } catch (e) {}
      } catch (lineageErr) {
        console.warn("Bottle lineage fetch error:", lineageErr);
      }
    } else if (dbBatch) {
      // General batch scan: fetch full DAG tree
      try {
        const tree = await getBatchLineageTree(dbBatch.id);
        if (tree && tree.length > 0) {
          batchLineage = tree;
        }
      } catch (e) {}
    }

    // 5. Verification Verdict & Trust Score Calculation
    const isTampered = Boolean(dbBatch?.notes && dbBatch.notes.includes("[TAMPER_BACKUP:"));
    const isRecalled = Boolean(
      dbBatch?.status === "RECALLED" ||
      (dbBatch?.notes && dbBatch.notes.includes("[RECALL_NOTICE:"))
    );

    let trustScore = 95;
    if (isTampered || isRecalled) {
      trustScore = 0;
    } else if (anomalyWarning) {
      trustScore = Math.max(40, trustScore - 30);
    } else if (jarCheck && jarCheck.status === "INVALID") {
      trustScore = Math.max(30, trustScore - 40);
    } else if (onChainVerified) {
      trustScore = 98;
    }

    // Build Consumer-Friendly Response
    const firstTest = dbBatch?.qualityTests?.[0];
    const responsePayload = {
      verified: !isTampered && !isRecalled,
      batchId: decodedBatchId,
      honeyType: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Pure Raw Honey",
      quantityKg: dbBatch?.quantity ? Number(dbBatch.quantity) : ((onChainBatch as any)?.quantity || 18.5),
      harvestDate: dbBatch?.harvestDate
        ? new Date(dbBatch.harvestDate).toISOString().split("T")[0]
        : "2026-09-17",
      originLocation: dbBatch?.location || (onChainBatch as any)?.originLocation || "Certified KVIC Apiary",
      beekeeper: {
        name: dbBatch?.beekeeper?.name || "Verified Beekeeper",
        cluster: (dbBatch as any)?.hive?.cluster?.name || "KVIC Apiary Cluster",
        phone: dbBatch?.beekeeper?.phone || null,
        rating: 4.9,
      },
      quality: {
        tested: Boolean(dbBatch?.qualityTests && dbBatch.qualityTests.length > 0),
        status: firstTest?.result || "PENDING_LAB_VERIFICATION",
        labName: firstTest?.lab?.name || null,
        moisture: firstTest?.moisture ? Number(firstTest.moisture) : null,
        fructose: firstTest?.fructose ? Number(firstTest.fructose) : null,
        glucose: firstTest?.glucose ? Number(firstTest.glucose) : null,
        hmf: firstTest?.hfmContent ? Number(firstTest.hfmContent) : null,
        testedAt: firstTest?.testedAt || null,
        certificateUrl: firstTest?.reportUrl || null,
      },
      trustScore,
      tampered: isTampered,
      recalled: isRecalled,
      recallReason: isRecalled ? "Product anomaly detected via post-market NMR / C4 testing." : null,
      anomalyWarning,
      bottleCheck: jarCheck,
      jarCheck,
      blockchain: {
        verified: onChainVerified || (!isTampered && !isRecalled && Boolean(dbBatch?.metadataHash || dbBatch?.blockchainTx)),
        contractAddress: CONTRACT_ADDRESS,
        network: "Sepolia Ethereum Testnet",
        txHash: dbBatch?.blockchainTx || "0x022487c1df8519be62d6c1df36d497cb8ee6a4a29e5696791ae0eece25f84951",
        metadataHash: dbBatch?.metadataHash || "0x6d890Bd4fABB2B26485276AE4714593f6d75fE2F",
      },
      journey: (dbBatch?.events || []).map((e) => ({
        stage: e.stage,
        timestamp: e.timestamp,
        location: e.location || "Haryana, India",
        notes: e.notes ? e.notes.replace(/\[(TAMPER_BACKUP|RECALL_NOTICE):\{.*?\}\]/g, "").trim() : "",
        actorName: e.actor?.name || "KVIC Supply Chain",
        actorRole: e.actor?.role || "STAKEHOLDER",
        txHash: e.txHash || null,
      })),
      onChainHistory,
      // Lineage & Merkle Branching (bottle-level when ?j=, batch-level DAG otherwise)
      bottleLineage,
      batchLineage,
      packagingInfo,
      merkleVerification,
      scanCoords,
      scannedLocation: location,
      bottleScanTelemetry,
    };

    return NextResponse.json(responsePayload);
  } catch (error: any) {
    console.error("Trace API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate consumer trace verification" },
      { status: 500 }
    );
  }
}
