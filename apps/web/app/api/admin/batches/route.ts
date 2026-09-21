import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminBatches } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const search = url.searchParams.get("search") || undefined;
    const status = url.searchParams.get("status") || undefined;
    const page = parseInt(url.searchParams.get("page") || "1", 10);
    const limit = parseInt(url.searchParams.get("limit") || "25", 10);

    const result = await getAdminBatches({ search, status, page, limit });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[Admin Batches API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch batches" },
      { status: 500 }
    );
  }
}
