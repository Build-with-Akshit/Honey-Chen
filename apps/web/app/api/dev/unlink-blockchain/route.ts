import { NextRequest, NextResponse } from "next/server";
import { requireDevAdmin } from "@/lib/dev-guard";
import { unlinkBatchBlockchainReference } from "@/lib/dev-service";

export async function POST(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const batchIdentifiers = body.batchIds || (body.batchId || body.id ? [body.batchId || body.id] : []);

    if (!batchIdentifiers.length) {
      return NextResponse.json(
        { success: false, error: "batchId or batchIds is required to unlink." },
        { status: 400 }
      );
    }

    const results = [];
    for (const bId of batchIdentifiers) {
      const res = await unlinkBatchBlockchainReference(bId);
      results.push(res);
    }

    return NextResponse.json({
      success: true,
      count: results.length,
      message: `Successfully unlinked blockchain references for ${results.length} batch(es).`,
      results,
    });
  } catch (err: any) {
    console.error("[dev-unlink-blockchain] error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to unlink batch blockchain reference." },
      { status: 400 }
    );
  }
}
