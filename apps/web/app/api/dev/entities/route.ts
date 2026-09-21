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
    const { entity, id, ids, data } = body;

    if (!entity || (!id && !Array.isArray(ids)) || !data) {
      return NextResponse.json(
        { success: false, error: "Missing entity, id/ids, or data." },
        { status: 400 }
      );
    }

    if (Array.isArray(ids)) {
      const updatedList = [];
      for (const recId of ids) {
        const updated = await updateEntityRecord(entity, recId, data);
        updatedList.push(updated);
      }
      return NextResponse.json({ success: true, entity, count: updatedList.length, updated: updatedList });
    }

    const updated = await updateEntityRecord(entity, id, data);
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
    const ids = searchParams.get("ids");

    if (!entity || (!id && !ids)) {
      return NextResponse.json(
        { success: false, error: "Entity and id or ids query parameters required." },
        { status: 400 }
      );
    }

    if (ids) {
      const idList = ids.split(",").map((s) => s.trim()).filter(Boolean);
      const deletedList = [];
      for (const recId of idList) {
        const result = await deleteEntityRecord(entity, recId);
        deletedList.push(result);
      }
      return NextResponse.json({ success: true, entity, count: deletedList.length, results: deletedList });
    }

    const result = await deleteEntityRecord(entity, id!);
    return NextResponse.json({ success: true, entity, result });
  } catch (err: any) {
    console.error("[dev-api] deleteEntityRecord error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete record." },
      { status: 400 }
    );
  }
}
