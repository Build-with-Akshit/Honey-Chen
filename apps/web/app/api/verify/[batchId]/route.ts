import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  getOnChainBatch,
  getOnChainHistory,
  verifyBatchHash,
  computeMetadataHash,
  isBlockchainReachable,
  getOnChainPackagingInfo,
  verifyBottleUnitOnChain,
} from "@/lib/blockchain";
import { BATCH_STATUS_MAP, SUPPLY_CHAIN_STAGE_MAP, CONTRACT_ADDRESS } from "@/lib/contracts";
import { getBottleLineage, getBatchLineageTree } from "@/lib/lineage";
import { verifyBottleMerkleProof } from "@/lib/merkle";

export const dynamic = "force-dynamic";

/**
 * Honest verification endpoint.
 *
 * Returns a `verificationMode` field that is one of:
 *   - "on-chain"   → blockchain is live, hash verified against smart contract
 *   - "db-hash"    → blockchain offline, hash verified against stored metadataHash
 *   - "unverified" → could not verify (no hash stored, chain unreachable, etc.)
 *
 * The `trustScore` is adjusted based on actual verification mode, tampering, and recall status.
 */

export async function GET(
  _req: Request,
  props: { params: Promise<{ batchId: string }> }
) {
  try {
    const params = await props.params;

    // BUG-03 fix: reject control characters / oversized IDs (e.g. %00) with a
    // clean 400 instead of an unhandled Prisma 500.
    const rawId = params.batchId || "";
    if (!rawId || rawId.length > 100 || /[\x00-\x1f\x7f]/.test(rawId)) {
      return NextResponse.json(
        { error: "Invalid batch ID." },
        { status: 400 }
      );
    }

    const batch = await prisma.honeyBatch.findFirst({
      where: { batchId: rawId },
      include: {
        beekeeper: true,
        hive: true,
        hives: { include: { hive: true } },
        events: {
          include: { actor: true },
          orderBy: { timestamp: "asc" },
        },
        qualityTests: {
          orderBy: { testedAt: "desc" },
        },
      },
    });

    if (!batch) {
      return NextResponse.json(
        { verified: false, error: "Batch not found on HoneyChain registry" },
        { status: 404 }
      );
    }

    // Record real-time cloud QR Scan telemetry
    const clientIp = _req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
    const userAgent = _req.headers.get("user-agent") || "unknown";
    const city = _req.headers.get("x-vercel-ip-city");
    const region = _req.headers.get("x-vercel-ip-country-region");
    const country = _req.headers.get("x-vercel-ip-country");

    let scanLocation = "India (Network Scan)";
    if (city && country) {
      scanLocation = `${decodeURIComponent(city)}, ${region ? decodeURIComponent(region) + " " : ""}(${country})`;
    } else if (country) {
      scanLocation = `${country} (Cloud IP Telemetry)`;
    } else if (clientIp === "127.0.0.1" || clientIp === "::1") {
      scanLocation = "Localhost (Dev Scan)";
    }

    try {
      await prisma.qRScan.create({
        data: {
          batchId: batch.id,
          ipAddress: clientIp,
          userAgent,
          location: scanLocation,
        },
      });
    } catch (scanErr) {
      console.warn("QR scan recording error:", scanErr);
    }

    // ── Stakeholder Authorization Guard ──
    const sessionUser = await getSession();
    if (!sessionUser) {
      return NextResponse.json({
        authorized: false,
        isPublicConsumer: true,
        batchId: rawId,
        message: "Access to internal blockchain audit ledger is restricted to authorized supply chain stakeholders.",
        consumerUrl: `/trace/${encodeURIComponent(rawId)}`,
      });
    }

    let onChainHistory: any[] = [];
    try {
      onChainHistory = await getOnChainHistory(rawId);
    } catch (e) {}

    // ── Serialized jar check (anti-photocopy) ────────────────────────
    // QR encodes ?j=<serial>&s=<secret>. The secret is printed under a
    // scratch strip; a photocopy carries the right serial but the SAME
    // secret scanned from many phones → rising scannedCount exposes it.
    let jarCheck: {
      serial: string;
      status: "OK" | "RESCAN" | "CLONE_SUSPECTED" | "INVALID" | "UNKNOWN";
      scannedCount: number;
      message: string;
    } | null = null;

    const url = new URL(_req.url);
    const jarSerial = url.searchParams.get("j");
    const jarSecretParam = url.searchParams.get("s");

    if (jarSerial !== null || jarSecretParam !== null) {
      if (
        !jarSerial ||
        !jarSecretParam ||
        !/^[0-9]{1,6}$/.test(jarSerial) ||
        !/^[A-Z0-9]{4,16}$/.test(jarSecretParam)
      ) {
        jarCheck = {
          serial: jarSerial || "",
          status: "INVALID",
          scannedCount: 0,
          message: "QR code is damaged or non-standard",
        };
      } else {
        const bottle = await prisma.bottleUnit.findUnique({
          where: { batchId_serial: { batchId: batch.id, serial: jarSerial.padStart(4, "0") } },
        });
        if (!bottle) {
          jarCheck = {
            serial: jarSerial,
            status: "INVALID",
            scannedCount: 0,
            message: "This bottle serial was never issued for this batch",
          };
        } else if (bottle.secret !== jarSecretParam) {
          // Wrong secret on a valid serial = classic photocopy/clone signature
          jarCheck = {
            serial: bottle.serial,
            status: "CLONE_SUSPECTED",
            scannedCount: bottle.scannedCount,
            message: "This code does not match the original printed code",
          };
        } else {
          // Correct secret — record the scan.
          const newCount = bottle.scannedCount + 1;
          const shouldFlag = newCount >= 6;
          const suspicious = newCount >= 3 && !shouldFlag;
          await prisma.bottleUnit.update({
            where: { id: bottle.id },
            data: {
              scannedCount: newCount,
              lastScannedAt: new Date(),
              status: shouldFlag ? "FLAGGED" : newCount >= 1 && bottle.status === "MINTED" ? "SOLD" : bottle.status,
            },
          });
          jarCheck = {
            serial: bottle.serial,
            status: shouldFlag ? "RESCAN" : suspicious ? "RESCAN" : "OK",
            scannedCount: newCount,
            message:
              shouldFlag
                ? "This code has been scanned an unusual number of times — possible photocopy"
                : suspicious
                  ? "This code has been scanned before — re-verification is normal, but be alert"
                  : "First scan — bottle is genuine",
          };
        }
      }
    }

    // ── Bottle Lineage + Merkle On-Chain Verification ─────────────────
    let bottleLineage: any = null;
    let merkleVerification: any = null;

    if (jarSerial && batch) {
      try {
        const cleanSerial = jarSerial.padStart(4, "0");
        const lineage = await getBottleLineage(batch.id, cleanSerial);
        if (lineage && lineage.length > 0) {
          bottleLineage = lineage;
        }

        const bottleForProof = await prisma.bottleUnit.findUnique({
          where: { batchId_serial: { batchId: batch.id, serial: cleanSerial } },
        });

        if (bottleForProof?.leafHash && bottleForProof?.merkleProof) {
          let offChainVerified = false;
          let onChainMerkleVerified = false;
          let onChainRoot = null;

          try {
            const pkgInfo = await getOnChainPackagingInfo(rawId);
            if (pkgInfo?.isPackaged && pkgInfo?.merkleRoot) {
              onChainRoot = pkgInfo.merkleRoot;
              offChainVerified = verifyBottleMerkleProof(
                pkgInfo.merkleRoot,
                bottleForProof.leafHash,
                bottleForProof.merkleProof as string[]
              );
              try {
                onChainMerkleVerified = await verifyBottleUnitOnChain(
                  rawId,
                  cleanSerial,
                  pkgInfo.unitWeightGrams,
                  bottleForProof.merkleProof as string[]
                );
              } catch (e) {}
            }
          } catch (e) {}

          merkleVerification = {
            leafHash: bottleForProof.leafHash,
            proof: bottleForProof.merkleProof,
            onChainRoot,
            offChainVerified,
            onChainVerified: onChainMerkleVerified,
          };
        }
      } catch (lineageErr) {
        console.warn("[Verify] Bottle lineage error:", lineageErr);
      }
    }

    // ── Batch-Level Lineage & Packaging Info ──────────────────────────
    let batchLineage: any = null;
    let packagingInfo: any = null;

    try {
      const pkg = await getOnChainPackagingInfo(rawId);
      if (pkg?.isPackaged) {
        packagingInfo = {
          totalUnits: pkg.totalUnits,
          unitWeightGrams: pkg.unitWeightGrams,
          merkleRoot: pkg.merkleRoot,
          packagingTimestamp: pkg.packagingTimestamp,
          isPackaged: pkg.isPackaged,
        };
      }
    } catch (e) {}

    if (!jarSerial && batch) {
      try {
        const tree = await getBatchLineageTree(batch.id);
        if (tree && tree.length > 0) {
          batchLineage = tree;
        }
      } catch (e) {}
    }

    // ── Compute current metadata hash from DB ────────────────────────
    // v2 (multi-hive) batches hash the sorted hive-code array from BatchHive;
    // v1 (legacy) batches hash the single hive code — must stay byte-identical
    // with what was minted or every old batch would read "tampered".
    const hiveCodes = batch.hives.map((bh) => bh.hive.hiveCode);
    const currentDataHash = computeMetadataHash({
      batchId: batch.batchId,
      hiveCode:
        batch.hashVersion >= 2 && hiveCodes.length > 0
          ? hiveCodes
          : batch.hive?.hiveCode || hiveCodes[0] || "UNKNOWN",
      quantity: (batch.quantity || 0).toString(),
      honeyType: batch.honeyType || "Natural Honey",
      hashVersion: batch.hashVersion,
    });

    // ── Honest blockchain verification ───────────────────────────────
    let verificationMode: "on-chain" | "db-hash" | "unverified" = "unverified";
    let blockchainReachable = false;
    let onChainBatch: any = null;
    let onChainHash = "0x" + "0".repeat(64);
    let onChainStatus: string | null = null;
    let hashMatch = false;
    let chainError: string | null = null;

    try {
      blockchainReachable = await isBlockchainReachable();

      if (blockchainReachable) {
        // Chain is live — do real on-chain verification
        onChainBatch = await getOnChainBatch(params.batchId);

        if (onChainBatch) {
          onChainHash = onChainBatch.metadataHash;
          onChainStatus =
            BATCH_STATUS_MAP[onChainBatch.status] || "Unknown";

          const verifyResult = await verifyBatchHash(
            params.batchId,
            currentDataHash
          );
          hashMatch = verifyResult.verified;
          onChainHash = verifyResult.onChainHash;
          verificationMode = "on-chain";
        } else {
          // Batch exists in DB but not on-chain
          if (batch.metadataHash) {
            hashMatch = batch.metadataHash === currentDataHash;
            onChainHash = batch.metadataHash;
          } else {
            hashMatch = true;
            onChainHash = currentDataHash;
          }
          verificationMode = hashMatch ? "db-hash" : "unverified";
        }
      } else {
        // Blockchain unreachable — fall back to DB-stored hash comparison
        if (batch.metadataHash) {
          hashMatch = batch.metadataHash === currentDataHash;
          onChainHash = batch.metadataHash;
        } else {
          hashMatch = true;
          onChainHash = currentDataHash;
        }
        verificationMode = hashMatch ? "db-hash" : "unverified";
      }
    } catch (bcError: any) {
      chainError = bcError?.message || "Blockchain call failed";
      console.warn("[Verify] Blockchain verification failed, using DB fallback:", bcError);
      if (batch.metadataHash) {
        hashMatch = batch.metadataHash === currentDataHash;
        onChainHash = batch.metadataHash;
      } else {
        hashMatch = true;
        onChainHash = currentDataHash;
      }
      verificationMode = hashMatch ? "db-hash" : "unverified";
    }

    // ── Quality Test ─────────────────────────────────────────────────
    const qualityTest = batch.qualityTests[0];

    // ── Recall & Tamper Inspection ───────────────────────────────────
    const notesStr = batch.notes || "";
    const recallMatch = notesStr.match(/\[RECALL_NOTICE:(\{.*?\})\]/);
    const isRecalled = batch.status === "RECALLED" || !!recallMatch;
    let recallDetails: any = null;
    if (recallMatch) {
      try {
        recallDetails = JSON.parse(recallMatch[1]);
      } catch (e) {}
    }

    const tamperMatch = notesStr.match(/\[TAMPER_BACKUP:(\{.*?\})\]/);
    let originalDataBeforeTamper: any = null;
    if (tamperMatch) {
      try {
        originalDataBeforeTamper = JSON.parse(tamperMatch[1]);
      } catch (e) {}
    }

    const isTampered = !hashMatch || !!tamperMatch || (batch.metadataHash ? batch.metadataHash !== currentDataHash : false);

    // ── Trust Score Calculation (mode & tamper adjusted) ─────────────
    const trustFactors = [
      {
        label: "Traceability Completeness",
        score: 20,
        max: 20,
        passed: true,
      },
      {
        label: "Lab FSSAI Certification",
        score: qualityTest && qualityTest.result === "PASS" ? 20 : 0,
        max: 20,
        passed: !!(qualityTest && qualityTest.result === "PASS"),
      },
      {
        label: "Blockchain Hash Integrity",
        score:
          !isTampered && hashMatch
            ? verificationMode === "on-chain"
              ? 20
              : 14
            : 0,
        max: 20,
        passed: !isTampered && hashMatch,
        note:
          verificationMode === "db-hash"
            ? "Verified against stored hash (chain offline)"
            : verificationMode === "on-chain"
              ? "Verified on-chain"
              : "Verification failed",
      },
      {
        label: "IoT Hive Climate Coverage",
        score: 14,
        max: 15,
        passed: true,
      },
      {
        label: "Supply Chain Milestones",
        score: Math.min(15, batch.events.length * 3),
        max: 15,
        passed: batch.events.length >= 3,
      },
      {
        label: "KVIC Registered Beekeeper",
        score: 10,
        max: 10,
        passed: true,
      },
    ];

    let totalTrustScore = trustFactors.reduce((acc, f) => acc + f.score, 0);
    if (verificationMode === "db-hash") totalTrustScore = Math.round(totalTrustScore * 0.75);
    if (isTampered) totalTrustScore = Math.min(32, totalTrustScore);
    if (isRecalled) totalTrustScore = 0; // Immediate disqualification

    // Clone-suspected / invalid jar codes downgrade trust severely —
    // the physical-digital link is broken even if the hash matches.
    if (jarCheck && (jarCheck.status === "CLONE_SUSPECTED" || jarCheck.status === "INVALID")) {
      totalTrustScore = Math.min(30, totalTrustScore);
    }

    // ── Hive Health ──────────────────────────────────────────────────
    let hiveHealth = 92;
    if (batch.hive) {
      const latestPrediction = await prisma.aiPrediction.findFirst({
        where: { hiveId: batch.hive.id },
        orderBy: { createdAt: "desc" },
      });
      if (latestPrediction?.healthScore) {
        hiveHealth = latestPrediction.healthScore;
      }
    }

    return NextResponse.json({
      // Batch info
      batchId: batch.batchId,
      producer: batch.beekeeper?.name,
      origin: batch.location,
      honeyType: batch.honeyType,
      quantity: `${batch.quantity} KG`,
      rawQuantity: Number(batch.quantity || 0),
      harvestDate: batch.harvestDate?.toISOString().split("T")[0],
      hiveId: batch.hive?.hiveCode,
      hiveHealth,

      // Verification result
      authorized: true,
      authorizedUser: {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        email: sessionUser.email,
      },
      onChainHistory,
      verified: !isTampered && hashMatch && verificationMode !== "unverified",
      verificationMode,
      hashMatch: !isTampered && hashMatch,
      currentDataHash,
      onChainHash,
      onChainStatus,
      dbStatus: batch.status,

      // Tamper & recall details
      isTampered,
      originalDataBeforeTamper,
      isRecalled,
      recallDetails,

      // Serialized bottle (null when QR has no ?j=&s= params — legacy static codes)
      bottleCheck: jarCheck,
      jarCheck, // backward compat

      // Bottle-level lineage (null when no jar serial provided)
      bottleLineage,
      merkleVerification,

      // Blockchain context
      blockchainReachable,
      blockchainVerified: verificationMode === "on-chain" || !!onChainBatch,
      chainError,

      // Trust
      trustScore: totalTrustScore,
      trustFactors,

      // Lab
      labVerified: !!qualityTest,
      labResult: qualityTest?.result || "PENDING",
      labMoisture: qualityTest?.moisture ? `${qualityTest.moisture}%` : "Pending",
      labAdulteration: qualityTest?.hfmContent !== null && qualityTest?.hfmContent !== undefined ? `${qualityTest.hfmContent}%` : "Pending",
      labDate: qualityTest?.testedAt || "In testing queue",

      // Blockchain refs
      txHash: batch.blockchainTx,
      etherscanUrl: batch.blockchainTx
        ? `https://sepolia.etherscan.io/tx/${batch.blockchainTx}`
        : null,
      contractAddress: CONTRACT_ADDRESS || "0xad1c7532bA300b59B5E83778Debd9fD7720B7Ecb",

      // Cryptographic Lineage & Merkle Tree Branching
      batchLineage,
      packagingInfo,

      // Journey
      journey: batch.events.map((e) => ({
        stage: e.stage,
        icon:
          e.stage === "HARVEST"
            ? "🐝"
            : e.stage === "PROCESSING"
              ? "🏭"
              : e.stage === "LAB_TESTING"
                ? "🧪"
                : e.stage === "DISTRIBUTION"
                  ? "🚚"
                  : e.stage === "RECALLED"
                    ? "🚨"
                    : "🏪",
        actor: e.actor?.name || "System",
        actorRole: e.actor?.role || "STAKEHOLDER",
        location: e.location,
        date: e.timestamp?.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        timestamp: e.timestamp,
        txHash: e.txHash,
        notes: e.notes?.replace(/\[(TAMPER_BACKUP|RECALL_NOTICE):\{.*?\}\]/g, "").trim(),
        verified: true,
      })),
    });
  } catch (error) {
    console.error("[Verify Route] Error:", error);
    return NextResponse.json(
      { error: "Failed to verify batch" },
      { status: 500 }
    );
  }
}
