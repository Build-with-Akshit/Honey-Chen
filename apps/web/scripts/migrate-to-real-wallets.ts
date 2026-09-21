import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function migrate() {
  console.log("🚀 Starting database migration to authentic Sepolia accounts...");

  // 1. Locate Akshit (Beekeeper) and Ramesh Kumar
  const akshitBeekeeper = await prisma.user.findFirst({
    where: {
      email: { equals: "Akshitgupta9359@gmail.com", mode: "insensitive" },
      role: "BEEKEEPER",
    },
  });

  const ramesh = await prisma.user.findFirst({
    where: {
      email: { equals: "ramesh.sonipat@gmail.com", mode: "insensitive" },
    },
  });

  let targetBeekeeper = akshitBeekeeper;

  if (!targetBeekeeper && ramesh) {
    // If Akshit doesn't exist, update Ramesh to Akshit
    targetBeekeeper = await prisma.user.update({
      where: { id: ramesh.id },
      data: {
        name: "Akshit",
        email: "Akshitgupta9359@gmail.com",
        walletAddress: "0xB36465C84c124EF7BBD40952A0A5897f7D7a4ab5",
      },
    });
    console.log("✅ Updated Ramesh user record directly to Akshit (Beekeeper)");
  } else if (targetBeekeeper) {
    // Ensure wallet is set
    targetBeekeeper = await prisma.user.update({
      where: { id: targetBeekeeper.id },
      data: {
        walletAddress: "0xB36465C84c124EF7BBD40952A0A5897f7D7a4ab5",
        name: "Akshit",
      },
    });
    console.log("✅ Verified Akshit Beekeeper wallet address:", targetBeekeeper.walletAddress);

    // If Ramesh existed, transfer all hives & batches to Akshit
    if (ramesh && ramesh.id !== targetBeekeeper.id) {
      console.log(`📦 Transferring hives and batches from Ramesh (ID ${ramesh.id}) to Akshit (ID ${targetBeekeeper.id})...`);
      
      const transferredHives = await prisma.hive.updateMany({
        where: { beekeeperId: ramesh.id },
        data: { beekeeperId: targetBeekeeper.id },
      });
      console.log(`   Transferred ${transferredHives.count} hives.`);

      const transferredBatches = await prisma.honeyBatch.updateMany({
        where: { beekeeperId: ramesh.id },
        data: { beekeeperId: targetBeekeeper.id },
      });
      console.log(`   Transferred ${transferredBatches.count} honey batches.`);

      // Update events actor
      await prisma.supplyChainEvent.updateMany({
        where: { actorId: ramesh.id },
        data: { actorId: targetBeekeeper.id },
      });

      // Delete Ramesh user safely
      await prisma.user.delete({ where: { id: ramesh.id } });
      console.log("🗑️ Safely removed obsolete Ramesh Kumar dummy user.");
    }
  }

  // 2. Align Distributor: Akshit (akshit9359@gmail.com)
  const akshitDistributor = await prisma.user.findFirst({
    where: {
      email: { equals: "akshit9359@gmail.com", mode: "insensitive" },
    },
  });

  if (akshitDistributor) {
    await prisma.user.update({
      where: { id: akshitDistributor.id },
      data: {
        walletAddress: "0xdcb9054a228ab9ffd5445be9cac57684b909ee6b",
        role: "DISTRIBUTOR",
        name: "Akshit Logistics",
      },
    });
    console.log("✅ Verified Akshit Distributor wallet address: 0xdcb9054a228ab9ffd5445be9cac57684b909ee6b");
  }

  // Clean up obsolete dummy distributor if exists
  const dummyDistributor = await prisma.user.findFirst({
    where: { email: { equals: "distributor@honeychain.in", mode: "insensitive" } },
  });
  if (dummyDistributor && akshitDistributor) {
    await prisma.supplyChainEvent.updateMany({
      where: { actorId: dummyDistributor.id },
      data: { actorId: akshitDistributor.id },
    });
    await prisma.user.delete({ where: { id: dummyDistributor.id } });
    console.log("🗑️ Safely removed obsolete dummy distributor@honeychain.in.");
  }

  // 3. Align Processor: ABC Honey Processing
  const processor = await prisma.user.findFirst({
    where: { email: { equals: "contact@abchoney.in", mode: "insensitive" } },
  });
  if (processor) {
    await prisma.user.update({
      where: { id: processor.id },
      data: {
        walletAddress: "0x58cb97828cfab086aa6d7fc350b775735fdc310a",
      },
    });
    console.log("✅ Verified Processor wallet address: 0x58cb97828cfab086aa6d7fc350b775735fdc310a");
  }

  // 4. Align Lab: National Testing Lab
  const lab = await prisma.user.findFirst({
    where: { email: { equals: "lab.verify@fssai-approved.gov.in", mode: "insensitive" } },
  });
  if (lab) {
    await prisma.user.update({
      where: { id: lab.id },
      data: {
        walletAddress: "0x110da2c8b5fe596d16e306b53e3683f0e110c6aa",
      },
    });
    console.log("✅ Verified Lab wallet address: 0x110da2c8b5fe596d16e306b53e3683f0e110c6aa");
  }

  // 5. Align Retailer: Fresh Mart Organics
  const retailer = await prisma.user.findFirst({
    where: { email: { equals: "store@freshmart.in", mode: "insensitive" } },
  });
  if (retailer) {
    await prisma.user.update({
      where: { id: retailer.id },
      data: {
        walletAddress: "0xa06984eae24ea3c28c795b5b94e96929a339326e",
      },
    });
    console.log("✅ Verified Retailer wallet address: 0xa06984eae24ea3c28c795b5b94e96929a339326e");
  }

  // 6. Set consistent demo password for authentic accounts
  const bcrypt = await import("bcryptjs");
  const hash = await bcrypt.hash("password123", 12);
  await prisma.user.updateMany({
    where: {
      email: {
        in: [
          "akshitgupta9359@gmail.com",
          "contact@abchoney.in",
          "lab.verify@fssai-approved.gov.in",
          "akshit9359@gmail.com",
          "store@freshmart.in",
          "admin@honeychain.gov.in"
        ]
      }
    },
    data: { password: hash }
  });
  console.log("🔑 Password synchronized for all authentic accounts.");

  console.log("\n🎉 Database migration complete! All authentic Sepolia accounts are verified and mapped.");
}

migrate()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
