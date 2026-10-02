import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getOnChainBatch,
  getOnChainHistory,
  getOnChainFullBatch,
  verifyBatchHash,
  computeMetadataHash,
  getOnChainPackagingInfo,
  verifyBottleUnitOnChain,
  getBottleScanInfoOnChain,
} from "@/lib/blockchain";
import { CONTRACT_ADDRESS } from "@/lib/contracts";
import { getBottleLineage, getBatchLineageTree } from "@/lib/lineage";
import { verifyBottleMerkleProof } from "@/lib/merkle";
import { createTraceToken } from "@/lib/trace-token";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  props: { params: Promise<{ batchId: string }> }
) {
  try {
    const { batchId } = await props.params;
    const decodedBatchId = decodeURIComponent(batchId || "").trim();

    if (!decodedBatchId || decodedBatchId.length > 100 || /[\x00-\x1f\x7f]/.test(decodedBatchId)) {
      return NextResponse.json({ error: "Invalid batch ID format" }, { status: 400 });
    }

    // 1. Session Authentication Check
    const sessionUser = await getSession();
    if (!sessionUser || !sessionUser.id) {
      return NextResponse.json(
        {
          error: "Authentication required to view stakeholder audit ledger.",
          code: "UNAUTHENTICATED",
          batchId: decodedBatchId,
        },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const bottleSerial = url.searchParams.get("j");

    // 2 & 3. Fetch database record AND on-chain smart contract data in PARALLEL!
    const [dbBatch, onChainData] = await Promise.all([
      prisma.honeyBatch.findFirst({
        where: { batchId: decodedBatchId },
        include: {
          beekeeper: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              walletAddress: true,
              isVerified: true,
              phone: true,
            },
          },
          hive: {
            include: {
              cluster: true,
              sensorReadings: {
                orderBy: { timestamp: "desc" },
                take: 1,
              },
            },
          },
          hives: {
            include: {
              hive: {
                include: { cluster: true },
              },
            },
          },
          events: {
            include: {
              actor: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true,
                  walletAddress: true,
                  isVerified: true,
                },
              },
            },
            orderBy: { timestamp: "asc" },
          },
          qualityTests: {
            include: {
              lab: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  role: true,
                  walletAddress: true,
                  isVerified: true,
                },
              },
            },
            orderBy: { testedAt: "desc" },
          },
          bottleUnits: {
            orderBy: { serial: "asc" },
            include: {
              currentOwner: {
                select: { id: true, name: true, role: true, email: true, walletAddress: true },
              },
              custodyEvents: {
                orderBy: { timestamp: "desc" },
                take: 1,
                include: {
                  toUser: { select: { id: true, name: true, role: true } },
                  fromUser: { select: { id: true, name: true, role: true } },
                },
              },
            },
          },
          qrScans: {
            orderBy: { scannedAt: "desc" },
            take: 10,
          },
        },
      }),
      getOnChainFullBatch(decodedBatchId).catch((e) => {
        console.warn("[Verify API] Could not fetch on-chain batch directly:", e);
        return { batch: null, history: [], packaging: null };
      }),
    ]);

    const onChainBatch = onChainData.batch;
    const onChainHistory = onChainData.history;
    const rawPkg = onChainData.packaging;
    const onChainVerified = Boolean(onChainBatch);

    if (!dbBatch && !onChainBatch) {
      return NextResponse.json(
        { error: `Batch "${decodedBatchId}" not found in HoneyChain registry or blockchain` },
        { status: 404 }
      );
    }

    // 4. Object-Level Access Control (RBAC & Batch Involvement Verification)
    const userId = Number(sessionUser.id);
    const userRole = (sessionUser.role || "").toUpperCase();
    const userWallet = (sessionUser.walletAddress || "").toLowerCase();

    const isRegulatoryAuditor = ["ADMIN", "REGULATOR", "GOVERNMENT", "INSPECTOR"].includes(userRole);
    const isBeekeeperCreator = dbBatch?.beekeeperId === userId;
    const isEventParticipant = Boolean(
      dbBatch?.events?.some((e) => e.actorId === userId)
    );
    const isLabChemist = Boolean(
      dbBatch?.qualityTests?.some((q) => q.labId === userId)
    );
    const isWalletMatched = Boolean(
      userWallet &&
        (dbBatch?.beekeeper?.walletAddress?.toLowerCase() === userWallet ||
          dbBatch?.events?.some((e) => e.actor?.walletAddress?.toLowerCase() === userWallet) ||
          dbBatch?.qualityTests?.some((q) => q.lab?.walletAddress?.toLowerCase() === userWallet) ||
          onChainHistory.some((h) => (h.actor || "").toLowerCase() === userWallet))
    );

    const isAuthorized =
      isRegulatoryAuditor ||
      isBeekeeperCreator ||
      isEventParticipant ||
      isLabChemist ||
      isWalletMatched;

    if (!isAuthorized) {
      return NextResponse.json(
        {
          error: "Access Forbidden: Your account is not recorded as a participant in this batch's custody chain.",
          code: "FORBIDDEN",
          batchId: decodedBatchId,
          currentUser: {
            name: sessionUser.name,
            role: sessionUser.role,
            email: sessionUser.email,
          },
          policyNote:
            "In compliance with KVIC audit regulations and proprietary trade custody standards, raw blockchain ledger and internal custody logs are restricted to verified handlers and government auditors.",
        },
        { status: 403 }
      );
    }

    // 5. Cryptographic Metadata Verification (In-Memory Keccak256 comparison)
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
    let onChainContractHash = "";
    if (onChainBatch) {
      onChainContractHash = onChainBatch.metadataHash || "";
      if (currentDataHash && onChainContractHash) {
        hashMatch = onChainContractHash.toLowerCase() === currentDataHash.toLowerCase();
      }
    } else if (dbBatch?.metadataHash) {
      hashMatch = dbBatch.metadataHash.toLowerCase() === currentDataHash.toLowerCase();
    }

    // 6. Packaging & Merkle Tree Verification (Already fetched concurrently)
    let packagingInfo: any = null;
    if (rawPkg?.isPackaged) {
      packagingInfo = {
        totalUnits: rawPkg.totalUnits,
        unitWeightGrams: rawPkg.unitWeightGrams,
        merkleRoot: rawPkg.merkleRoot,
        packagingTimestamp: rawPkg.packagingTimestamp,
        isPackaged: rawPkg.isPackaged,
      };
    }

    // Optional Bottle Unit lookup (?j=serial)
    let bottleAudit: any = null;

    if (bottleSerial && dbBatch) {
      const cleanSerial = bottleSerial.trim().padStart(4, "0");
      const bottleUnit = await prisma.bottleUnit.findUnique({
        where: { batchId_serial: { batchId: dbBatch.id, serial: cleanSerial } },
      });

      if (bottleUnit) {
        let onChainMerkleVerified = false;
        let offChainMerkleVerified = false;

        if (packagingInfo?.merkleRoot && bottleUnit.leafHash && bottleUnit.merkleProof) {
          offChainMerkleVerified = verifyBottleMerkleProof(
            packagingInfo.merkleRoot,
            bottleUnit.leafHash,
            bottleUnit.merkleProof as string[]
          );
          try {
            onChainMerkleVerified = await verifyBottleUnitOnChain(
              decodedBatchId,
              cleanSerial,
              packagingInfo.unitWeightGrams || 500,
              bottleUnit.merkleProof as string[]
            );
          } catch {}
        }

        let onChainBottleScan: any = null;
        try {
          onChainBottleScan = await getBottleScanInfoOnChain(decodedBatchId, cleanSerial);
        } catch {}

        bottleAudit = {
          serial: bottleUnit.serial,
          status: bottleUnit.status,
          scannedCount: bottleUnit.scannedCount,
          lastScannedAt: bottleUnit.lastScannedAt,
          leafHash: bottleUnit.leafHash,
          merkleProof: bottleUnit.merkleProof,
          merkleRoot: packagingInfo?.merkleRoot || null,
          offChainMerkleVerified,
          onChainMerkleVerified,
          onChainBottleScan,
        };
      }
    }

    // 7. Full Uncollapsed Lifecycle Sequence
    // Preserves every single event: createBatch, initiateTransfer, acceptTransfer, processing,
    // qualityTest, packaging, distribution, retailSale.
    const uncollapsedLifecycle: any[] = [];

    // Milestone 1: Batch Creation (Harvest)
    const harvestEvent = (dbBatch?.events || []).find(
      (e) => e.stage === "HARVEST" || e.stage === "CREATED" || e.stage === "HARVESTED"
    );

    // Prefer the real transaction hash and timestamp from the root harvest event
    const harvestTxHash = harvestEvent?.txHash || dbBatch?.blockchainTx || null;
    const harvestTimestamp = harvestEvent?.timestamp || dbBatch?.createdAt || dbBatch?.harvestDate;

    // Combine beekeeper's actual harvest extraction notes with technical ledger proof details
    const userNotes = (harvestEvent?.notes || dbBatch?.notes || "").trim();
    const batchQty = dbBatch?.quantity || (onChainBatch as any)?.quantity || 0;
    const ledgerDetail = `Initial quantity ${batchQty} kg • Keccak-256 metadata hash anchored to Sepolia ledger.`;
    const finalHarvestNotes = userNotes ? `${userNotes} • ${ledgerDetail}` : `Batch created with initial quantity ${batchQty} kg. Keccak-256 metadata hash anchored to Sepolia ledger.`;

    uncollapsedLifecycle.push({
      step: 1,
      type: "BATCH_CREATED",
      functionName: "createBatch()",
      title: "Batch Created & Harvest Anchored",
      stage: "HARVESTED",
      actorName: harvestEvent?.actor?.name || dbBatch?.beekeeper?.name || "Registered Beekeeper",
      actorRole: harvestEvent?.actor?.role || "BEEKEEPER",
      actorWallet: harvestEvent?.actor?.walletAddress || dbBatch?.beekeeper?.walletAddress || (onChainBatch as any)?.beekeeper || null,
      timestamp: harvestTimestamp,
      txHash: harvestTxHash,
      metadataHash: dbBatch?.metadataHash || currentDataHash,
      location: harvestEvent?.location || dbBatch?.location || dbBatch?.hive?.location || "Apiary Location",
      notes: finalHarvestNotes,
      status: "COMPLETED",
    });

    // Milestone 2..N: Map all explicit downstream supply chain events without collapsing!
    const nonHarvestDbEvents = (dbBatch?.events || []).filter((event) => {
      // Exclude root harvest event
      if (harvestEvent && event.id === harvestEvent.id) return false;
      const stageUpper = (event.stage || "").toUpperCase();
      if (stageUpper === "HARVEST" || stageUpper === "CREATED" || stageUpper === "HARVESTED") return false;
      // Only exclude if it has the exact same transaction hash as the harvest event itself
      if (harvestEvent?.txHash && event.txHash && event.txHash.toLowerCase() === harvestEvent.txHash.toLowerCase()) {
        return false;
      }
      return true;
    });

    if (nonHarvestDbEvents.length > 0) {
      nonHarvestDbEvents.forEach((event) => {
        let functionName = "logSupplyChainMilestone()";
        let displayType = event.stage;
        let milestoneTitle = event.stage.replace(/_/g, " ");

        const stageUpper = (event.stage || "").toUpperCase();
        const notesLower = (event.notes || "").toLowerCase();
        const locationLower = (event.location || "").toLowerCase();

        // 1. Custody Transfer Initiation
        if (stageUpper === "PENDING_TRANSFER" || notesLower.includes("transfer initiated")) {
          functionName = "initiateTransfer()";
          displayType = "TRANSFER_INITIATED";
          milestoneTitle = "Custody Transfer Initiated";
        // 2. Custody Transfer Rejection
        } else if (stageUpper === "REJECTED" || stageUpper === "TRANSFER_REJECTED" || notesLower.includes("rejected")) {
          functionName = "rejectTransfer()";
          displayType = "TRANSFER_REJECTED";
          milestoneTitle = "Transfer Rejected";
        // 3. Collection Center Custody Acceptance
        } else if (stageUpper === "COLLECTION" || stageUpper === "COLLECTED") {
          functionName = "acceptTransfer()";
          displayType = "COLLECTION_ACCEPTED";
          milestoneTitle = "Collection Center Custody Accepted";
        // 4. Packaging & Bottling (Merkle Tree Root Anchor) — High priority before generic facility processing
        } else if (
          stageUpper === "PACKED" ||
          stageUpper === "PACKAGING" ||
          notesLower.includes("package") ||
          notesLower.includes("bottl") ||
          notesLower.includes("merkle") ||
          locationLower.includes("bottling") ||
          locationLower.includes("packaging")
        ) {
          functionName = "recordPackaging()";
          displayType = "PACKAGING_RECORDED";
          milestoneTitle = "Unit Bottling & Merkle Tree Anchored";
        // 5. Quality Testing Sample Dispatch
        } else if (stageUpper === "TEST_REQUESTED" || notesLower.includes("sample sent") || notesLower.includes("sample dispatched")) {
          functionName = "Sample Custody Dispatch";
          displayType = "TEST_REQUESTED";
          milestoneTitle = "Quality Testing Sample Dispatched";
        // 6. Quality Testing Analysis Passed/Verified
        } else if (stageUpper === "QUALITY_TESTED" || stageUpper === "LAB_TESTING" || stageUpper === "TESTED" || notesLower.includes("lab quality test")) {
          functionName = "submitQualityTest()";
          displayType = "QUALITY_TEST_SUBMITTED";
          milestoneTitle = "Laboratory Quality Analysis Verified";
        // 7. Cold Micro-Filtration & Settling SOP
        } else if (stageUpper === "FILTERED" || notesLower.includes("filtration") || notesLower.includes("settling")) {
          functionName = "Facility SOP (Off-Chain)";
          displayType = "PROCESSING_FILTERED";
          milestoneTitle = "Cold Micro-Filtration & Settling Verified";
        // 8. Processing Facility Custody Acceptance
        } else if (
          stageUpper === "PROCESSING" ||
          locationLower.includes("accepted transfer") ||
          notesLower.includes("accepted") ||
          notesLower.includes("transferred")
        ) {
          functionName = "acceptTransfer()";
          displayType = "TRANSFER_ACCEPTED";
          milestoneTitle = "Processing Facility Custody Accepted";
        // 9. Distribution Logistics
        } else if (stageUpper === "DISTRIBUTED" || stageUpper === "DISTRIBUTION") {
          functionName = "acceptTransfer()";
          displayType = "DISTRIBUTION";
          milestoneTitle = "Distribution Logistics Custody";
        // 10. Retail Sale & Settlement
        } else if (stageUpper === "RETAIL" || stageUpper === "SOLD" || stageUpper === "COMPLETED") {
          functionName = "completeRetailSale()";
          displayType = "RETAIL_SALE";
          milestoneTitle = "Retail Consumer Settlement";
        }

        const isOffChainEvent = stageUpper === "FILTERED" || stageUpper === "TEST_REQUESTED";
        const isQualityEvent = stageUpper === "QUALITY_TESTED" || stageUpper === "LAB_TESTING" || stageUpper === "TESTED";
        const matchingQualityTest = isQualityEvent ? (dbBatch?.qualityTests?.[0] || null) : null;

        uncollapsedLifecycle.push({
          step: uncollapsedLifecycle.length + 1,
          type: displayType,
          functionName,
          title: milestoneTitle,
          stage: event.stage,
          actorName: event.actor?.name || "Authorized Node",
          actorRole: event.actor?.role || "STAKEHOLDER",
          actorWallet: event.actor?.walletAddress || null,
          timestamp: event.timestamp,
          txHash: isOffChainEvent ? null : (event.txHash || null),
          isOffChain: isOffChainEvent,
          location: event.location || "Facility Node",
          notes: event.notes || "",
          reportUrl: matchingQualityTest?.reportUrl || null,
          reportHash: matchingQualityTest?.reportHash || null,
          status: "COMPLETED",
        });
      });
    } else if (onChainHistory && onChainHistory.length > 1) {
      // Fallback: If DB events are absent (e.g. after DB reset), render on-chain smart contract history
      onChainHistory.slice(1).forEach((onEvt: any) => {
        const stageNum = Number(onEvt.stage);
        let functionName = "acceptTransfer()";
        let displayType = "ON_CHAIN_EVENT";
        let milestoneTitle = "Supply Chain Milestone";

        switch (stageNum) {
          case 1:
            functionName = "acceptTransfer()";
            displayType = "COLLECTION_ACCEPTED";
            milestoneTitle = "Collection Center Custody Settled";
            break;
          case 2:
            functionName = "acceptTransfer()";
            displayType = "PROCESSING_ACCEPTED";
            milestoneTitle = "Processing Facility Custody Settled";
            break;
          case 3:
            functionName = "submitQualityTest()";
            displayType = "QUALITY_TEST_SUBMITTED";
            milestoneTitle = "On-Chain Quality Verification";
            break;
          case 4:
            functionName = "recordPackaging()";
            displayType = "PACKAGING_RECORDED";
            milestoneTitle = "Packaging & Merkle Root Settled";
            break;
          case 5:
            functionName = "acceptTransfer()";
            displayType = "DISTRIBUTION_SETTLED";
            milestoneTitle = "Distribution Logistics Settled";
            break;
          case 6:
            functionName = "completeRetailSale()";
            displayType = "RETAIL_SALE";
            milestoneTitle = "Retail Sale Settled";
            break;
        }

        uncollapsedLifecycle.push({
          step: uncollapsedLifecycle.length + 1,
          type: displayType,
          functionName,
          title: milestoneTitle,
          stage: displayType,
          actorName: "Smart Contract Verified Node",
          actorRole: "ON_CHAIN_SIGNER",
          actorWallet: onEvt.actor || null,
          timestamp: onEvt.timestamp ? new Date(onEvt.timestamp * 1000).toISOString() : new Date().toISOString(),
          txHash: null,
          location: "Sepolia Blockchain Ledger",
          notes: `Cryptographic state settled on-chain at block timestamp ${onEvt.timestamp || ""}.`,
          status: "COMPLETED",
        });
      });
    }

    // 8. Quality Tests Detailed Records
    const qualityTestsAudit = (dbBatch?.qualityTests || []).map((t) => ({
      id: t.id,
      labName: t.lab?.name || "NABL Certified Testing Facility",
      labWallet: t.lab?.walletAddress || null,
      moisture: t.moisture !== null ? Number(t.moisture) : null,
      sucrose: t.sucrose !== null ? Number(t.sucrose) : null,
      fructose: t.fructose !== null ? Number(t.fructose) : null,
      glucose: t.glucose !== null ? Number(t.glucose) : null,
      hmf: t.hfmContent !== null ? Number(t.hfmContent) : null,
      result: (t.result || "PENDING").toUpperCase(),
      reportHash: t.reportHash || null,
      reportUrl: t.reportUrl || null,
      testedAt: t.testedAt,
    }));

    // 9. Build Audit Response Payload
    const responsePayload = {
      authorized: true,
      currentUser: {
        id: sessionUser.id,
        name: sessionUser.name,
        role: sessionUser.role,
        email: sessionUser.email,
        walletAddress: sessionUser.walletAddress,
        isAuditor: isRegulatoryAuditor,
      },
      batch: {
        id: dbBatch?.id,
        batchId: decodedBatchId,
        honeyType: dbBatch?.honeyType || (onChainBatch as any)?.honeyType || "Flora Honey",
        quantityKg: dbBatch?.quantity ? Number(dbBatch.quantity) : null,
        harvestDate: dbBatch?.harvestDate,
        createdAt: dbBatch?.createdAt,
        status: dbBatch?.status,
        beekeeper: dbBatch?.beekeeper,
        hive: dbBatch?.hive,
        location: dbBatch?.location,
      },
      cryptography: {
        contractAddress: CONTRACT_ADDRESS,
        network: "Sepolia Ethereum Testnet (ChainID 11155111)",
        onChainVerified,
        hashMatch,
        computedKeccak256: currentDataHash,
        onChainMetadataHash: onChainContractHash || dbBatch?.metadataHash || null,
        creationTx: dbBatch?.blockchainTx || null,
        packagingInfo,
        merkleRoot: packagingInfo?.merkleRoot || null,
      },
      bottleAudit,
      packagedBottles: (dbBatch?.bottleUnits || []).map((b) => ({
        id: b.id,
        serial: b.serial,
        status: b.status,
        scannedCount: b.scannedCount,
        traceToken: b.traceToken || createTraceToken(decodedBatchId, b.serial),
        currentOwner: b.currentOwner || null,
        latestEvent: b.custodyEvents?.[0] || null,
      })),
      uncollapsedLifecycle,
      onChainHistory,
      qualityTests: qualityTestsAudit,
      scansCount: dbBatch?.qrScans?.length || 0,
      recentScans: dbBatch?.qrScans?.slice(0, 10),
    };

    return NextResponse.json(responsePayload);
  } catch (error: any) {
    console.error("[Verify API] Unexpected Error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred while verifying batch audit trail" },
      { status: 500 }
    );
  }
}
