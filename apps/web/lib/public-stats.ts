import { prisma } from "@/lib/prisma";

export interface PublicStats {
  beekeepers: number | string;
  activeHives: number | string;
  batches: number | string;
  totalHoneyKg: string;
}

export async function getPublicStats(): Promise<PublicStats> {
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

    return {
      beekeepers: beekeepersCount,
      activeHives: activeHivesCount,
      batches: batchesCount,
      totalHoneyKg: totalHoneyKg > 0 ? `${totalHoneyKg.toFixed(1)} kg` : "0 kg",
    };
  } catch (error) {
    console.error("getPublicStats Error:", error);
    return {
      beekeepers: 0,
      activeHives: 0,
      batches: 0,
      totalHoneyKg: "0 kg",
    };
  }
}
