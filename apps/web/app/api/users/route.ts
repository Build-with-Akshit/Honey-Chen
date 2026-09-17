import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(req.url);
    const roleParam = searchParams.get("role");
    const rolesParam = searchParams.get("roles");

    let allowedRoles: string[] | undefined = undefined;

    if (roleParam) {
      allowedRoles = [roleParam.trim().toUpperCase()];
    } else if (rolesParam) {
      allowedRoles = rolesParam.split(",").map((r) => r.trim().toUpperCase()).filter(Boolean);
    } else if (user!.role === "BEEKEEPER") {
      // KVIC Protocol Mandate: Beekeepers can only transfer raw honey to certified KVIC Processors
      allowedRoles = ["PROCESSOR"];
    }

    // Fetch users with linked wallets matching criteria, excluding caller
    const users = await prisma.user.findMany({
      where: {
        walletAddress: { not: null },
        id: { not: user!.id },
        ...(allowedRoles && allowedRoles.length > 0 ? { role: { in: allowedRoles as any } } : {}),
      },
      select: {
        id: true,
        name: true,
        role: true,
        walletAddress: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(users);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
