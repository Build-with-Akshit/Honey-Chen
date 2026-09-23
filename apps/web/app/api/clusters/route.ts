import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const clusters = await prisma.cluster.findMany({
      include: {
        hives: {
          include: {
            honeyBatches: {
              select: { id: true, quantity: true, blockchainTx: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedClusters = await Promise.all(
      clusters.map(async (cluster) => {
        let totalProductionKg = 0;
        let totalHealth = 0;
        let healthCount = 0;
        let totalBatches = 0;
        let anchoredBatches = 0;
        const batchIds: number[] = [];

        for (const hive of cluster.hives) {
          hive.honeyBatches.forEach((batch) => {
            totalProductionKg += Number(batch.quantity || 0);
            totalBatches++;
            if (batch.blockchainTx) anchoredBatches++;
            batchIds.push(batch.id);
          });

          // Fetch latest prediction
          const latestPrediction = await prisma.aiPrediction.findFirst({
            where: { hiveId: hive.id },
            orderBy: { createdAt: "desc" },
          });

          if (latestPrediction?.healthScore !== null && latestPrediction?.healthScore !== undefined) {
            totalHealth += latestPrediction.healthScore;
            healthCount++;
          }
        }

        const avgHealth = healthCount > 0 ? Math.round(totalHealth / healthCount) : 0;
        const totalProductionTons = (totalProductionKg / 1000).toFixed(1);
        const blockchainAuditCoverage = totalBatches > 0 ? Number(((anchoredBatches / totalBatches) * 100).toFixed(1)) : 0;

        let labPassRate = 0;
        if (batchIds.length > 0) {
          const [totalTests, passedTests] = await Promise.all([
            prisma.qualityTest.count({ where: { batchId: { in: batchIds } } }),
            prisma.qualityTest.count({ where: { batchId: { in: batchIds }, result: "PASS" } }),
          ]);
          labPassRate = totalTests > 0 ? Number(((passedTests / totalTests) * 100).toFixed(1)) : (totalBatches > 0 ? 100 : 0);
        }

        const liveHivesCount = cluster.hives.length;
        const beekeeperIds = new Set(
          cluster.hives.map((h) => h.beekeeperId).filter((id): id is number => typeof id === "number" && id > 0)
        );
        const liveBeekeepersCount = beekeeperIds.size;

        return {
          ...cluster,
          totalBeekeepers: liveBeekeepersCount,
          totalHives: liveHivesCount,
          avgHealth,
          totalProductionTons,
          batches: totalBatches,
          labPassRate,
          blockchainAuditCoverage,
        };
      })
    );

    return NextResponse.json(enrichedClusters);
  } catch (error) {
    console.error("Failed to fetch clusters:", error);

    return NextResponse.json(
      { error: "Failed to fetch clusters" },
      { status: 500 }
    );
  }
}