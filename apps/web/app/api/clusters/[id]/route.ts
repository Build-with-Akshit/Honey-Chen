import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const numId = Number(id);
    if (isNaN(numId)) {
      return NextResponse.json({ error: "Invalid cluster ID" }, { status: 400 });
    }

    // Unlink hives assigned to this cluster before deleting
    await prisma.hive.updateMany({
      where: { clusterId: numId },
      data: { clusterId: null },
    });

    const deleted = await prisma.cluster.delete({
      where: { id: numId },
    });

    return NextResponse.json({ success: true, cluster: deleted });
  } catch (error: any) {
    if (error?.code === "P2025") {
      return NextResponse.json(
        { error: "Cluster not found or already deleted." },
        { status: 404 }
      );
    }
    console.error("Failed to delete cluster:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to delete cluster" },
      { status: 500 }
    );
  }
}
