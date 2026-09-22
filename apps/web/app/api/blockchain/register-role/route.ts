import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAdminContract } from "@/lib/blockchain";
import { keccak256, toUtf8Bytes, getAddress } from "ethers";

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.id },
    });

    if (!user || !user.walletAddress) {
      return NextResponse.json(
        { error: "No wallet address bound to this user account." },
        { status: 400 }
      );
    }

    const mapRole = (role: string) => {
      switch (role) {
        case "BEEKEEPER": return "BEEKEEPER_ROLE";
        case "PROCESSOR": return "PROCESSOR_ROLE";
        case "LAB": return "LAB_ROLE";
        case "DISTRIBUTOR":
        case "WHOLESALER": return "DISTRIBUTOR_ROLE";
        case "RETAILER": return "RETAILER_ROLE";
        default: return null;
      }
    };

    const onChainRole = mapRole(user.role);
    if (!onChainRole) {
      return NextResponse.json(
        { message: "Role does not require smart contract permissions." },
        { status: 200 }
      );
    }

    const checksumAddress = getAddress(user.walletAddress);
    const roleHash = keccak256(toUtf8Bytes(onChainRole));
    const contract = getAdminContract();

    const alreadyHasRole = await contract.hasRole(roleHash, checksumAddress);
    if (alreadyHasRole) {
      return NextResponse.json({
        message: `${checksumAddress} already possesses ${onChainRole} on-chain.`,
        hasRole: true,
      });
    }

    const tx = await contract.registerParticipant(checksumAddress, roleHash, user.name);
    await tx.wait(1);

    return NextResponse.json({
      message: `Successfully granted ${onChainRole} to ${checksumAddress}`,
      hasRole: true,
      txHash: tx.hash,
    });
  } catch (error: any) {
    console.error("[Register-Role API Error]:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to register role on-chain." },
      { status: 500 }
    );
  }
}
