import { getSession, encrypt } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET() {
  const sessionUser = await getSession();

  if (!sessionUser || !sessionUser.id) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    // Always query the live Supabase PostgreSQL database for latest user details
    const dbUser = await prisma.user.findUnique({
      where: { id: Number(sessionUser.id) },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        walletAddress: true,
        isVerified: true,
      },
    });

    if (!dbUser) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    // Refresh the session cookie with the fresh DB data
    const session = await encrypt({
      user: {
        ...dbUser,
        impersonatedBy: (sessionUser as any).impersonatedBy,
        isImpersonated: (sessionUser as any).isImpersonated,
      },
      time: new Date().getTime(),
    });
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const cookieStore = await cookies();
    cookieStore.set("session", session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    return NextResponse.json({ user: dbUser }, { status: 200 });
  } catch (error) {
    console.error("Error fetching live user in /api/auth/me:", error);
    // Fallback to cached session user if database query encounters transient error
    return NextResponse.json({ user: sessionUser }, { status: 200 });
  }
}
