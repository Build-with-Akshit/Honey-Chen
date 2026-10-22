import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { clearHivesCache } from "../route";

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuth(["BEEKEEPER"]);
    if (errorResponse) return errorResponse;

    const params = await props.params;
    const hiveId = parseInt(params.id);
    
    // Check if hive exists and belongs to user
    const hive = await prisma.hive.findUnique({
      where: { id: hiveId },
      include: { honeyBatches: true }
    });

    if (!hive) {
      return NextResponse.json({ error: "Hive not found" }, { status: 404 });
    }

    if (hive.beekeeperId !== user!.id) {
      return NextResponse.json({ error: "Unauthorized to delete this hive" }, { status: 403 });
    }

    const hasBatches = hive.honeyBatches && hive.honeyBatches.length > 0;

    if (!hasBatches) {
      // 1. Cascading hard delete: frees the hiveCode so it can be re-registered immediately
      await prisma.batchHive.deleteMany({ where: { hiveId } });
      await prisma.aiPrediction.deleteMany({ where: { hiveId } });
      await prisma.sensorReading.deleteMany({ where: { hiveId } });
      await prisma.alertFeedback.deleteMany({ where: { hiveId } });
      await prisma.hive.delete({ where: { id: hiveId } });
    } else {
      // 2. Batches exist: soft delete to protect supply chain provenance
      await prisma.hive.update({
        where: { id: hiveId },
        data: { status: "DELETED" }
      });
    }

    // Keep cluster stats in exact sync with real live data
    if (hive.clusterId) {
      try {
        const remainingHives = await prisma.hive.count({
          where: { clusterId: hive.clusterId, status: { not: "DELETED" } },
        });
        const remainingBeekeepers = await prisma.hive.findMany({
          where: { clusterId: hive.clusterId, status: { not: "DELETED" }, beekeeperId: { not: null } },
          select: { beekeeperId: true },
          distinct: ["beekeeperId"],
        });
        await prisma.cluster.update({
          where: { id: hive.clusterId },
          data: {
            totalHives: remainingHives,
            totalBeekeepers: remainingBeekeepers.length,
          },
        });
      } catch (e) {
        console.warn("Could not sync cluster counters on hive deletion:", e);
      }
    }

    clearHivesCache();
    return NextResponse.json({ success: true, mode: hasBatches ? "SOFT_DELETED" : "HARD_DELETED" });
  } catch (error) {
    console.error("Delete hive error:", error);
    return NextResponse.json({ error: "Failed to delete hive" }, { status: 500 });
  }
}
