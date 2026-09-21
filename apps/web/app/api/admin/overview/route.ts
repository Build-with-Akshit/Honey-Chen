import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminOverviewStats } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const stats = await getAdminOverviewStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error("[Admin Overview API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch admin overview statistics" },
      { status: 500 }
    );
  }
}
