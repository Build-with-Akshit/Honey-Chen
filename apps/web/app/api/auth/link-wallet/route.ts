import { getSession, encrypt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { syncParticipantRoleOnChain } from "@/lib/blockchain";
import { getAddress } from "ethers";

export async function POST(request: Request) {
  try {
    const user = await getSession();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { walletAddress, signature, message } = await request.json();

    if (!walletAddress) {
      return NextResponse.json(
        { error: "Wallet address is required" },
        { status: 400 }
      );
    }

    let checksumAddress: string;
    try {
      checksumAddress = getAddress(walletAddress.toLowerCase());
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid Ethereum wallet address format" },
        { status: 400 }
      );
    }

    // Cryptographic signature verification
    if (signature && message) {
      try {
        const { verifyMessage } = await import("ethers");
        const recovered = verifyMessage(message, signature);
        if (recovered.toLowerCase() !== checksumAddress.toLowerCase()) {
          return NextResponse.json(
            { error: "Cryptographic signature does not match wallet address." },
            { status: 401 }
          );
        }
      } catch (sigErr: any) {
        return NextResponse.json(
          { error: "Invalid cryptographic signature: " + (sigErr.message || "Failed to verify") },
          { status: 401 }
        );
      }
    }

    // Check if wallet is already linked to another user
    const existingWallet = await prisma.user.findFirst({
      where: { 
        walletAddress: { equals: checksumAddress, mode: "insensitive" } 
      },
    });

    if (existingWallet && existingWallet.id !== user.id) {
      return NextResponse.json(
        { error: "This wallet is already linked to another account." },
        { status: 400 }
      );
    }

    // Update user in DB
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { walletAddress: checksumAddress },
    });

    // Auto-sync participant role on Sepolia blockchain
    await syncParticipantRoleOnChain({
      walletAddress: checksumAddress,
      role: updatedUser.role,
      name: updatedUser.name,
      waitForConfirmation: true,
    });

    // Update session cookie
    const { password: _, ...userWithoutPassword } = updatedUser;
    const session = await encrypt({ user: userWithoutPassword, time: new Date().getTime() });
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    (await cookies()).set("session", session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return NextResponse.json(
      { message: "Wallet linked and on-chain permissions verified successfully", user: userWithoutPassword },
      { status: 200 }
    );
  } catch (error) {
    console.error("Link Wallet Error:", error);
    return NextResponse.json(
      { error: "An error occurred while linking wallet." },
      { status: 500 }
    );
  }
}
