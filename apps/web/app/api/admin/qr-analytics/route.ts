import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminQRAnalytics } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const data = await getAdminQRAnalytics();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Admin QR Analytics API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch QR verification analytics" },
      { status: 500 }
    );
  }
}
