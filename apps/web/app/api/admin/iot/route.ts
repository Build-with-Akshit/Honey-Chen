import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminIoTMonitoring } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const data = await getAdminIoTMonitoring();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Admin IoT API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch IoT and AI monitoring data" },
      { status: 500 }
    );
  }
}
