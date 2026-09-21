import { prisma } from "../lib/prisma";

async function main() {
  const scans = await prisma.qRScan.findMany({
    take: 5,
    include: { batch: { select: { batchId: true } } },
    orderBy: { scannedAt: "desc" },
  });
  console.log("=== SAMPLE QR SCANS ===");
  console.log(JSON.stringify(scans, null, 2));

  const qualityTests = await prisma.qualityTest.findMany({
    include: {
      batch: { select: { batchId: true } },
      lab: { select: { name: true } },
    },
  });
  console.log("=== QUALITY TESTS (" + qualityTests.length + ") ===");
  console.log(JSON.stringify(qualityTests, null, 2));

  const batchStatusCounts = await prisma.honeyBatch.groupBy({
    by: ["status"],
    _count: { id: true },
  });
  console.log("=== BATCH STATUS COUNTS ===");
  console.log(JSON.stringify(batchStatusCounts, null, 2));

  const eventStages = await prisma.supplyChainEvent.groupBy({
    by: ["stage"],
    _count: { id: true },
  });
  console.log("=== SUPPLY CHAIN EVENT STAGES ===");
  console.log(JSON.stringify(eventStages, null, 2));

  const jarStatusCounts = await prisma.jarUnit.groupBy({
    by: ["status"],
    _count: { id: true },
  });
  console.log("=== JAR STATUS COUNTS ===");
  console.log(JSON.stringify(jarStatusCounts, null, 2));
}

main()
  .then(() => prisma["$disconnect"]())
  .catch((e) => {
    console.error(e);
    prisma["$disconnect"]();
    process.exit(1);
  });
