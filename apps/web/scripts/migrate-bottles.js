const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Applying bottle custody schema changes...');
  await prisma.$executeRawUnsafe(`ALTER TABLE bottle_units ADD COLUMN IF NOT EXISTS current_owner_id INTEGER REFERENCES users(id)`);
  await prisma.$executeRawUnsafe(`ALTER TABLE bottle_units ADD COLUMN IF NOT EXISTS trace_token VARCHAR(64) UNIQUE`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_bottle_units_owner ON bottle_units(current_owner_id)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_bottle_units_trace_token ON bottle_units(trace_token)`);
  
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS bottle_custody_events (
      id SERIAL PRIMARY KEY,
      bottle_id INTEGER NOT NULL REFERENCES bottle_units(id) ON DELETE CASCADE,
      from_user_id INTEGER REFERENCES users(id),
      to_user_id INTEGER NOT NULL REFERENCES users(id),
      action VARCHAR(20) NOT NULL,
      tx_hash VARCHAR(66),
      notes TEXT,
      timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_bottle_custody_bottle ON bottle_custody_events(bottle_id)`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS idx_bottle_custody_to_user ON bottle_custody_events(to_user_id)`);

  // Backfill existing bottles with traceToken and currentOwnerId if missing
  const bottles = await prisma.bottleUnit.findMany({
    include: { batch: true }
  });
  console.log(`Found ${bottles.length} existing bottles. Updating missing tokens/owners...`);
  const crypto = require('crypto');
  for (const b of bottles) {
    const updates = {};
    if (!b.traceToken) {
      updates.traceToken = crypto.randomBytes(24).toString('hex');
    }
    if (!b.currentOwnerId && b.batch?.beekeeperId) {
      // Find processor or owner if available
      updates.currentOwnerId = b.batch.beekeeperId;
    }
    if (Object.keys(updates).length > 0) {
      await prisma.bottleUnit.update({
        where: { id: b.id },
        data: updates
      });
    }
  }

  console.log('Migration and backfill completed successfully!');
}

main()
  .catch(err => {
    console.error('Migration error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
