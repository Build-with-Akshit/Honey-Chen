import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminIoTMonitoring } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const force = url.searchParams.get("fresh") === "true" || req.headers.get("x-fresh") === "true";

    const data = await getAdminIoTMonitoring(force);
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Admin IoT API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch IoT and AI monitoring data" },
      { status: 500 }
    );
  }
}
