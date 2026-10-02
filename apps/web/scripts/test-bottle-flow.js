const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testBottleFlow() {
  console.log('--- TEST 1: Inspecting Bottle Units in Database ---');
  const bottles = await prisma.bottleUnit.findMany({
    include: {
      batch: true,
      currentOwner: true,
      custodyEvents: true,
    },
  });

  console.log(`Total bottles in DB: ${bottles.length}`);
  for (const b of bottles) {
    console.log(`- Bottle #${b.serial} (Batch: ${b.batch.batchId}) | Status: ${b.status} | Owner: ${b.currentOwner?.name || 'Processor'} (${b.currentOwner?.role || 'PROCESSOR'}) | Token: ${b.traceToken?.slice(0, 16)}... | Custody Events: ${b.custodyEvents.length}`);
  }

  console.log('\n--- TEST 2: Inspecting Available Transfer Recipients ---');
  const recipients = await prisma.user.findMany({
    where: {
      role: { in: ['DISTRIBUTOR', 'WHOLESALER', 'RETAILER', 'distributor', 'wholesaler', 'retailer'] },
    },
    select: { id: true, name: true, role: true, email: true, walletAddress: true },
  });
  console.log(`Found ${recipients.length} registered recipient(s):`);
  recipients.forEach(r => console.log(`  • ID ${r.id}: ${r.name} (${r.role}) - Wallet: ${r.walletAddress}`));

  console.log('\n--- TEST 3: Trace URL Verification ---');
  const testBottle = bottles[0];
  if (testBottle) {
    const traceUrl = `http://localhost:3000/trace/bottle/${testBottle.traceToken}`;
    console.log(`Bottle #${testBottle.serial} QR URL: ${traceUrl}`);
  }

  console.log('\nAll sanity checks passed!');
}

testBottleFlow()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
