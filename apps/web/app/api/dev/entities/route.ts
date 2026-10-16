import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireDevAdmin } from "@/lib/dev-guard";
import { encrypt } from "@/lib/auth";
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
  const limitParam = searchParams.get("limit");
  const limit = limitParam && limitParam !== "all" ? parseInt(limitParam, 10) : undefined;

  try {
    const data = await getEntityList(entity, search, limit);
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

    // If updating current active user in dev console, refresh session cookie immediately
    if (entity === "users" && id && guard.user && Number(guard.user.id) === Number(id)) {
      try {
        const { password: _, ...userWithoutPassword } = updated as any;
        const session = await encrypt({
          user: {
            ...userWithoutPassword,
            impersonatedBy: (guard.user as any).impersonatedBy,
            isImpersonated: (guard.user as any).isImpersonated,
          },
          time: new Date().getTime(),
        });
        const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
        const cookieStore = await cookies();
        cookieStore.set("session", session, {
          expires,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
        });
      } catch (cookieErr) {
        console.warn("[dev-api] Could not update active session cookie:", cookieErr);
      }
    }

    return NextResponse.json({ success: true, entity, updated });
  } catch (err: any) {
    console.error("[dev-api] updateEntityRecord error:", err);
    let errorMessage = err.message || "Failed to update record.";
    if (err?.code === "P2002") {
      const field = Array.isArray(err.meta?.target)
        ? err.meta.target.join(", ")
        : err.meta?.target || "field";
      errorMessage = `Duplicate value: Another account or record is already registered with this ${field}. Email and wallet addresses must be unique.`;
    }
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireDevAdmin();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const body = await request.json().catch(() => null);

    const entity = searchParams.get("entity") || body?.entity;
    const id = searchParams.get("id") || body?.id;
    const ids = searchParams.get("ids") || (Array.isArray(body?.ids) ? body.ids.join(",") : body?.ids);

    if (!entity || (!id && !ids)) {
      return NextResponse.json(
        { success: false, error: "Entity and id or ids required." },
        { status: 400 }
      );
    }

    if (ids) {
      const idList = String(ids).split(",").map((s) => s.trim()).filter(Boolean);

      // High-performance single-query batch delete for sensor readings
      if (entity === "sensors") {
        const numIds = idList.map(Number).filter((n) => !isNaN(n));
        const res = await prisma.sensorReading.deleteMany({
          where: { id: { in: numIds } },
        });
        return NextResponse.json({ success: true, entity, count: res.count });
      }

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
