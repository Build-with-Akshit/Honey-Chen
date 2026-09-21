import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { isBlockchainReachable, getContract } from "@/lib/blockchain";
import { CONTRACT_ADDRESS, NETWORK_CONFIG } from "@/lib/contracts";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const reachable = await isBlockchainReachable();

    // Query on-chain batch count if connected
    let onChainBatchCount = 0;
    let smartContractConnected = false;

    if (reachable) {
      try {
        const contract = getContract();
        const total = await contract.totalBatches();
        onChainBatchCount = Number(total);
        smartContractConnected = true;
      } catch (e) {
        console.warn("[Admin Blockchain API] Contract totalBatches call failed:", e);
      }
    }

    // Query real mined transactions from DB
    const batchesWithTx = await prisma.honeyBatch.findMany({
      where: { blockchainTx: { not: null } },
      select: {
        id: true,
        batchId: true,
        honeyType: true,
        quantity: true,
        blockchainTx: true,
        metadataHash: true,
        createdAt: true,
        beekeeper: { select: { name: true, walletAddress: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    const eventsWithTx = await prisma.supplyChainEvent.findMany({
      where: { txHash: { not: null } },
      select: {
        id: true,
        stage: true,
        txHash: true,
        timestamp: true,
        batch: { select: { batchId: true } },
        actor: { select: { name: true, role: true } },
      },
      orderBy: { timestamp: "desc" },
      take: 20,
    });

    return NextResponse.json({
      network: {
        name: NETWORK_CONFIG.networkName,
        chainId: NETWORK_CONFIG.chainId,
        rpcUrl: NETWORK_CONFIG.rpcUrl,
        currencySymbol: NETWORK_CONFIG.currencySymbol,
        contractAddress: CONTRACT_ADDRESS,
        reachable,
        smartContractConnected,
        onChainBatchCount,
      },
      transactions: [
        ...batchesWithTx.map((b) => ({
          type: "BATCH_CREATION",
          batchId: b.batchId,
          honeyType: b.honeyType,
          quantity: `${b.quantity} KG`,
          actor: b.beekeeper?.name || "Beekeeper",
          txHash: b.blockchainTx!,
          etherscanUrl: `https://sepolia.etherscan.io/tx/${b.blockchainTx}`,
          timestamp: b.createdAt,
        })),
        ...eventsWithTx.map((e) => ({
          type: e.stage,
          batchId: e.batch?.batchId || "UNKNOWN",
          honeyType: "Supply Chain Event",
          quantity: "-",
          actor: `${e.actor?.name || "Actor"} (${e.actor?.role || "STAKEHOLDER"})`,
          txHash: e.txHash!,
          etherscanUrl: `https://sepolia.etherscan.io/tx/${e.txHash}`,
          timestamp: e.timestamp,
        })),
      ].sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()),
    });
  } catch (error) {
    console.error("[Admin Blockchain API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch blockchain audit ledger" },
      { status: 500 }
    );
  }
}
