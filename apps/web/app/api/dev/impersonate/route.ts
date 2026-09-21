import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireDevAdmin } from "@/lib/dev-guard";
import { prisma } from "@/lib/prisma";
import { login, encrypt, decrypt } from "@/lib/auth";

function getRedirectUrlForRole(role: string): string {
  const r = role.toUpperCase();
  if (r === "BEEKEEPER") return "/dashboard/beekeeper";
  if (r === "ADMIN") return "/dashboard/admin";
  return "/dashboard/supply-chain";
}

export async function POST(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId is required for impersonation." },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    if (!targetUser) {
      return NextResponse.json(
        { success: false, error: `User with id ${userId} not found.` },
        { status: 404 }
      );
    }

    // Prepare original admin backup payload
    const originalAdmin = {
      id: guard.user?.id || 1,
      role: guard.user?.role || "ADMIN",
      name: guard.user?.name || "Dev Super Admin",
      email: guard.user?.email || "admin@honeychain.gov.in",
    };

    const impersonatorCookieToken = await encrypt(originalAdmin);
    const cookieStore = await cookies();

    // Set backup cookie for exiting impersonation
    cookieStore.set("dev_impersonator_original", impersonatorCookieToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 86400, // 24 hours
    });

    // Strip password
    const { password: _, ...userWithoutPassword } = targetUser;

    // Login as the target user with impersonation metadata attached
    await login({
      ...userWithoutPassword,
      impersonatedBy: originalAdmin.id,
      isImpersonated: true,
    });

    const redirectUrl = getRedirectUrlForRole(targetUser.role);

    return NextResponse.json({
      success: true,
      message: `Impersonating ${targetUser.name} (${targetUser.role})`,
      user: userWithoutPassword,
      redirectUrl,
    });
  } catch (err: any) {
    console.error("[dev-impersonate] error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to impersonate user." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const originalToken = cookieStore.get("dev_impersonator_original")?.value;

    if (originalToken) {
      try {
        const originalAdmin = await decrypt(originalToken);
        if (originalAdmin && originalAdmin.id) {
          const adminUser = await prisma.user.findUnique({
            where: { id: originalAdmin.id },
          });

          if (adminUser) {
            const { password: _, ...adminWithoutPassword } = adminUser;
            await login(adminWithoutPassword);
          } else {
            await login(originalAdmin);
          }
        }
      } catch (decErr) {
        console.warn("[dev-impersonate] Could not decrypt backup token:", decErr);
      }
    }

    // Clear impersonation cookie
    cookieStore.set("dev_impersonator_original", "", {
      expires: new Date(0),
      path: "/",
    });

    return NextResponse.json({
      success: true,
      message: "Exited impersonation mode. Returned to Dev Super Admin.",
      redirectUrl: "/dev",
    });
  } catch (err: any) {
    console.error("[dev-impersonate-revert] error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to exit impersonation." },
      { status: 500 }
    );
  }
}
