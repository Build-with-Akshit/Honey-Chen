import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { syncParticipantRoleOnChain } from "@/lib/blockchain";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const batchId = searchParams.get("batchId");

    if (!batchId) {
      return NextResponse.json(
        { error: "batchId parameter is required" },
        { status: 400 }
      );
    }

    // 1. Parallel execution: Fetch batch details and processors concurrently
    const [batch, processors] = await Promise.all([
      prisma.honeyBatch.findFirst({
        where: {
          OR: [
            { batchId: batchId },
            { id: !isNaN(Number(batchId)) ? Number(batchId) : undefined },
          ],
        },
        select: {
          id: true,
          batchId: true,
          beekeeperId: true,
          status: true,
          honeyType: true,
          quantity: true,
          location: true,
          blockchainTx: true,
          metadataHash: true,
          harvestDate: true,
          createdAt: true,
          hive: {
            select: {
              hiveCode: true,
              location: true,
              cluster: {
                select: {
                  name: true,
                },
              },
            },
          },
          events: {
            orderBy: { timestamp: "desc" },
            take: 1,
            select: {
              stage: true,
              actor: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      }),
      prisma.user.findMany({
        where: {
          role: "PROCESSOR",
        },
        select: {
          id: true,
          name: true,
          role: true,
          email: true,
          phone: true,
          walletAddress: true,
          isVerified: true,
          createdAt: true,
        },
        orderBy: [{ isVerified: "desc" }, { name: "asc" }],
      }),
    ]);

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    // 2. Authorization check: Only owner beekeeper or admin can initiate transfer
    if (user!.role === "BEEKEEPER" && batch.beekeeperId !== user!.id) {
      return NextResponse.json(
        { error: "You are not authorized to transfer this batch." },
        { status: 403 }
      );
    }

    // 3. State & Transferability Validation
    const lastEvent = batch.events[0];
    const isPendingTransfer = lastEvent?.stage === "PENDING_TRANSFER";
    const currentStatus = batch.status || "HARVESTED";

    let isTransferable = true;
    let blockReason: string | null = null;

    if (isPendingTransfer) {
      isTransferable = false;
      const pendingRecipient = lastEvent?.actor?.name || "an authorized facility";
      blockReason = `A custody transfer is currently pending acceptance by ${pendingRecipient}.`;
    } else if (currentStatus === "COMPLETED" || currentStatus === "RECALLED") {
      isTransferable = false;
      blockReason = `This batch has been marked as ${currentStatus} and cannot be transferred.`;
    } else if (currentStatus !== "HARVESTED" && currentStatus !== "CREATED") {
      isTransferable = false;
      blockReason = `Batch has already progressed to ${currentStatus} stage.`;
    }

    // Map each processor into a rich facility object
    const eligibleFacilities = processors.map((p) => {
      const isFacilityVerified = Boolean(p.isVerified);
      const hasWallet = Boolean(p.walletAddress);
      return {
        id: p.id,
        name: p.name,
        role: p.role,
        email: p.email,
        phone: p.phone,
        facilityType: "KVIC Common Facility Centre (CFC)",
        organization: "KVIC Honey Mission",
        location: batch.location || batch.hive?.location || "Certified Regional Facility",
        walletAddress: p.walletAddress,
        hasWallet,
        isVerified: isFacilityVerified,
        certificationStatus: isFacilityVerified
          ? "Certified KVIC CFC"
          : "Authorized Processing Unit",
        operationalStatus: hasWallet ? "ACTIVE" : "WALLET_UNLINKED",
        supportedStages: ["Processing", "Cold Filtration", "Settling"],
        canReceive: isTransferable && hasWallet,
      };
    });

    if (eligibleFacilities.length === 0 && isTransferable) {
      isTransferable = false;
      blockReason = "No registered KVIC processing facility was found in the network.";
    }

    // 5. Dynamic workflow rules (direct transfer from Harvested to Processing)
    const honeyFlora = batch.honeyType || "Raw Comb Honey";
    const isHarvested = currentStatus === "HARVESTED" || currentStatus === "CREATED";
    const workflow = {
      currentStage: currentStatus,
      currentStageLabel: isHarvested ? "Harvested" : currentStatus,
      nextStage: "PROCESSING",
      nextStageLabel: "Processing",
      blockchainStageInt: 2, // 2 = SupplyChainStage.Processing in HoneyChain.sol
      allowedRole: "PROCESSOR",
      targetFacilityType: "KVIC Common Facility Centre (CFC)",
      requirementText: `Mandatory KVIC processing protocol: Cold settling, fine filtration, and moisture reduction are required for ${honeyFlora} prior to laboratory testing.`,
      isMandatory: true,
      isTransferable,
      blockReason,
    };

    return NextResponse.json({
      batch: {
        id: batch.id,
        batchId: batch.batchId,
        honeyType: batch.honeyType || "Mixed Flora",
        quantityKg: batch.quantity ? Number(batch.quantity) : 0,
        status: currentStatus,
        sourceHive: batch.hive?.hiveCode || "Apiary Hive",
        clusterName: batch.hive?.cluster?.name || "KVIC Regional Cluster",
        location: batch.location || batch.hive?.location || "Apiary",
        blockchainTx: batch.blockchainTx,
        metadataHash: batch.metadataHash,
        harvestDate: batch.harvestDate || batch.createdAt,
      },
      sender: {
        id: user!.id,
        name: user!.name,
        walletAddress: user!.walletAddress,
        role: user!.role,
      },
      workflow,
      facilities: eligibleFacilities,
    });
  } catch (error: any) {
    console.error("[EligibleFacilities API Error]:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load eligible facilities" },
      { status: 500 }
    );
  }
}
