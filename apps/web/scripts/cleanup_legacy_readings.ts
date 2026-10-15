import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function cleanLegacyReadings() {
  console.log("🧹 Cleaning legacy synthetic mock readings for HC-HIVE-02...");

  // Keep only readings after 2026-10-15T04:10:00Z (the calibrated run)
  const cutoff = new Date("2026-10-15T04:10:00Z");

  const deleted = await prisma.sensorReading.deleteMany({
    where: {
      hive: { hiveCode: "HC-HIVE-02" },
      timestamp: { lt: cutoff },
    },
  });

  console.log(`✅ Deleted ${deleted.count} legacy synthetic mock readings.`);

  const remaining = await prisma.sensorReading.count({
    where: { hive: { hiveCode: "HC-HIVE-02" } },
  });
  console.log(`📊 Remaining calibrated readings for HC-HIVE-02: ${remaining}`);
}

cleanLegacyReadings()
  .catch((e) => {
    console.error("❌ Cleanup failed:", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
