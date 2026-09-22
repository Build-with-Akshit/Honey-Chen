import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncParticipantRoleOnChain } from "@/lib/blockchain";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const targetUserId = (session.role === "ADMIN" && body.userId) ? Number(body.userId) : session.id;

    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!user || !user.walletAddress) {
      return NextResponse.json(
        { error: "No wallet address bound to this user account." },
        { status: 400 }
      );
    }

    const result = await syncParticipantRoleOnChain({
      walletAddress: user.walletAddress,
      role: user.role,
      name: user.name,
      waitForConfirmation: true,
    });

    if (!result.synced) {
      return NextResponse.json(
        { error: result.error || result.reason || "Failed to sync role on-chain." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      message: result.alreadyHadRole
        ? `${result.walletAddress} already possesses ${result.roleName} on-chain.`
        : `Successfully granted ${result.roleName} to ${result.walletAddress}`,
      hasRole: true,
      txHash: result.txHash,
      alreadyHadRole: result.alreadyHadRole,
    });
  } catch (error: any) {
    console.error("[Register-Role API Error]:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to register role on-chain." },
      { status: 500 }
    );
  }
}
