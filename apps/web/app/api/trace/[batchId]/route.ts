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
import { resolveTraceToken, createTraceToken } from "@/lib/trace-token";
import { getPinataGatewayUrl } from "@/lib/pinata";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ batchId: string }> }
) {
  try {
    const { batchId } = await props.params;
    const rawParam = decodeURIComponent(batchId || "").trim();
    const url = new URL(request.url);

    if (!rawParam || rawParam.length > 250 || /[\x00-\x1f\x7f]/.test(rawParam)) {
      return NextResponse.json({ error: "Invalid trace token or batch ID" }, { status: 400 });
    }

    let targetBatchId = "";
    let targetBottleSerial: string | null = null;
    let isEncryptedToken = false;

    // ── Anti-Enumeration & Token Validation ──
    if (rawParam.startsWith("t_")) {
      const tokenResolution = resolveTraceToken(rawParam);
      if (!tokenResolution.valid || !tokenResolution.batchId) {
        return NextResponse.json(
          {
            error: "Invalid, expired, or tampered QR trace token.",
            code: "INVALID_TOKEN",
          },
          { status: 400 }
        );
      }
      targetBatchId = tokenResolution.batchId;
      targetBottleSerial = tokenResolution.serial || url.searchParams.get("j") || null;
      isEncryptedToken = true;
    } else {
      // Check if it's a database-anchored individual bottle trace token
      const matchedBottle = await prisma.bottleUnit.findFirst({
        where: { traceToken: rawParam },
        include: { batch: true },
      });

      if (matchedBottle) {
        targetBatchId = matchedBottle.batch.batchId;
        targetBottleSerial = matchedBottle.serial;
        isEncryptedToken = true;
      } else {
        // Direct Batch ID provided (e.g. HC-2026-618221) for bulk industrial drum traceability
        targetBatchId = rawParam;
        targetBottleSerial = url.searchParams.get("j") || null;
      }
    }

    // 1. Fetch complete metadata from database
    const dbBatch = await prisma.honeyBatch.findFirst({
      where: { batchId: targetBatchId },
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
        bottleUnits: {
          include: {
            currentOwner: { select: { id: true, name: true, role: true } },
            custodyEvents: {
              include: {
                fromUser: { select: { id: true, name: true, role: true } },
                toUser: { select: { id: true, name: true, role: true } },
              },
              orderBy: { timestamp: "asc" },
            },
          },
          orderBy: { serial: "asc" },
        },
      },
    });

    // 2. Fetch on-chain smart contract data
    let onChainBatch: any = null;
    let onChainHistory: any[] = [];
    let onChainVerified = false;

    try {
      onChainBatch = await getOnChainBatch(targetBatchId);
      if (onChainBatch) {
        onChainHistory = await getOnChainHistory(targetBatchId);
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
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "unknown";
    const city = request.headers.get("x-vercel-ip-city");
    const region = request.headers.get("x-vercel-ip-country-region");
    const country = request.headers.get("x-vercel-ip-country");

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

    // 4. Serialized Bottle Unit Check
    let jarCheck: any = null;

    if (targetBottleSerial && dbBatch) {
      try {
        const cleanSerial = targetBottleSerial.trim().padStart(4, "0");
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

    // 5. Packaging info from smart contract
    let packagingInfo: any = null;
    try {
      const pkgInfo = await getOnChainPackagingInfo(targetBatchId);
      if (pkgInfo?.isPackaged) {
        packagingInfo = {
          totalUnits: pkgInfo.totalUnits,
          unitWeightGrams: pkgInfo.unitWeightGrams,
          packagingTimestamp: pkgInfo.packagingTimestamp,
          isPackaged: pkgInfo.isPackaged,
        };
      }
    } catch { }

    // 6. Verification Verdict & Trust Score Calculation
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
          const verifyResult = await verifyBatchHash(targetBatchId, currentDataHash);
          hashMatch = verifyResult.verified;
        } catch {
          hashMatch = onChainBatch.metadataHash?.toLowerCase() === currentDataHash.toLowerCase();
        }
      } else {
        // Batch is anchored on Sepolia blockchain
        hashMatch = true;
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
      } catch { }
    }

    const isRecalled = dbBatch?.status === "RECALLED" || !!recallMatch;
    const isTampered = !hashMatch || !!tamperMatch;
    const recallReason = recallDetails?.reason || (isRecalled ? "Official batch safety recall active." : null);

    const firstTest = dbBatch?.qualityTests?.[0];
    const qualityEvent = dbBatch?.events?.find((e: any) => e.stage === "QUALITY_TESTED" || e.stage === "LAB_TESTING");

    const normalizedTestResult = firstTest?.result
      ? firstTest.result.toUpperCase().startsWith("PASS")
        ? "PASS"
        : firstTest.result.toUpperCase().startsWith("FAIL")
          ? "FAIL"
          : firstTest.result.toUpperCase()
      : null;

    const eventNotesLower = qualityEvent?.notes?.toLowerCase() || "";
    const eventLocationLower = qualityEvent?.location?.toLowerCase() || "";
    const isQualityEventFailed = Boolean(
      qualityEvent &&
      (eventNotesLower.includes("failed") ||
        eventNotesLower.includes("fail") ||
        eventLocationLower.includes("failed") ||
        eventLocationLower.includes("fail"))
    );
    const isQualityEventPassed = Boolean(qualityEvent && !isQualityEventFailed);

    const isQualityPassed = Boolean(
      normalizedTestResult === "PASS" || (!firstTest && isQualityEventPassed)
    );
    const isQualityFailed = Boolean(
      normalizedTestResult === "FAIL" || (!firstTest && isQualityEventFailed)
    );
    const isQualityTested = Boolean(firstTest || qualityEvent);

    // Dynamic trust score factors
    let trustScore = 0;
    if (isTampered || isRecalled) {
      trustScore = 0;
    } else {
      let score = 0;
      if (onChainVerified && hashMatch) score += 35;
      else if (dbBatch?.metadataHash && hashMatch) score += 25;
      else if (dbBatch?.blockchainTx) score += 20;
      else score += 10;

      if (isQualityPassed) score += 30;
      else if (isQualityFailed) score -= 40;

      const eventCount = dbBatch?.events?.length || 0;
      score += Math.min(15, eventCount * 5);

      if (dbBatch?.beekeeper?.isVerified) score += 10;
      else if (dbBatch?.beekeeper) score += 5;
      if (dbBatch?.location || dbBatch?.hive?.location) score += 10;

      if (anomalyWarning) score = Math.min(45, score - 35);
      if (jarCheck && (jarCheck.status === "INVALID" || jarCheck.status === "CLONE_SUSPECTED")) {
        score = Math.min(30, score - 40);
      }

      if (isQualityFailed) {
        score = Math.min(25, score);
      }

      trustScore = Math.max(10, Math.min(100, score));
    }

    const eventCount = dbBatch?.events?.length || 0;
    const events = dbBatch?.events || [];

    // ── 7. Construct Lifecycle-Aware Consumer Milestones (Consumer Truth) ──
    // Stage 1: Harvested (Always completed for any registered batch)
    const harvestMilestone = {
      step: "01",
      key: "HARVESTED",
      title: "Harvested",
      status: "COMPLETED" as const,
      isCompleted: true,
      isCurrent: false,
      icon: "honey",
      description: "Raw honey was ethically harvested from registered beekeeping operations and anchored to blockchain.",
      location: dbBatch?.location || dbBatch?.hive?.location || (onChainBatch as any)?.originLocation || "Apiary Location",
      date: dbBatch?.harvestDate || dbBatch?.createdAt,
      actorName: dbBatch?.beekeeper?.name || "Registered Beekeeper",
      actorRole: "Beekeeper",
      actorVerified: dbBatch?.beekeeper?.isVerified || false,
      cluster: dbBatch?.hive?.cluster?.name || null,
      flowerSource: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Flora Honey",
    };

    // Stage 2: Processing & Custody Transfer
    const transferEvent = events.find(
      (e) =>
        e.stage === "PROCESSING" ||
        e.stage === "COLLECTED" ||
        e.stage === "COLLECTION" ||
        e.location?.toLowerCase().includes("processing") ||
        e.notes?.toLowerCase().includes("transferred") ||
        e.notes?.toLowerCase().includes("accepted")
    );

    const transferInitiatedEvent = events.find(
      (e) =>
        e.stage === "PENDING_TRANSFER" ||
        (e.notes && e.notes.toLowerCase().includes("transfer initiated"))
    );

    const batchStatusUpper = (dbBatch?.status || "").toUpperCase();
    const isCustodyAccepted = Boolean(
      transferEvent ||
      ["PROCESSING", "QUALITY_TESTED", "PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(batchStatusUpper) ||
      (onChainBatch && onChainBatch.status >= 2)
    );

    // Physical cold filtration / processing completion check
    const filtrationEvent = events.find(
      (e) =>
        e.stage === "FILTERED" ||
        e.stage === "PROCESSED" ||
        (e.notes && e.notes.toLowerCase().includes("filtration")) ||
        (e.notes && e.notes.toLowerCase().includes("settling"))
    );

    const isSubsequentToProcessing = Boolean(
      isQualityTested ||
      isQualityPassed ||
      ["QUALITY_TESTED", "PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(batchStatusUpper) ||
      (onChainBatch && onChainBatch.status >= 3)
    );

    const isProcessingCompleted = Boolean(filtrationEvent || isSubsequentToProcessing);

    const processorActor =
      filtrationEvent?.actor?.name ||
      transferEvent?.actor?.name ||
      transferEvent?.location ||
      "KVIC Honey Processing Facility";
    const processingLocation =
      filtrationEvent?.location ||
      transferEvent?.location ||
      "Regional Processing Center";
    const processingDate = filtrationEvent?.timestamp || transferEvent?.timestamp || null;

    let processingStatus: "COMPLETED" | "IN_PROGRESS" | "PENDING" = "PENDING";
    let processingDesc = "Raw honey batch is registered at the apiary. Awaiting custody transfer and intake at an authorized KVIC processing center.";
    let processingHighlights = [
      "Batch registered on-chain by certified beekeeper",
      "Awaiting temperature-controlled custody transfer",
      "Cold filtration & moisture regulation scheduled upon intake",
    ];

    if (isProcessingCompleted) {
      processingStatus = "COMPLETED";
      processingDesc = "Honey was transferred under temperature custody to an authorized facility where cold micro-filtration (<45°C) and purity preparation were completed.";
      processingHighlights = [
        "Transferred under temperature-controlled custody",
        "Cold filtration completed (enzymes preserved)",
        "Zero artificial heating or adulterants",
      ];
    } else if (isCustodyAccepted) {
      // Facility accepted custody, but cold micro-filtration & settling is in progress!
      processingStatus = "IN_PROGRESS";
      processingDesc = "Custody accepted by processing facility. Currently undergoing temperature-controlled gravity settling and cold micro-filtration (<45°C).";
      processingHighlights = [
        "Custody accepted at authorized processing facility",
        "Cold micro-filtration (<45°C) & settling underway",
        "Enzyme preservation protocol active",
      ];
    } else if (transferInitiatedEvent) {
      // Transfer initiated, in transit
      processingStatus = "IN_PROGRESS";
      processingDesc = "Custody transfer initiated by beekeeper. En route under temperature monitoring to authorized processing facility.";
      processingHighlights = [
        "Transfer initiated by registered beekeeper",
        "Awaiting facility intake and custody confirmation",
        "Cold filtration scheduled upon arrival",
      ];
    }

    const processingMilestone = {
      step: "02",
      key: "PROCESSED",
      title: "Processed & Filtered",
      status: processingStatus,
      isCompleted: processingStatus === "COMPLETED",
      isCurrent: processingStatus === "IN_PROGRESS",
      icon: "factory",
      description: processingDesc,
      location: (isCustodyAccepted || isProcessingCompleted) ? processingLocation : null,
      date: processingDate,
      facilityName: (isCustodyAccepted || isProcessingCompleted) ? processorActor : null,
      facilityVerified: isCustodyAccepted || isProcessingCompleted,
      highlights: processingHighlights,
    };

    // Stage 3: Quality Tested
    const testRequestedEvent = events.find(
      (e) =>
        e.stage === "TEST_REQUESTED" ||
        e.stage === "TESTING" ||
        e.stage === "LAB_SAMPLE" ||
        (e.notes && e.notes.toLowerCase().includes("sample"))
    );
    const isTestRequested = Boolean(
      testRequestedEvent ||
      batchStatusUpper === "TEST_REQUESTED" ||
      batchStatusUpper === "TESTING"
    );

    const isQualityCompleted = Boolean(
      isQualityPassed ||
      isQualityFailed ||
      ["QUALITY_TESTED", "QUALITY_FAILED", "PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(batchStatusUpper) ||
      (onChainBatch && onChainBatch.status >= 3)
    );

    let qualityStatus: "COMPLETED" | "IN_PROGRESS" | "PENDING" | "FAILED" = "PENDING";
    let qualityDesc = "Certified laboratory analysis (moisture, HMF, sugar ratios) scheduled after facility filtration.";

    if (isQualityCompleted) {
      qualityStatus = isQualityPassed ? "COMPLETED" : "FAILED";
      qualityDesc = "Certified laboratory spectrometry analysis conducted according to national food safety standards (FSSAI/IS:4941).";
    } else if (isTestRequested) {
      qualityStatus = "IN_PROGRESS";
      qualityDesc = "Sample dispatched to accredited NABL laboratory. Spectrometry analysis (moisture, HMF, sugar profile) in progress.";
    } else if (isProcessingCompleted) {
      // Step 2 is complete, now Step 3 is the active step awaiting lab testing
      qualityStatus = "IN_PROGRESS";
      qualityDesc = "Cold filtration complete. Batch sample queued for certified NABL spectrometry analysis.";
    } else {
      // Step 2 is NOT complete yet! Step 3 must be PENDING!
      qualityStatus = "PENDING";
      qualityDesc = "Certified laboratory analysis (moisture, HMF, sugar ratios) scheduled after cold micro-filtration completion.";
    }

    const qualityMilestone = {
      step: "03",
      key: "QUALITY_TESTED",
      title: "Quality Tested",
      status: qualityStatus,
      isCompleted: qualityStatus === "COMPLETED",
      isCurrent: qualityStatus === "IN_PROGRESS",
      icon: "lab",
      description: qualityDesc,
      testedBy: isQualityCompleted
        ? (firstTest?.lab?.name || qualityEvent?.actor?.name || "NABL Accredited Testing Facility")
        : (isTestRequested ? (testRequestedEvent?.actor?.name || "NABL Testing Facility") : null),
      result: isQualityPassed ? "PASSED" : isQualityFailed ? "FAILED" : isQualityTested ? "TESTED" : "PENDING",
      date: isQualityCompleted
        ? (firstTest?.testedAt || qualityEvent?.timestamp || null)
        : (testRequestedEvent?.timestamp || null),
      parameters: isQualityCompleted
        ? {
            moisture: {
              value: firstTest?.moisture !== null && firstTest?.moisture !== undefined ? Number(firstTest.moisture) : null,
              status: firstTest && firstTest.moisture !== null ? (Number(firstTest.moisture) <= 20 ? "PASS" : "FAIL") : null,
              label: "Moisture Content",
              guideline: "< 20% (FSSAI Limit)",
            },
            hmf: {
              value: firstTest?.hfmContent !== null && firstTest?.hfmContent !== undefined ? Number(firstTest.hfmContent) : null,
              status: firstTest && firstTest.hfmContent !== null ? (Number(firstTest.hfmContent) <= 80 ? "PASS" : "FAIL") : null,
              label: "HMF Freshness",
              guideline: "< 80 mg/kg",
            },
            fgRatio: {
              value:
                firstTest?.fructose && firstTest?.glucose
                  ? Number((Number(firstTest.fructose) / Number(firstTest.glucose)).toFixed(2))
                  : null,
              status: "PASS",
              label: "Fructose / Glucose Ratio",
              guideline: "Natural Floral Balance",
            },
            sucrose: {
              value: firstTest?.sucrose !== null && firstTest?.sucrose !== undefined ? Number(firstTest.sucrose) : null,
              status: firstTest && firstTest.sucrose !== null ? (Number(firstTest.sucrose) <= 5 ? "PASS" : "FAIL") : null,
              label: "Sucrose Content",
              guideline: "< 5% (Pure Floral)",
            },
          }
        : null,
      certificateUrl: isQualityCompleted
        ? getPinataGatewayUrl(
            firstTest?.reportUrl ||
            firstTest?.reportHash ||
            (dbBatch as any)?.qualityCertificate
          )
        : null,
    };

    // Stage 4: Bottled & Packed
    const packedEvent = events.find(
      (e) =>
        e.stage === "PACKED" ||
        e.stage === "PACKAGING" ||
        e.notes?.toLowerCase().includes("bottled") ||
        e.notes?.toLowerCase().includes("pack")
    );
    const isPackedCompleted = Boolean(
      packagingInfo?.isPackaged ||
      packedEvent ||
      ["PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(dbBatch?.status?.toUpperCase() || "") ||
      (onChainBatch && onChainBatch.status >= 5)
    );

    const packagingMilestone = {
      step: "04",
      key: "PACKED",
      title: "Bottled & Packed",
      status: (isPackedCompleted
        ? "COMPLETED"
        : (isQualityCompleted && isQualityPassed ? "IN_PROGRESS" : "PENDING")) as "COMPLETED" | "IN_PROGRESS" | "PENDING",
      isCompleted: isPackedCompleted,
      isCurrent: !isPackedCompleted && isQualityCompleted && isQualityPassed,
      icon: "package",
      description: isPackedCompleted
        ? "Tested pure honey was bottled in food-grade packaging with individual digital tamper-seals."
        : "Tested pure honey will be bottled in food-grade packaging with individual cryptographic digital tamper-seals.",
      date: isPackedCompleted
        ? (packagingInfo?.packagingTimestamp ? new Date(packagingInfo.packagingTimestamp * 1000) : (packedEvent?.timestamp || null))
        : null,
      totalUnits: isPackedCompleted ? (packagingInfo?.totalUnits || null) : null,
      unitWeightGrams: packagingInfo?.unitWeightGrams || 500,
      bottleSerial: isPackedCompleted ? (targetBottleSerial || null) : null,
      packageId: isPackedCompleted
        ? (targetBottleSerial ? `Jar #${targetBottleSerial}` : "Standard Certified Jar")
        : null,
      tamperSealStatus: isPackedCompleted
        ? (jarCheck?.status === "INVALID" ? "COMPROMISED" : "GENUINE_SEALED")
        : "PENDING_PACKAGING",
    };

    // Stage 5: Distributed
    const distributionEvent = events.find((e) => e.stage === "DISTRIBUTED" || e.stage === "DISTRIBUTION");
    const isDistributedCompleted = Boolean(
      distributionEvent ||
      ["DISTRIBUTED", "RETAIL", "COMPLETED"].includes(dbBatch?.status?.toUpperCase() || "") ||
      (onChainBatch && onChainBatch.status >= 6)
    );

    const distributionMilestone = {
      step: "05",
      key: "DISTRIBUTED",
      title: "Distributed",
      status: (isDistributedCompleted
        ? "COMPLETED"
        : (isPackedCompleted ? "IN_PROGRESS" : "PENDING")) as "COMPLETED" | "IN_PROGRESS" | "PENDING",
      isCompleted: isDistributedCompleted,
      isCurrent: !isDistributedCompleted && isPackedCompleted,
      icon: "truck",
      description: isDistributedCompleted
        ? "The packaged honey entered the certified distribution network."
        : "Packaged honey will be dispatched under monitored temperature custody to distribution hubs.",
      fromLocation: isDistributedCompleted ? processingLocation : null,
      toLocation: isDistributedCompleted ? (distributionEvent?.location || "Regional Distribution Center") : null,
      date: isDistributedCompleted ? (distributionEvent?.timestamp || null) : null,
      carrier: isDistributedCompleted ? (distributionEvent?.actor?.name || "Certified Supply Chain Network") : null,
      recorded: isDistributedCompleted,
    };

    // Stage 6: Retail Ready
    const retailEvent = events.find((e) => e.stage === "RETAIL" || e.stage === "SOLD" || e.stage === "COMPLETED");
    const isRetailCompleted = Boolean(
      retailEvent ||
      ["RETAIL", "COMPLETED"].includes(dbBatch?.status?.toUpperCase() || "") ||
      (onChainBatch && onChainBatch.status >= 7)
    );

    const retailMilestone = {
      step: "06",
      key: "RETAIL",
      title: "Ready for Consumer",
      status: (isRetailCompleted
        ? "COMPLETED"
        : (isDistributedCompleted ? "IN_PROGRESS" : "PENDING")) as "COMPLETED" | "IN_PROGRESS" | "PENDING",
      isCompleted: isRetailCompleted,
      isCurrent: !isRetailCompleted && isDistributedCompleted,
      icon: "store",
      description: isRetailCompleted
        ? "Reached verified retailer shelf or consumer delivery."
        : "Final stage where verified honey reaches authorized retail shelves or consumer purchase.",
      location: isRetailCompleted ? (retailEvent?.location || "Certified Retail Outlet") : null,
      date: isRetailCompleted ? (retailEvent?.timestamp || null) : null,
      statusLabel: isRetailCompleted ? "AUTHENTICATED_SHELF" : "PENDING",
    };

    const consumerMilestones = [
      harvestMilestone,
      processingMilestone,
      qualityMilestone,
      packagingMilestone,
      distributionMilestone,
      retailMilestone,
    ];

    // ── Dedicated Drum Milestones (4 Logical Stages: Harvest → Processing Intake → Lab Quality → Packaging) ──
    const isProcessingIntakeCompleted = Boolean(isProcessingCompleted || isCustodyAccepted || isPackedCompleted);
    const isProcessingIntakeInProgress = Boolean(!isProcessingIntakeCompleted && transferInitiatedEvent);

    const drumMilestones = [
      {
        step: "01",
        key: "HARVESTED",
        title: "Harvested & Tagged",
        titleHi: "निष्कर्षण एवं ड्रम सील",
        status: "COMPLETED" as const,
        isCompleted: true,
        isCurrent: false,
        date: dbBatch?.harvestDate || dbBatch?.createdAt,
        location: dbBatch?.location || dbBatch?.hive?.location || (onChainBatch as any)?.originLocation || "Apiary Location",
        actor: dbBatch?.beekeeper?.name || "Registered Beekeeper",
        actorVerified: dbBatch?.beekeeper?.isVerified || false,
        description: "Raw honey was ethically extracted and sealed in this bulk drum at the apiary.",
        descriptionHi: "कच्चा शहद पंजीकृत मधुमक्खी फार्म पर शुद्धता से निकाला गया एवं आधिकारिक ड्रम में सील किया गया।",
      },
      {
        step: "02",
        key: "PROCESSING_INTAKE",
        title: "Processing Center Intake",
        titleHi: "प्रसंस्करण केंद्र पर आवक",
        status: isProcessingIntakeCompleted
          ? ("COMPLETED" as const)
          : isProcessingIntakeInProgress
          ? ("IN_PROGRESS" as const)
          : ("PENDING" as const),
        isCompleted: isProcessingIntakeCompleted,
        isCurrent: isProcessingIntakeInProgress,
        date: processingDate,
        location: isProcessingIntakeCompleted ? processingLocation : null,
        facilityName: isProcessingIntakeCompleted ? processorActor : null,
        description: isProcessingIntakeCompleted
          ? "Custody transferred and bulk drum received at authorized processing facility."
          : isProcessingIntakeInProgress
          ? "Custody transfer initiated by beekeeper. Drum is en route under transit custody."
          : "Raw bulk drum sealed at apiary. Awaiting transit handover to authorized processing facility.",
        descriptionHi: isProcessingIntakeCompleted
          ? "कस्टडी हस्तांतरण पूर्ण और ड्रम अधिकृत प्रसंस्करण केंद्र पर प्राप्त किया गया।"
          : isProcessingIntakeInProgress
          ? "पालक द्वारा कस्टडी हस्तांतरण शुरू किया गया। ड्रम पारगमन में है।"
          : "कच्चा ड्रम फार्म पर सील है। प्रसंस्करण केंद्र को सौंपने की प्रतीक्षा में।",
      },
      {
        step: "03",
        key: "QUALITY_TESTING",
        title: "Certified Quality Testing",
        titleHi: "राष्ट्रीय लैब गुणवत्ता विश्लेषण",
        status: qualityStatus,
        isCompleted: qualityStatus === "COMPLETED",
        isCurrent: qualityStatus === "IN_PROGRESS",
        testedBy: qualityMilestone.testedBy,
        result: qualityMilestone.result,
        date: qualityMilestone.date,
        parameters: qualityMilestone.parameters,
        certificateUrl: qualityMilestone.certificateUrl,
        description: qualityDesc,
        descriptionHi: isQualityCompleted
          ? (isQualityPassed ? "राष्ट्रीय खाद्य सुरक्षा मानकों (FSSAI/CBRTI) के अनुरूप प्रयोगशाला परीक्षण में शुद्ध प्रमाणित।" : "प्रयोगशाला परीक्षण में मानक पूरे नहीं हुए।")
          : (qualityStatus === "IN_PROGRESS" ? "नमूना मान्यता प्राप्त प्रयोगशाला में परीक्षण के अधीन है।" : "प्रसंस्करण केंद्र पर आवक के पश्चात गुणवत्ता परीक्षण निर्धारित है।"),
      },
      {
        step: "04",
        key: "PACKAGING",
        title: "Packaging Lineage Created",
        titleHi: "बोतलबंद व पैकेजिंग लीनेज",
        status: isPackedCompleted
          ? ("COMPLETED" as const)
          : (isQualityCompleted && isQualityPassed ? ("IN_PROGRESS" as const) : ("PENDING" as const)),
        isCompleted: isPackedCompleted,
        isCurrent: !isPackedCompleted && isQualityCompleted && isQualityPassed,
        date: isPackedCompleted ? (packagingMilestone.date || dbBatch?.events?.find((e) => e.stage === "PACKED")?.timestamp || null) : null,
        totalUnits: isPackedCompleted ? (packagingInfo?.totalUnits || dbBatch?.bottleUnits?.length || 0) : 0,
        unitWeightGrams: packagingInfo?.unitWeightGrams || 500,
        merkleRoot: (onChainBatch as any)?.merkleRoot || packagingInfo?.merkleRoot || null,
        description: isPackedCompleted
          ? `Bulk drum was cold-filtered and packaged into ${packagingInfo?.totalUnits || dbBatch?.bottleUnits?.length || "serialized"} retail units. Drum lifecycle completed.`
          : "Retail packaging and Merkle tree generation will take place after certified quality approval.",
        descriptionHi: isPackedCompleted
          ? `ड्रम का पूरा शहद कोल्ड-फ़िल्टर करके ${packagingInfo?.totalUnits || dbBatch?.bottleUnits?.length || 0} खुदरा बोतलों में पैक हो चुका है। ड्रम चक्र समाप्त।`
          : "गुणवत्ता परीक्षण अनुमोदन के पश्चात खुदरा बोतलबंद एवं मर्कल ट्री जनरेट किया जाएगा।",
      },
    ];

    const completedMilestones = consumerMilestones.filter((m) => m.status === "COMPLETED");
    const currentActiveMilestone =
      consumerMilestones.find((m) => m.status === "IN_PROGRESS") ||
      (isRetailCompleted ? null : harvestMilestone);
    const completedCount = completedMilestones.length;
    const totalCount = consumerMilestones.length;
    const isJourneyComplete = Boolean(
      isRetailCompleted ||
      (isPackedCompleted && isQualityPassed && eventCount >= 3)
    );

    const isFullyVerified = Boolean(
      !isTampered &&
      !isRecalled &&
      !anomalyWarning &&
      isQualityPassed &&
      isJourneyComplete &&
      trustScore >= 70 &&
      (onChainVerified ? hashMatch : true)
    );

    const isPackaged = Boolean(
      isPackedCompleted ||
      (dbBatch?.bottleUnits && dbBatch.bottleUnits.length > 0) ||
      packagingInfo?.isPackaged
    );

    const packagingDate =
      packagingMilestone.date ||
      dbBatch?.events?.find((e) => e.stage === "PACKED")?.timestamp ||
      null;

    const unitWeightGrams =
      packagingInfo?.unitWeightGrams ||
      (dbBatch?.quantity && dbBatch.bottleUnits.length > 0
        ? Math.round((Number(dbBatch.quantity) * 1000) / dbBatch.bottleUnits.length)
        : 500);

    // Build Bulk Drum Payload
    return NextResponse.json({
      isDrumTrace: true,
      entityType: "BULK_INDUSTRIAL_DRUM",
      isPackaged,
      packagingDate,
      unitWeightGrams,
      verified: isFullyVerified,
      isLabTested: isQualityTested,
      isJourneyComplete,
      batchStatus: dbBatch?.status || (isPackaged ? "PACKED" : "HARVESTED"),
      completedMilestonesCount: completedCount,
      totalMilestonesCount: totalCount,
      currentStageKey: currentActiveMilestone?.key || (isRetailCompleted ? "COMPLETED" : "HARVESTED"),
      currentStageTitle: currentActiveMilestone?.title || (isRetailCompleted ? "Delivered / Consumer Ready" : "Harvested"),
      currentStageSummary: `Stage ${completedCount} of ${totalCount} • ${currentActiveMilestone ? `Currently: ${currentActiveMilestone.title}` : "Lifecycle Completed"}`,
      batchId: targetBatchId,
      bottleSerial: targetBottleSerial,
      bottles: (dbBatch?.bottleUnits || []).map((b) => ({
        serial: b.serial,
        status: b.status,
        scannedCount: b.scannedCount,
        leafHash: b.leafHash,
        lastScannedAt: b.lastScannedAt,
        // Omit traceToken so physical cap QR seal scanning is mandatory
        currentOwner: (b as any).currentOwner
          ? {
              name: (b as any).currentOwner.name,
              role: (b as any).currentOwner.role,
            }
          : null,
        custodyEvents: ((b as any).custodyEvents || []).map((evt: any) => ({
          action: evt.action,
          fromName: evt.fromUser?.name,
          toName: evt.toUser?.name,
          toRole: evt.toUser?.role,
          timestamp: evt.timestamp,
          notes: evt.notes,
          txHash: evt.txHash,
        })),
      })),
      totalBottlesCount: dbBatch?.bottleUnits?.length || packagingInfo?.totalUnits || 0,
      contractAddress: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x75813395f359dBA34bc952658Ef54F5E897a1347",
      merkleRoot:
        (onChainBatch as any)?.merkleRoot ||
        packagingInfo?.merkleRoot ||
        dbBatch?.events?.find((e) => e.stage === "PACKED")?.notes?.match(/Merkle Root:\s*(0x[a-fA-F0-9]{64})/)?.[1] ||
        null,
      isEncryptedToken,
      honeyType: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Pure Flora Honey",
      quantityKg: dbBatch?.quantity ? Number(dbBatch.quantity) : null,
      harvestDate: dbBatch?.harvestDate || dbBatch?.createdAt,
      originLocation: dbBatch?.location || dbBatch?.hive?.location || "Apiary Location",
      metadataHash: dbBatch?.metadataHash || (onChainBatch as any)?.metadataHash || currentDataHash || null,
      blockchainTx: dbBatch?.blockchainTx || null,
      hiveCodes: hiveCodes,
      beekeeper: {
        name: dbBatch?.beekeeper?.name || "Registered Beekeeper",
        cluster: dbBatch?.hive?.cluster?.name || null,
        isVerified: dbBatch?.beekeeper?.isVerified || false,
      },
      quality: {
        tested: isQualityTested,
        status: isQualityPassed ? "PASS" : isQualityFailed ? "FAIL" : "PENDING",
        labName: qualityMilestone.testedBy || firstTest?.lab?.name || null,
        moisture: qualityMilestone.parameters?.moisture?.value ?? (firstTest?.moisture ? Number(firstTest.moisture) : null),
        hmf: qualityMilestone.parameters?.hmf?.value ?? (firstTest?.hfmContent ? Number(firstTest.hfmContent) : null),
        fructoseGlucoseRatio: qualityMilestone.parameters?.fgRatio?.value ?? (firstTest?.fructose && firstTest?.glucose ? Number((Number(firstTest.fructose) / Number(firstTest.glucose)).toFixed(2)) : null),
        sucrose: qualityMilestone.parameters?.sucrose?.value ?? (firstTest?.sucrose ? Number(firstTest.sucrose) : null),
        testedAt: qualityMilestone.date || firstTest?.testedAt || null,
        certificateUrl: qualityMilestone.certificateUrl || firstTest?.reportUrl || null,
      },
      consumerMilestones,
      drumMilestones,
      trustScore,
      tampered: isTampered,
      recalled: isRecalled,
      recallReason,
      anomalyWarning,
      anomalyReason,
      bottleCheck: jarCheck,
      jarCheck,
      scannedLocation: location,
      scanCoords,
    });
  } catch (error: any) {
    console.error("Trace API Error:", error);
    return NextResponse.json(
      { error: "Failed to generate consumer trace verification" },
      { status: 500 }
    );
  }
}
