import { NextRequest, NextResponse } from "next/server";
import { requireDevAdmin } from "@/lib/dev-guard";
import { unlinkBatchBlockchainReference } from "@/lib/dev-service";

export async function POST(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const batchIdentifier = body.batchId || body.id;

    if (!batchIdentifier) {
      return NextResponse.json(
        { success: false, error: "batchId or id is required to unlink." },
        { status: 400 }
      );
    }

    const result = await unlinkBatchBlockchainReference(batchIdentifier);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("[dev-unlink-blockchain] error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to unlink batch blockchain reference." },
      { status: 400 }
    );
  }
}
