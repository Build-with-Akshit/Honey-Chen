import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminOrganizations } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const role = url.searchParams.get("role") || undefined;

    const organizations = await getAdminOrganizations(role);
    return NextResponse.json(organizations);
  } catch (error) {
    console.error("[Admin Organizations API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch organizations" },
      { status: 500 }
    );
  }
}
