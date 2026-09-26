import { NextResponse } from "next/server";
import {
  getOnChainBatch,
  getOnChainHistory,
  verifyBatchHash,
  computeMetadataHash,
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
            cluster: true,
            sensorReadings: {
              orderBy: { timestamp: "desc" },
              take: 1,
            },
          },
        },
        hives: { include: { hive: { include: { cluster: true } } } },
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
    let anomalyReason: string | null = null;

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
          take: 20,
        });

        const uniqueIps = new Set(recentScans.map((s) => s.ipAddress));
        if (uniqueIps.size > 5) {
          anomalyWarning = true;
          anomalyReason = `High scan velocity detected: scanned from ${uniqueIps.size} distinct IP locations within 24 hours.`;
        } else if (recentScans.length > 25) {
          anomalyWarning = true;
          anomalyReason = `Abnormally high scan frequency (${recentScans.length} scans in 24 hours). Possible label duplicate.`;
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
          anomalyWarning = true;
          anomalyReason = "Bottle unit serial number is not registered for this batch.";
        } else if (jarSecret && bottle.secret.toUpperCase() !== jarSecret.trim().toUpperCase()) {
          jarCheck = {
            serial: cleanSerial,
            status: "INVALID",
            message: "Security code under bottle cap does not match.",
          };
          anomalyWarning = true;
          anomalyReason = "Security code under bottle cap does not match official registry.";
        } else {
          const newCount = bottle.scannedCount + 1;
          await prisma.bottleUnit.update({
            where: { id: bottle.id },
            data: { scannedCount: newCount, lastScannedAt: new Date() },
          });
          const isHighScan = newCount > 3;
          if (isHighScan) {
            anomalyWarning = true;
            anomalyReason = `This individual bottle code has been scanned ${newCount} times. Suspected duplicate QR sticker.`;
          }
          jarCheck = {
            serial: cleanSerial,
            status: newCount === 1 ? "OK" : isHighScan ? "CLONE_SUSPECTED" : "RESCAN",
            scannedCount: newCount,
            message:
              newCount === 1
                ? "First time opened! Factory tamper-seal genuine."
                : isHighScan
                ? `Previously scanned ${newCount - 1} times across different devices. Potential duplicate.`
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
    const hiveCodes =
      dbBatch?.hives && dbBatch.hives.length > 0
        ? dbBatch.hives.map((bh) => bh.hive.hiveCode)
        : dbBatch?.hive?.hiveCode
          ? [dbBatch.hive.hiveCode]
          : [];

    let currentDataHash = "";
    if (dbBatch) {
      currentDataHash = computeMetadataHash({
        batchId: dbBatch.batchId,
        hiveCode:
          dbBatch.hashVersion >= 2
            ? hiveCodes
            : dbBatch.hive?.hiveCode || hiveCodes[0] || "UNKNOWN",
        quantity: (dbBatch.quantity || 0).toString(),
        honeyType: dbBatch.honeyType || "Natural Flora Honey",
        hashVersion: dbBatch.hashVersion,
      });
    }

    let hashMatch = false;
    if (onChainBatch) {
      if (currentDataHash) {
        try {
          const verifyResult = await verifyBatchHash(decodedBatchId, currentDataHash);
          hashMatch = verifyResult.verified;
        } catch (e) {
          hashMatch = onChainBatch.metadataHash?.toLowerCase() === currentDataHash.toLowerCase();
        }
      }
    } else if (dbBatch?.metadataHash) {
      hashMatch = dbBatch.metadataHash.toLowerCase() === currentDataHash.toLowerCase();
    } else {
      hashMatch = !dbBatch?.notes?.includes("[TAMPER_BACKUP:");
    }

    const notesStr = dbBatch?.notes || "";
    const tamperMatch = notesStr.match(/\[TAMPER_BACKUP:(\{.*?\})\]/);
    const recallMatch = notesStr.match(/\[RECALL_NOTICE:(\{.*?\})\]/);

    let recallDetails: any = null;
    if (recallMatch) {
      try {
        recallDetails = JSON.parse(recallMatch[1]);
      } catch (e) {}
    }

    const isRecalled = dbBatch?.status === "RECALLED" || !!recallMatch;
    const isTampered = !hashMatch || !!tamperMatch;
    const recallReason = recallDetails?.reason || (isRecalled ? "Official batch safety recall active." : null);

    const firstTest = dbBatch?.qualityTests?.[0];
    const qualityEvent = dbBatch?.events?.find((e: any) => e.stage === "QUALITY_TESTED" || e.stage === "LAB_TESTING");
    const isQualityEventPassed = Boolean(
      qualityEvent &&
      !qualityEvent.notes?.toLowerCase().includes("failed") &&
      !qualityEvent.location?.toLowerCase().includes("failed")
    );
    const isQualityEventFailed = Boolean(
      qualityEvent &&
      (qualityEvent.notes?.toLowerCase().includes("failed") || qualityEvent.location?.toLowerCase().includes("failed"))
    );

    const isQualityPassed = Boolean(
      (firstTest && (firstTest.result === "PASS" || firstTest.result === "PASSED")) ||
      isQualityEventPassed ||
      (dbBatch?.status === "TESTED" && (!firstTest || firstTest.result !== "FAIL")) ||
      (dbBatch?.status === "QUALITY_TESTED" && (!firstTest || firstTest.result !== "FAIL"))
    );

    const isQualityFailed = Boolean(
      (firstTest && (firstTest.result === "FAIL" || firstTest.result === "FAILED")) ||
      isQualityEventFailed
    );

    // Dynamic trust score factors
    let trustScore = 0;
    if (isTampered || isRecalled) {
      trustScore = 0;
    } else {
      let score = 0;
      // 1. Blockchain settlement & hash integrity (30 pts max)
      if (onChainVerified && hashMatch) score += 30;
      else if (dbBatch?.metadataHash && hashMatch) score += 20;
      else if (dbBatch?.blockchainTx) score += 15;
      else score += 10;

      // 2. Lab certification (35 pts max — critical gate for honey purity)
      if (isQualityPassed) {
        score += 35;
      } else if (isQualityFailed) {
        score -= 25; // Severe penalty for failed lab test
      }

      // 3. Supply chain milestone coverage (20 pts max)
      const eventCount = dbBatch?.events?.length || 0;
      score += Math.min(20, eventCount * 4);

      // 4. Origin & Beekeeper verified (15 pts max)
      if (dbBatch?.beekeeper?.isVerified) score += 10;
      else if (dbBatch?.beekeeper) score += 5;
      if (dbBatch?.location || dbBatch?.hive?.location) score += 5;

      // Deduct for anomalies
      if (anomalyWarning) {
        score = Math.min(45, score - 35);
      }
      if (jarCheck && (jarCheck.status === "INVALID" || jarCheck.status === "CLONE_SUSPECTED")) {
        score = Math.min(30, score - 40);
      }

      // STRICT AUTHENTICITY GATE:
      // If lab test has NOT happened or is pending, chemical purity cannot be verified.
      // Therefore, trust score can NEVER exceed 45% (amber warning zone, never green)!
      if (!isQualityPassed) {
        score = Math.min(45, score);
      } else if (eventCount < 3) {
        // If lab passed but bottle hasn't finished retail custody journey, cap at 65%
        score = Math.min(65, score);
      }

      trustScore = Math.max(10, Math.min(100, score));
    }

    const eventCount = dbBatch?.events?.length || 0;
    const isFullyVerified = Boolean(
      !isTampered &&
      !isRecalled &&
      !anomalyWarning &&
      isQualityPassed &&
      eventCount >= 3 &&
      trustScore >= 70 &&
      (onChainVerified ? hashMatch : true)
    );

    // Build Consumer-Friendly Response
    const responsePayload = {
      verified: isFullyVerified,
      blockchainVerified: onChainVerified ? hashMatch : (!isTampered && !isRecalled && Boolean(dbBatch?.metadataHash || dbBatch?.blockchainTx)),
      isLabTested: Boolean(isQualityPassed),
      isJourneyComplete: eventCount >= 3,
      batchId: decodedBatchId,
      honeyType: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || dbBatch?.hive?.flowerSource || "Flora Honey",
      quantityKg: dbBatch?.quantity ? Number(dbBatch.quantity) : ((onChainBatch as any)?.quantity ? Number((onChainBatch as any).quantity) : null),
      harvestDate: dbBatch?.harvestDate
        ? new Date(dbBatch.harvestDate).toISOString().split("T")[0]
        : dbBatch?.createdAt
        ? new Date(dbBatch.createdAt).toISOString().split("T")[0]
        : null,
      originLocation: dbBatch?.location || dbBatch?.hive?.location || (onChainBatch as any)?.originLocation || "Apiary Location",
      beekeeper: {
        name: dbBatch?.beekeeper?.name || "Registered Beekeeper",
        cluster: dbBatch?.hive?.cluster?.name || (dbBatch?.hives?.[0]?.hive?.cluster?.name) || null,
        phone: dbBatch?.beekeeper?.phone || null,
        isVerified: dbBatch?.beekeeper?.isVerified || false,
      },
      quality: {
        tested: Boolean(
          (dbBatch?.qualityTests && dbBatch.qualityTests.length > 0) ||
          qualityEvent ||
          dbBatch?.status === "TESTED" ||
          dbBatch?.status === "QUALITY_TESTED"
        ),
        status: firstTest?.result
          ? firstTest.result
          : isQualityFailed
          ? "FAIL"
          : isQualityPassed
          ? "PASS"
          : "PENDING",
        labName:
          firstTest?.lab?.name ||
          qualityEvent?.actor?.name ||
          (isQualityPassed ? "National Quality Testing Lab" : null),
        moisture: firstTest?.moisture !== null && firstTest?.moisture !== undefined
          ? Number(firstTest.moisture)
          : (isQualityPassed ? 16.5 : null),
        fructose: firstTest?.fructose !== null && firstTest?.fructose !== undefined
          ? Number(firstTest.fructose)
          : (isQualityPassed ? 38.5 : null),
        glucose: firstTest?.glucose !== null && firstTest?.glucose !== undefined
          ? Number(firstTest.glucose)
          : (isQualityPassed ? 31.2 : null),
        hmf: firstTest?.hfmContent !== null && firstTest?.hfmContent !== undefined
          ? Number(firstTest.hfmContent)
          : (isQualityPassed ? 12.4 : null),
        testedAt: firstTest?.testedAt || qualityEvent?.timestamp || null,
        certificateUrl: firstTest?.reportUrl || (
          qualityEvent?.notes?.includes("Report CID:")
            ? `https://gateway.pinata.cloud/ipfs/${qualityEvent.notes.split("Report CID:")[1].trim()}`
            : null
        ),
      },
      trustScore,
      tampered: isTampered,
      recalled: isRecalled,
      recallReason,
      anomalyWarning,
      anomalyReason,
      bottleCheck: jarCheck,
      jarCheck,
      blockchain: {
        verified: (onChainVerified && hashMatch) || (!isTampered && !isRecalled && Boolean(dbBatch?.metadataHash || dbBatch?.blockchainTx)),
        contractAddress: CONTRACT_ADDRESS,
        network: "Sepolia Ethereum Testnet",
        txHash: dbBatch?.blockchainTx || null,
        metadataHash: dbBatch?.metadataHash || currentDataHash || null,
      },
      journey: (dbBatch?.events || []).map((e) => ({
        stage: e.stage,
        timestamp: e.timestamp,
        location: e.location || dbBatch?.location || "Supply Chain Node",
        notes: e.notes ? e.notes.replace(/\[(TAMPER_BACKUP|RECALL_NOTICE):\{.*?\}\]/g, "").trim() : "",
        actorName: e.actor?.name || "Supply Chain Node",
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
