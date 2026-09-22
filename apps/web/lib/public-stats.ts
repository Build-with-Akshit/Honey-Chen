import { prisma } from "@/lib/prisma";

export interface PublicStats {
  beekeepers: number | string;
  activeHives: number | string;
  batches: number | string;
  totalHoneyKg: string;
}

let cachedStats: { data: PublicStats; timestamp: number } | null = null;
const CACHE_TTL_MS = 15000; // 15 seconds cache to avoid overloading Supabase pooler

export async function getPublicStats(): Promise<PublicStats> {
  const now = Date.now();
  if (cachedStats && now - cachedStats.timestamp < CACHE_TTL_MS) {
    return cachedStats.data;
  }

  try {
    const [beekeepersCount, activeHivesCount, batchesCount, qtyAgg] = await Promise.all([
      prisma.user.count({ where: { role: "BEEKEEPER" } }),
      prisma.hive.count({ where: { status: "ACTIVE" } }),
      prisma.honeyBatch.count(),
      prisma.honeyBatch.aggregate({
        _sum: { quantity: true },
      }),
    ]);

    const totalHoneyKg = Number(qtyAgg._sum.quantity || 0);

    const stats: PublicStats = {
      beekeepers: beekeepersCount,
      activeHives: activeHivesCount,
      batches: batchesCount,
      totalHoneyKg: totalHoneyKg > 0 ? `${totalHoneyKg.toFixed(1)} kg` : "0 kg",
    };

    cachedStats = { data: stats, timestamp: now };
    return stats;
  } catch (error: any) {
    console.error("[public-stats] Database query error:", error?.message || error);
    return {
      beekeepers: 0,
      activeHives: 0,
      batches: 0,
      totalHoneyKg: "0 kg",
    };
  }
}
