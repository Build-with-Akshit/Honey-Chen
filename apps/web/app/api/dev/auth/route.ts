import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  requireDevAdmin,
  verifyDevMasterKey,
  isDevGateUnlocked,
  createDevAccessToken,
  DEV_ACCESS_COOKIE,
} from "@/lib/dev-guard";
import { getSession } from "@/lib/auth";

/**
 * GET /api/dev/auth
 * Checks the current dev authentication & gate unlock status.
 */
export async function GET() {
  const sessionUser = await getSession();

  if (!sessionUser) {
    return NextResponse.json({
      success: true,
      authenticated: false,
      isAdmin: false,
      unlocked: false,
      user: null,
    });
  }

  const isAdmin = sessionUser.role === "ADMIN" || Boolean(sessionUser.impersonatedBy);
  if (!isAdmin) {
    return NextResponse.json({
      success: true,
      authenticated: true,
      isAdmin: false,
      unlocked: false,
      user: {
        id: sessionUser.id,
        name: sessionUser.name,
        email: sessionUser.email,
        role: sessionUser.role,
      },
    });
  }

  const unlocked = await isDevGateUnlocked();

  return NextResponse.json({
    success: true,
    authenticated: true,
    isAdmin: true,
    unlocked,
    user: {
      id: sessionUser.id,
      name: sessionUser.name,
      email: sessionUser.email,
      role: sessionUser.role,
    },
  });
}

/**
 * POST /api/dev/auth
 * Verifies the Master Dev Password and issues a secure dev session token.
 */
export async function POST(request: NextRequest) {
  // Ensure the requester is already authenticated as an ADMIN
  const guard = await requireDevAdmin({ requireUnlockedGate: false });
  if (guard.errorResponse) {
    return guard.errorResponse;
  }

  try {
    const body = await request.json();
    const candidatePassword = body.password;

    if (!candidatePassword || typeof candidatePassword !== "string") {
      return NextResponse.json(
        { success: false, error: "Master security key is required." },
        { status: 400 }
      );
    }

    const isValid = verifyDevMasterKey(candidatePassword);

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Incorrect Master Security Key. Access denied." },
        { status: 401 }
      );
    }

    // Mint an encrypted dev access token
    const token = await createDevAccessToken(guard.user.id);

    const cookieStore = await cookies();
    cookieStore.set(DEV_ACCESS_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return NextResponse.json({
      success: true,
      unlocked: true,
      message: "Dev Control Center successfully unlocked.",
    });
  } catch (error: any) {
    console.error("[dev-auth] error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication processing failed." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/dev/auth
 * Locks the Dev Control Center by clearing the dev access token.
 */
export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.set(DEV_ACCESS_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    expires: new Date(0),
  });

  return NextResponse.json({
    success: true,
    unlocked: false,
    message: "Dev Control Center locked.",
  });
}
