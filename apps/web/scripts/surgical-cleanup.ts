import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const JUNK_HIVE_CODES = [
  "Test-HIVE",
  "TESTER-HONEY",
  "testing mor",
  "My Hive",
  "My hive",
  "My Hivee",
  "New hive",
  "new hive",
];

const JUNK_BATCH_IDS = [
  "test 1",
  "test 2",
  "test 3",
  "test 4",
  "test_5",
  "test_6",
  "test mor",
  "new test",
  "Test it",
  "hive 245",
  "hive 333",
  "ELICHI_TEST",
  "HC-2026-room",
  "HC-2026-987600",
  "HC-2026-402487",
  "HC-2026-577166",
  "HC-2026-287353",
];

async function runSurgicalCleanup() {
  console.log("🧹 Starting Surgical Cleanup of dummy test data...");

  // 1. Clean Junk Batches
  const batchesToDelete = await prisma.honeyBatch.findMany({
    where: { batchId: { in: JUNK_BATCH_IDS } },
    select: { id: true, batchId: true },
  });

  const batchIds = batchesToDelete.map((b) => b.id);
  console.log(`\n📦 Found ${batchesToDelete.length} junk batches to remove:`, batchesToDelete.map(b => b.batchId).join(", "));

  if (batchIds.length > 0) {
    const deletedScans = await prisma.qRScan.deleteMany({ where: { batchId: { in: batchIds } } });
    console.log(`  - Deleted ${deletedScans.count} linked qr_scans`);

    const deletedJars = await prisma.jarUnit.deleteMany({ where: { batchId: { in: batchIds } } });
    console.log(`  - Deleted ${deletedJars.count} linked jar_units`);

    const deletedEvents = await prisma.supplyChainEvent.deleteMany({ where: { batchId: { in: batchIds } } });
    console.log(`  - Deleted ${deletedEvents.count} linked supply_chain_events`);

    const deletedTests = await prisma.qualityTest.deleteMany({ where: { batchId: { in: batchIds } } });
    console.log(`  - Deleted ${deletedTests.count} linked quality_tests`);

    const deletedBatchHives = await prisma.batchHive.deleteMany({ where: { batchId: { in: batchIds } } });
    console.log(`  - Deleted ${deletedBatchHives.count} linked batch_hives`);

    const deletedBatches = await prisma.honeyBatch.deleteMany({ where: { id: { in: batchIds } } });
    console.log(`  ✅ Successfully deleted ${deletedBatches.count} junk honey_batches`);
  }

  // 2. Clean Junk Hives
  const hivesToDelete = await prisma.hive.findMany({
    where: { hiveCode: { in: JUNK_HIVE_CODES } },
    select: { id: true, hiveCode: true },
  });

  const hiveIds = hivesToDelete.map((h) => h.id);
  console.log(`\n🐝 Found ${hivesToDelete.length} junk hives to remove:`, hivesToDelete.map(h => h.hiveCode).join(", "));

  if (hiveIds.length > 0) {
    const deletedFeedback = await prisma.alertFeedback.deleteMany({ where: { hiveId: { in: hiveIds } } });
    console.log(`  - Deleted ${deletedFeedback.count} linked alert_feedback`);

    const deletedPreds = await prisma.aiPrediction.deleteMany({ where: { hiveId: { in: hiveIds } } });
    console.log(`  - Deleted ${deletedPreds.count} linked ai_predictions`);

    const deletedReadings = await prisma.sensorReading.deleteMany({ where: { hiveId: { in: hiveIds } } });
    console.log(`  - Deleted ${deletedReadings.count} linked sensor_readings`);

    const deletedBatchHives2 = await prisma.batchHive.deleteMany({ where: { hiveId: { in: hiveIds } } });
    console.log(`  - Deleted ${deletedBatchHives2.count} linked batch_hives`);

    const deletedHives = await prisma.hive.deleteMany({ where: { id: { in: hiveIds } } });
    console.log(`  ✅ Successfully deleted ${deletedHives.count} junk hives`);
  }

  // 3. Verify Remaining Clean State
  const remainingHives = await prisma.hive.findMany({ select: { hiveCode: true, location: true } });
  const remainingBatches = await prisma.honeyBatch.findMany({ select: { batchId: true, honeyType: true } });

  console.log("\n==================================================");
  console.log(`🎉 Cleanup Complete!`);
  console.log(`Remaining Official Hives (${remainingHives.length}):`);
  remainingHives.forEach((h) => console.log(`  • ${h.hiveCode.padEnd(14)} (${h.location})`));

  console.log(`\nRemaining Official Batches (${remainingBatches.length}):`);
  remainingBatches.forEach((b) => console.log(`  • ${b.batchId.padEnd(16)} -> ${b.honeyType}`));
  console.log("==================================================");
}

runSurgicalCleanup()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("Cleanup failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
