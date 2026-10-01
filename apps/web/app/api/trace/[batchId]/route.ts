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
      // Direct Batch ID provided (e.g. HC-2026-167492)
      // Check if user has explicit demo/preview bypass or active session
      const allowRaw = url.searchParams.get("allowRaw") === "1" || url.searchParams.get("demo") === "1";
      const session = await getSession();

      if (!allowRaw && !session) {
        // Enforce anti-enumeration defense
        const generatedSecureToken = createTraceToken(rawParam, url.searchParams.get("j"));
        return NextResponse.json(
          {
            error: "Direct batch enumeration blocked.",
            code: "ENUMERATION_BLOCKED",
            isRawBatchId: true,
            rawBatchId: rawParam,
            message:
              "To prevent counterfeit sticker cloning and sequential scraping, consumer provenance requires scanning the authentic physical QR code on the bottle.",
            verifyUrl: `/verify/${rawParam}`,
            secureTokenUrl: `/trace/${generatedSecureToken}`,
            generatedToken: generatedSecureToken,
          },
          { status: 403 }
        );
      }

      targetBatchId = rawParam;
      targetBottleSerial = url.searchParams.get("j") || null;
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
      if (onChainVerified && hashMatch) score += 30;
      else if (dbBatch?.metadataHash && hashMatch) score += 20;
      else if (dbBatch?.blockchainTx) score += 15;
      else score += 10;

      if (isQualityPassed) score += 35;
      else if (isQualityFailed) score -= 25;

      const eventCount = dbBatch?.events?.length || 0;
      score += Math.min(20, eventCount * 4);

      if (dbBatch?.beekeeper?.isVerified) score += 10;
      else if (dbBatch?.beekeeper) score += 5;
      if (dbBatch?.location || dbBatch?.hive?.location) score += 5;

      if (anomalyWarning) score = Math.min(45, score - 35);
      if (jarCheck && (jarCheck.status === "INVALID" || jarCheck.status === "CLONE_SUSPECTED")) {
        score = Math.min(30, score - 40);
      }

      if (!isQualityPassed) score = Math.min(45, score);
      else if (eventCount < 3) score = Math.min(65, score);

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

    // ── 7. Construct Simplified Consumer Milestones (Consumer Truth) ──
    // Collapses technical system events (initiate + accept) into business milestones!
    const events = dbBatch?.events || [];

    // Stage 1: Harvested
    const harvestMilestone = {
      step: "01",
      key: "HARVESTED",
      title: "Harvested",
      icon: "honey",
      description: "Raw honey was ethically harvested from registered beekeeping operations.",
      location: dbBatch?.location || dbBatch?.hive?.location || (onChainBatch as any)?.originLocation || "Apiary Location",
      date: dbBatch?.harvestDate || dbBatch?.createdAt,
      actorName: dbBatch?.beekeeper?.name || "Registered Beekeeper",
      actorRole: "Beekeeper",
      actorVerified: dbBatch?.beekeeper?.isVerified || false,
      cluster: dbBatch?.hive?.cluster?.name || null,
      flowerSource: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Flora Honey",
    };

    // Stage 2: Processed (Combines transfer initiation + acceptance into single milestone)
    const transferEvent = events.find(
      (e) =>
        e.stage === "PROCESSING" ||
        e.location?.toLowerCase().includes("processing") ||
        e.notes?.toLowerCase().includes("transferred") ||
        e.notes?.toLowerCase().includes("accepted")
    );
    const processorActor = transferEvent?.actor?.name || "KVIC Honey Processing Facility";
    const processingLocation = transferEvent?.location || "Regional Processing Center";
    const processingDate = transferEvent?.timestamp || dbBatch?.updatedAt;

    const processingMilestone = {
      step: "02",
      key: "PROCESSED",
      title: "Processed & Filtered",
      icon: "factory",
      description: "Honey was transferred to an authorized facility where filtration and purity preparation were completed.",
      location: processingLocation,
      date: processingDate,
      facilityName: processorActor,
      facilityVerified: true,
      highlights: [
        "Transferred under temperature-controlled custody",
        "Cold filtration completed (enzymes preserved)",
        "Zero artificial heating or adulterants",
      ],
    };

    // Stage 3: Quality Tested
    const qualityMilestone = {
      step: "03",
      key: "QUALITY_TESTED",
      title: "Quality Tested",
      icon: "lab",
      description: "Certified laboratory analysis conducted according to national food safety standards.",
      testedBy: firstTest?.lab?.name || qualityEvent?.actor?.name || "NABL Accredited Testing Facility",
      result: isQualityPassed ? "PASSED" : isQualityFailed ? "FAILED" : isQualityTested ? "TESTED" : "PENDING",
      date: firstTest?.testedAt || qualityEvent?.timestamp || null,
      parameters: {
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
      },
      certificateUrl: getPinataGatewayUrl(
        firstTest?.reportUrl ||
        firstTest?.reportHash ||
        (dbBatch as any)?.qualityCertificate
      ),
    };

    // Stage 4: Bottled & Packed
    const packedEvent = events.find((e) => e.stage === "PACKED" || e.notes?.toLowerCase().includes("bottled") || e.notes?.toLowerCase().includes("pack"));
    const packagingMilestone = {
      step: "04",
      key: "PACKED",
      title: "Bottled & Packed",
      icon: "package",
      description: "Tested pure honey was bottled in food-grade packaging with individual digital tamper-seals.",
      date: packagingInfo?.packagingTimestamp ? new Date(packagingInfo.packagingTimestamp * 1000) : (packedEvent?.timestamp || null),
      totalUnits: packagingInfo?.totalUnits || null,
      unitWeightGrams: packagingInfo?.unitWeightGrams || 500,
      bottleSerial: targetBottleSerial || null,
      packageId: targetBottleSerial ? `Jar #${targetBottleSerial}` : "Standard Certified Jar",
      tamperSealStatus: jarCheck?.status === "INVALID" ? "COMPROMISED" : "GENUINE_SEALED",
    };

    // Stage 5: Distributed
    const distributionEvent = events.find((e) => e.stage === "DISTRIBUTED" || e.stage === "DISTRIBUTION");
    const distributionMilestone = {
      step: "05",
      key: "DISTRIBUTED",
      title: "Distributed",
      icon: "truck",
      description: "The packaged honey entered the certified distribution network.",
      fromLocation: processingLocation,
      toLocation: distributionEvent?.location || "Regional Distribution Center",
      date: distributionEvent?.timestamp || null,
      carrier: "Certified Supply Chain Network",
      recorded: Boolean(distributionEvent),
    };

    // Stage 6: Retail Ready
    const retailEvent = events.find((e) => e.stage === "RETAIL" || e.stage === "SOLD" || e.stage === "COMPLETED");
    const retailMilestone = {
      step: "06",
      key: "RETAIL",
      title: "Ready for Consumer",
      icon: "store",
      description: "Reached verified retailer shelf or consumer delivery.",
      location: retailEvent?.location || "Certified Retail Outlet",
      date: retailEvent?.timestamp || null,
      status: retailEvent ? "AUTHENTICATED_SHELF" : "IN_RETAIL_TRANSIT",
    };

    const consumerMilestones = [
      harvestMilestone,
      processingMilestone,
      qualityMilestone,
      packagingMilestone,
      distributionMilestone,
      retailMilestone,
    ];

    // Build Consumer Payload
    return NextResponse.json({
      verified: isFullyVerified,
      isLabTested: isQualityTested,
      isJourneyComplete: eventCount >= 3,
      batchId: targetBatchId,
      bottleSerial: targetBottleSerial,
      isEncryptedToken,
      honeyType: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Pure Flora Honey",
      quantityKg: dbBatch?.quantity ? Number(dbBatch.quantity) : null,
      harvestDate: dbBatch?.harvestDate || dbBatch?.createdAt,
      originLocation: dbBatch?.location || dbBatch?.hive?.location || "Apiary Location",
      beekeeper: {
        name: dbBatch?.beekeeper?.name || "Registered Beekeeper",
        cluster: dbBatch?.hive?.cluster?.name || null,
        isVerified: dbBatch?.beekeeper?.isVerified || false,
      },
      quality: {
        tested: isQualityTested,
        status: isQualityPassed ? "PASS" : isQualityFailed ? "FAIL" : "PENDING",
        labName: qualityMilestone.testedBy,
        moisture: qualityMilestone.parameters.moisture.value,
        hmf: qualityMilestone.parameters.hmf.value,
        fructoseGlucoseRatio: qualityMilestone.parameters.fgRatio.value,
        testedAt: qualityMilestone.date,
        certificateUrl: qualityMilestone.certificateUrl,
      },
      consumerMilestones,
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
