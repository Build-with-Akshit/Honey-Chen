import { NextRequest, NextResponse } from "next/server";
import { requireDevAdmin } from "@/lib/dev-guard";
import {
  getEntityList,
  updateEntityRecord,
  deleteEntityRecord,
} from "@/lib/dev-service";

export async function GET(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  const { searchParams } = new URL(request.url);
  const entity = searchParams.get("entity") || "users";
  const search = searchParams.get("search") || undefined;

  try {
    const data = await getEntityList(entity, search);
    return NextResponse.json({ success: true, entity, data });
  } catch (err: any) {
    console.error("[dev-api] getEntityList error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch entity data." },
      { status: 400 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await request.json();
    const { entity, id, data } = body;

    if (!entity || id === undefined || !data) {
      return NextResponse.json(
        { success: false, error: "Missing entity, id, or data." },
        { status: 400 }
      );
    }

    const updated = await updateEntityRecord(entity, Number(id), data);
    return NextResponse.json({ success: true, entity, updated });
  } catch (err: any) {
    console.error("[dev-api] updateEntityRecord error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update record." },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const entity = searchParams.get("entity");
    const id = searchParams.get("id");

    if (!entity || !id) {
      return NextResponse.json(
        { success: false, error: "Entity and id query parameters required." },
        { status: 400 }
      );
    }

    const result = await deleteEntityRecord(entity, Number(id));
    return NextResponse.json({ success: true, entity, result });
  } catch (err: any) {
    console.error("[dev-api] deleteEntityRecord error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete record." },
      { status: 400 }
    );
  }
}
