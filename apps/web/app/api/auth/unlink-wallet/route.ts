import { getSession, encrypt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(_request: Request) {
  try {
    const user = await getSession();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Unlink wallet in DB
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { walletAddress: null },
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
      { message: "Wallet unlinked successfully", user: userWithoutPassword },
      { status: 200 }
    );
  } catch (error) {
    console.error("Unlink Wallet Error:", error);
    return NextResponse.json(
      { error: "An error occurred while unlinking wallet." },
      { status: 500 }
    );
  }
}
