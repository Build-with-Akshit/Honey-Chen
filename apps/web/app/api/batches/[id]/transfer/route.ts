import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { appendLineageEvent, ensureHarvestNode, computeNodeHash } from "@/lib/lineage";

export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const params = await props.params;
    const data = await req.json();
    // action can be 'INITIATE', 'ACCEPT', 'REJECT'
    const { stage, location, notes, txHash, recipientWallet, action } = data;
    
    const batchId = params.id;

    const batch = await prisma.honeyBatch.findFirst({
      where: {
        OR: [
          { batchId: batchId },
          { id: !isNaN(Number(batchId)) ? Number(batchId) : undefined }
        ]
      }
    });

    if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });

    // Authorization: Beekeepers can only transfer their own batches
    if (user!.role === 'BEEKEEPER' && batch.beekeeperId && batch.beekeeperId !== user!.id) {
      return NextResponse.json({ error: "You are not authorized to transfer this batch." }, { status: 403 });
    }

    // State check: Cannot transfer completed or recalled batches
    if (batch.status === 'COMPLETED' || batch.status === 'RECALLED') {
      return NextResponse.json({ error: `Batch is marked as ${batch.status} and cannot be transferred.` }, { status: 400 });
    }

    // Use real on-chain txHash if supplied by client wallet; never fabricate fake random hashes
    const effectiveTxHash = txHash && typeof txHash === "string" && txHash.startsWith("0x") && txHash.length >= 64 ? txHash : null;

    if (action === 'INITIATE') {
      if (!recipientWallet) {
        return NextResponse.json({ error: "Recipient wallet address is required to initiate transfer." }, { status: 400 });
      }

      // Check if a transfer is already pending for this batch and fetch recipient in parallel
      const [lastEvent, recipient] = await Promise.all([
        prisma.supplyChainEvent.findFirst({
          where: { batchId: batch.id },
          orderBy: { timestamp: "desc" },
          include: { actor: { select: { id: true, name: true, role: true } } }
        }),
        recipientWallet
          ? prisma.user.findFirst({
              where: { walletAddress: { equals: recipientWallet, mode: 'insensitive' } }
            })
          : Promise.resolve(null)
      ]);

      if (lastEvent?.stage === "PENDING_TRANSFER") {
        return NextResponse.json({
          error: `A custody transfer is already pending acceptance by ${lastEvent.actor?.name || 'the designated recipient'}.`
        }, { status: 400 });
      }

      // Validate recipient user
      let recipientId = null;
      let recipientUser = null;
      if (recipientWallet) {
        if (recipient) {
          recipientId = recipient.id;
          recipientUser = recipient;

          // 🏛️ KVIC Supply Chain Protocol Validation
          if (user!.role === 'BEEKEEPER') {
            if (recipient.role !== 'PROCESSOR') {
              return NextResponse.json({
                error: "KVIC Protocol Violation: Raw comb honey from apiaries can ONLY be transferred to a certified KVIC Processing Facility (PROCESSOR)."
              }, { status: 403 });
            }
          } else if (user!.role === 'PROCESSOR') {
            if (recipient.role !== 'DISTRIBUTOR') {
              return NextResponse.json({
                error: "KVIC Protocol Violation: Processed honey batches can only be transferred to an authorized DISTRIBUTOR."
              }, { status: 403 });
            }
          } else if (user!.role === 'DISTRIBUTOR') {
            if (recipient.role !== 'WHOLESALER' && recipient.role !== 'RETAILER') {
              return NextResponse.json({
                error: "KVIC Protocol Violation: Bulk distribution consignments can only be transferred to a WHOLESALER or RETAILER."
              }, { status: 403 });
            }
          } else if (user!.role === 'WHOLESALER') {
            if (recipient.role !== 'RETAILER') {
              return NextResponse.json({
                error: "KVIC Protocol Violation: Wholesaler stock can only be transferred to certified RETAILER outlets."
              }, { status: 403 });
            }
          }
        } else {
          return NextResponse.json({ error: `No registered user found with wallet ${recipientWallet}` }, { status: 404 });
        }
      }

      // Ensure stage conforms to KVIC protocol
      const targetStage = (user!.role === 'BEEKEEPER') ? 'PROCESSING' : (stage || "PENDING_TRANSFER");

      // We log the PENDING_TRANSFER event so it appears in the recipient's dashboard
      await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage: "PENDING_TRANSFER",
          location: location || "Pending Accept",
          notes: notes || `Transfer initiated to ${targetStage}`,
          txHash: effectiveTxHash,
          actorId: recipientId, // Associate with recipient so they see it
        }
      });

      // Auto-create lineage node for transfer initiation
      try {
        await ensureHarvestNode(batch.id, batch.batchId, batch.metadataHash || computeNodeHash({ batchId: batch.batchId }));
        await appendLineageEvent(batch.id, "TRANSFER_INITIATED", {
          batchId: batch.batchId,
          event: "TRANSFER_INITIATED",
          recipient: recipientWallet,
          txHash: effectiveTxHash || undefined,
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: "Transfer initiated",
        batchId: batch.batchId,
        txHash: effectiveTxHash,
        targetStage,
        facilityName: recipientUser?.name || "Processing Facility",
      });

    } else if (action === 'REQUEST_TEST') {
      // Find recipient Lab
      let recipientId = null;
      if (recipientWallet) {
        const recipient = await prisma.user.findFirst({
          where: { walletAddress: { equals: recipientWallet, mode: 'insensitive' } }
        });
        if (recipient) recipientId = recipient.id;
        else return NextResponse.json({ error: `No registered user found with wallet ${recipientWallet}` }, { status: 404 });
      }

      await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage: "TEST_REQUESTED",
          location: location || "Lab Assignment",
          notes: notes || `Lab test requested from ${stage}`,
          txHash: null, // Sample dispatch is an off-chain operational step
          actorId: recipientId, // Associate with lab so they see it in pending tests
        }
      });

      // Auto-create lineage node for lab test request
      try {
        await ensureHarvestNode(batch.id, batch.batchId, batch.metadataHash || computeNodeHash({ batchId: batch.batchId }));
        await appendLineageEvent(batch.id, "LAB_SAMPLE", {
          batchId: batch.batchId,
          event: "LAB_SAMPLE",
          labWallet: recipientWallet,
        });
      } catch (e) {}

      return NextResponse.json({ success: true, message: "Lab test requested" });

    } else if (action === 'ACCEPT') {
      // Complete the transfer
      await prisma.honeyBatch.update({
        where: { id: batch.id },
        data: { 
          status: stage,
          ...(effectiveTxHash ? { blockchainTx: effectiveTxHash } : {})
        }
      });

      const newEvent = await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage,
          location: location || "Accepted Transfer",
          notes: notes || `Transfer accepted by ${user!.name}`,
          txHash: effectiveTxHash,
          actorId: user!.id,
        }
      });

      // Auto-create lineage node for transfer acceptance
      try {
        await appendLineageEvent(batch.id, "TRANSFER_ACCEPTED", {
          batchId: batch.batchId,
          event: "TRANSFER_ACCEPTED",
          acceptedBy: user!.name,
          stage,
          txHash: effectiveTxHash || undefined,
        });
      } catch (e) {}

      return NextResponse.json({ success: true, event: newEvent });

    } else if (action === 'REJECT') {
      // Just log the rejection
      await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage: "TRANSFER_REJECTED",
          location: location || "Rejected",
          notes: notes || `Transfer rejected by ${user!.name}`,
          txHash: effectiveTxHash,
          actorId: user!.id,
        }
      });
      return NextResponse.json({ success: true, message: "Transfer rejected" });

    } else if (action === 'PROCESS' || action === 'FILTER') {
      // Record factory processing (cold micro-filtration & settling) - physical facility process (off-chain)
      const newEvent = await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage: "FILTERED",
          location: location || "KVIC Processing Facility — Cold Micro-Filtration & Settling Unit",
          notes: notes || `Cold micro-filtration (<45°C) & gravity settling completed by ${user!.name}. Moisture profile verified under KVIC standards.`,
          txHash: null, // Purely off-chain physical factory process
          actorId: user!.id,
        }
      });

      try {
        await ensureHarvestNode(batch.id, batch.batchId, batch.metadataHash || computeNodeHash({ batchId: batch.batchId }));
        await appendLineageEvent(batch.id, "FILTERED", {
          batchId: batch.batchId,
          event: "COLD_FILTRATION_AND_SETTLING",
          processedBy: user!.name,
          standard: "KVIC Honey Mission Protocol",
          tempLimit: "<45°C",
        });
      } catch (e) {}

      return NextResponse.json({ success: true, event: newEvent });

    } else {
      // Fallback for old transfer mechanism
      let recipientId = user!.id;
      if (recipientWallet) {
        const recipient = await prisma.user.findFirst({
          where: { walletAddress: { equals: recipientWallet, mode: 'insensitive' } }
        });
        if (recipient) recipientId = recipient.id;
      }
      
      await prisma.honeyBatch.update({
        where: { id: batch.id },
        data: {
          status: stage,
          ...(effectiveTxHash ? { blockchainTx: effectiveTxHash } : {})
        }
      });

      const newEvent = await prisma.supplyChainEvent.create({
        data: {
          batchId: batch.id,
          stage,
          location: location || "India",
          notes: notes || `Transferred to ${stage}`,
          txHash: effectiveTxHash,
          actorId: recipientId,
        }
      });

      return NextResponse.json({ success: true, event: newEvent });
    }
  } catch (error: any) {
    console.error(error);
    return NextResponse.json({ error: error.message || "Failed to process transfer" }, { status: 500 });
  }
}
