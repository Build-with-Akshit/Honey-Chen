import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding authentic marketplace records...");

  const demoPasswordHash = bcrypt.hashSync("password123", 12);

  // 1. Ensure Verified Retailer: Khadi India Emporium
  const khadiRetailer = await prisma.user.upsert({
    where: { email: "retail@khadiindia.gov.in" },
    update: {
      name: "Khadi India State Emporium",
      role: "RETAILER",
      phone: "+91 98111 22334",
      isVerified: true,
      walletAddress: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
    },
    create: {
      email: "retail@khadiindia.gov.in",
      password: demoPasswordHash,
      name: "Khadi India State Emporium",
      role: "RETAILER",
      phone: "+91 98111 22334",
      walletAddress: "0x8626f6940E2eb28930eFb4CeF49B2d1F2C9C1199",
      isVerified: true,
    },
  });

  // 2. Ensure Verified Retailer: Fresh Mart Organics
  const freshMart = await prisma.user.upsert({
    where: { email: "store@freshmart.in" },
    update: {
      name: "Fresh Mart Organics Retail",
      role: "RETAILER",
      phone: "+91 98555 66778",
      isVerified: true,
    },
    create: {
      email: "store@freshmart.in",
      password: demoPasswordHash,
      name: "Fresh Mart Organics Retail",
      role: "RETAILER",
      phone: "+91 98555 66778",
      walletAddress: "0xa06984eae24ea3c28c795b5b94e96929a339326e",
      isVerified: true,
    },
  });

  // 3. Ensure Verified Wholesaler: National Honey Wholesalers
  const wholesaler = await prisma.user.upsert({
    where: { email: "wholesaler@honeychain.in" },
    update: {
      name: "National Honey Wholesalers",
      role: "WHOLESALER",
      phone: "+91 98666 77889",
      isVerified: true,
      walletAddress: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
    },
    create: {
      email: "wholesaler@honeychain.in",
      password: demoPasswordHash,
      name: "National Honey Wholesalers",
      role: "WHOLESALER",
      phone: "+91 98666 77889",
      walletAddress: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
      isVerified: true,
    },
  });

  // 4. Get or reference Beekeeper, Processor, Lab, Distributor
  const beekeeper = await prisma.user.findFirst({ where: { role: "BEEKEEPER" } });
  const processor = await prisma.user.findFirst({ where: { role: "PROCESSOR" } });
  const lab = await prisma.user.findFirst({ where: { role: "LAB" } });
  const distributor = await prisma.user.findFirst({ where: { role: "DISTRIBUTOR" } });
  const hive = await prisma.hive.findFirst();

  if (!beekeeper || !processor || !lab) {
    console.log("Core users missing. Run standard seed first.");
    return;
  }

  // 5. Genuine Batch 1: KVIC Organic Mustard Flower Honey (Retail - Khadi India)
  const batch1Id = "HC-2026-781204";
  const batch1 = await prisma.honeyBatch.upsert({
    where: { batchId: batch1Id },
    update: {
      status: "RETAIL",
      honeyType: "Mustard Flower (Sarson)",
      location: "Regal Building, Connaught Place, New Delhi",
      quantity: 45.0,
      notes: "KVIC Certified Grade A Cold Micro-Filtered Mustard Honey. Bottled in 500g glass jars.",
    },
    create: {
      batchId: batch1Id,
      beekeeperId: beekeeper.id,
      hiveId: hive?.id,
      honeyType: "Mustard Flower (Sarson)",
      quantity: 45.0,
      harvestDate: new Date("2026-08-15"),
      location: "Regal Building, Connaught Place, New Delhi",
      notes: "KVIC Certified Grade A Cold Micro-Filtered Mustard Honey. Bottled in 500g glass jars.",
      metadataHash: "0x3a4b9c8d1e2f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
      blockchainTx: "0x7f8e9d0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e",
      status: "RETAIL",
    },
  });

  // Quality Test for Batch 1
  await prisma.qualityTest.deleteMany({ where: { batchId: batch1.id } });
  await prisma.qualityTest.create({
    data: {
      batchId: batch1.id,
      labId: lab.id,
      moisture: 16.8,
      sucrose: 1.9,
      fructose: 39.4,
      glucose: 34.2,
      hfmContent: 11.5,
      result: "PASSED",
      reportHash: "QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
      reportUrl: "https://ipfs.io/ipfs/QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco",
      testedAt: new Date("2026-08-20"),
    },
  });

  // Supply Chain Events for Batch 1
  await prisma.supplyChainEvent.deleteMany({ where: { batchId: batch1.id } });
  await prisma.supplyChainEvent.createMany({
    data: [
      {
        batchId: batch1.id,
        actorId: beekeeper.id,
        stage: "HARVEST",
        location: "Sonipat Apiary Node, Haryana",
        notes: "Raw comb honey harvested using solar centrifugal extractor.",
        timestamp: new Date("2026-08-15T09:00:00Z"),
      },
      {
        batchId: batch1.id,
        actorId: processor.id,
        stage: "PROCESSING",
        location: "ABC Honey Processing Unit, Sonipat",
        notes: "Moisture reduction (<17%) and cold multi-stage micro-filtration (<45°C).",
        timestamp: new Date("2026-08-17T11:30:00Z"),
      },
      {
        batchId: batch1.id,
        actorId: lab.id,
        stage: "LAB_TESTING",
        location: "National Quality Testing Lab, New Delhi",
        notes: "Complete NMR profiling and C4 isotope testing. Zero adulteration detected.",
        timestamp: new Date("2026-08-20T14:15:00Z"),
      },
      {
        batchId: batch1.id,
        actorId: distributor ? distributor.id : processor.id,
        stage: "DISTRIBUTED",
        location: "Apex Logistics Central Distribution Hub",
        notes: "Dispatched in temperature-controlled transit cartons.",
        timestamp: new Date("2026-08-22T08:00:00Z"),
      },
      {
        batchId: batch1.id,
        actorId: khadiRetailer.id,
        stage: "RETAIL",
        location: "Regal Building, Connaught Place, New Delhi",
        notes: "Accepted and stocked at Khadi India Flagship Store. Available in 500g glass jars.",
        timestamp: new Date("2026-08-24T10:00:00Z"),
      },
    ],
  });

  // 6. Genuine Batch 2: Kashmir Apple Blossom Raw Honey (Retail - Fresh Mart)
  const batch2Id = "HC-2026-559102";
  const batch2 = await prisma.honeyBatch.upsert({
    where: { batchId: batch2Id },
    update: {
      status: "RETAIL",
      honeyType: "Apple Blossom (Shimla / Kashmir)",
      location: "Store 14, Galleria Market, DLF Phase IV, Gurugram",
      quantity: 32.0,
      notes: "Single-origin Apple Blossom honey from Himalayan orchards. Unpasteurized and unfiltered.",
    },
    create: {
      batchId: batch2Id,
      beekeeperId: beekeeper.id,
      hiveId: hive?.id,
      honeyType: "Apple Blossom (Shimla / Kashmir)",
      quantity: 32.0,
      harvestDate: new Date("2026-08-28"),
      location: "Store 14, Galleria Market, DLF Phase IV, Gurugram",
      notes: "Single-origin Apple Blossom honey from Himalayan orchards. Unpasteurized and unfiltered.",
      metadataHash: "0x4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c",
      blockchainTx: "0x8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
      status: "RETAIL",
    },
  });

  await prisma.qualityTest.deleteMany({ where: { batchId: batch2.id } });
  await prisma.qualityTest.create({
    data: {
      batchId: batch2.id,
      labId: lab.id,
      moisture: 16.2,
      sucrose: 1.4,
      fructose: 41.5,
      glucose: 31.8,
      hfmContent: 8.2,
      result: "PASSED",
      reportHash: "QmZtmD2qt8fJpq3CLDH85nMasyDfviLbMGRjQjx8VGWy87",
      reportUrl: "https://ipfs.io/ipfs/QmZtmD2qt8fJpq3CLDH85nMasyDfviLbMGRjQjx8VGWy87",
      testedAt: new Date("2026-09-02"),
    },
  });

  await prisma.supplyChainEvent.deleteMany({ where: { batchId: batch2.id } });
  await prisma.supplyChainEvent.createMany({
    data: [
      {
        batchId: batch2.id,
        actorId: beekeeper.id,
        stage: "HARVEST",
        location: "Shimla Valley Apiary, Himachal Pradesh",
        notes: "Spring Apple Blossom harvest.",
        timestamp: new Date("2026-08-28T07:00:00Z"),
      },
      {
        batchId: batch2.id,
        actorId: processor.id,
        stage: "PROCESSING",
        location: "KVIC Himalayan Honey Center",
        notes: "Centrifuged and bottled under hygienic solar power.",
        timestamp: new Date("2026-08-30T10:00:00Z"),
      },
      {
        batchId: batch2.id,
        actorId: lab.id,
        stage: "LAB_TESTING",
        location: "National Quality Testing Lab",
        notes: "Passed FSSAI & Agmark Special Grade standard.",
        timestamp: new Date("2026-09-02T13:00:00Z"),
      },
      {
        batchId: batch2.id,
        actorId: freshMart.id,
        stage: "RETAIL",
        location: "Store 14, Galleria Market, Gurugram",
        notes: "Received in retail packaging (500g glass jars with scratch-off seals).",
        timestamp: new Date("2026-09-05T11:00:00Z"),
      },
    ],
  });

  // 7. Genuine Batch 3: Bulk Acacia Blossom Honey (Wholesale - National Honey Wholesalers)
  const batch3Id = "HC-2026-892314";
  const batch3 = await prisma.honeyBatch.upsert({
    where: { batchId: batch3Id },
    update: {
      status: "DISTRIBUTED",
      honeyType: "Acacia Blossom (Kikar)",
      location: "Warehouse #4, Sonipat Agro Logistics Park, Haryana",
      quantity: 180.0,
      notes: "Commercial wholesale batch in 20kg food-grade drums or 1kg commercial jars (180 KG total).",
    },
    create: {
      batchId: batch3Id,
      beekeeperId: beekeeper.id,
      hiveId: hive?.id,
      honeyType: "Acacia Blossom (Kikar)",
      quantity: 180.0,
      harvestDate: new Date("2026-08-22"),
      location: "Warehouse #4, Sonipat Agro Logistics Park, Haryana",
      notes: "Commercial wholesale batch in 20kg food-grade drums or 1kg commercial jars (180 KG total).",
      metadataHash: "0x5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d",
      blockchainTx: "0x9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c",
      status: "DISTRIBUTED",
    },
  });

  await prisma.qualityTest.deleteMany({ where: { batchId: batch3.id } });
  await prisma.qualityTest.create({
    data: {
      batchId: batch3.id,
      labId: lab.id,
      moisture: 17.1,
      sucrose: 1.6,
      fructose: 40.8,
      glucose: 33.4,
      hfmContent: 12.0,
      result: "PASSED",
      reportHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      reportUrl: "https://ipfs.io/ipfs/QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      testedAt: new Date("2026-08-27"),
    },
  });

  await prisma.supplyChainEvent.deleteMany({ where: { batchId: batch3.id } });
  await prisma.supplyChainEvent.createMany({
    data: [
      {
        batchId: batch3.id,
        actorId: beekeeper.id,
        stage: "HARVEST",
        location: "Karnal Plains, Haryana",
        notes: "Acacia blossom harvest.",
        timestamp: new Date("2026-08-22T08:30:00Z"),
      },
      {
        batchId: batch3.id,
        actorId: processor.id,
        stage: "PROCESSING",
        location: "ABC Honey Processing Unit",
        notes: "Vacuum micro-filtration & KVIC bulk packaging.",
        timestamp: new Date("2026-08-24T11:00:00Z"),
      },
      {
        batchId: batch3.id,
        actorId: lab.id,
        stage: "LAB_TESTING",
        location: "National Quality Testing Lab",
        notes: "Passed all commercial purity assays.",
        timestamp: new Date("2026-08-27T15:00:00Z"),
      },
      {
        batchId: batch3.id,
        actorId: wholesaler.id,
        stage: "DISTRIBUTED",
        location: "Sonipat Agro Logistics Park, Haryana",
        notes: "Accepted by National Honey Wholesalers for regional wholesale supply.",
        timestamp: new Date("2026-08-29T10:00:00Z"),
      },
    ],
  });

  // 8. Genuine Batch 4: Sundarbans Wild Mangrove Forest Honey (Retail - Khadi India)
  const batch4Id = "HC-2026-921473";
  const batch4 = await prisma.honeyBatch.upsert({
    where: { batchId: batch4Id },
    update: {
      status: "RETAIL",
      honeyType: "Multifloral Forest Blend",
      location: "Regal Building, Connaught Place, New Delhi",
      quantity: 50.0,
      notes: "Rare wild mangrove honey collected by traditional Mouli beekeepers. High antioxidant value.",
    },
    create: {
      batchId: batch4Id,
      beekeeperId: beekeeper.id,
      hiveId: hive?.id,
      honeyType: "Multifloral Forest Blend",
      quantity: 50.0,
      harvestDate: new Date("2026-09-01"),
      location: "Regal Building, Connaught Place, New Delhi",
      notes: "Rare wild mangrove honey collected by traditional Mouli beekeepers. High antioxidant value.",
      metadataHash: "0x6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e",
      blockchainTx: "0x0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d",
      status: "RETAIL",
    },
  });

  await prisma.qualityTest.deleteMany({ where: { batchId: batch4.id } });
  await prisma.qualityTest.create({
    data: {
      batchId: batch4.id,
      labId: lab.id,
      moisture: 18.0,
      sucrose: 2.2,
      fructose: 38.6,
      glucose: 32.9,
      hfmContent: 14.5,
      result: "PASSED",
      reportHash: "QmRAQB6YaCyidP37UdDnjFY5QQuiBrcqdyoW1KsDwUuaGe",
      reportUrl: "https://ipfs.io/ipfs/QmRAQB6YaCyidP37UdDnjFY5QQuiBrcqdyoW1KsDwUuaGe",
      testedAt: new Date("2026-09-06"),
    },
  });

  await prisma.supplyChainEvent.deleteMany({ where: { batchId: batch4.id } });
  await prisma.supplyChainEvent.createMany({
    data: [
      {
        batchId: batch4.id,
        actorId: beekeeper.id,
        stage: "HARVEST",
        location: "Sundarbans Biosphere Reserve, West Bengal",
        notes: "Mouli cooperative wild harvest.",
        timestamp: new Date("2026-09-01T06:00:00Z"),
      },
      {
        batchId: batch4.id,
        actorId: processor.id,
        stage: "PROCESSING",
        location: "KVIC Sundarbans Processing Facility",
        notes: "Cold filtered and sterilized.",
        timestamp: new Date("2026-09-03T11:00:00Z"),
      },
      {
        batchId: batch4.id,
        actorId: lab.id,
        stage: "LAB_TESTING",
        location: "National Quality Testing Lab",
        notes: "Verified authentic wild flora profile.",
        timestamp: new Date("2026-09-06T14:00:00Z"),
      },
      {
        batchId: batch4.id,
        actorId: khadiRetailer.id,
        stage: "RETAIL",
        location: "Regal Building, Connaught Place, New Delhi",
        notes: "Stocked at Khadi India Emporium counter.",
        timestamp: new Date("2026-09-08T10:00:00Z"),
      },
    ],
  });

  // 9. Genuine Batch 5: Muzaffarpur Litchi Blossom Honey (Wholesale - National Honey Wholesalers)
  const batch5Id = "HC-2026-634918";
  const batch5 = await prisma.honeyBatch.upsert({
    where: { batchId: batch5Id },
    update: {
      status: "DISTRIBUTED",
      honeyType: "Litchi Blossom",
      location: "Warehouse #4, Sonipat Agro Logistics Park, Haryana",
      quantity: 120.0,
      notes: "Commercial wholesale batch of fragrant Muzaffarpur Litchi Honey. Packaged for retail packaging distributors.",
    },
    create: {
      batchId: batch5Id,
      beekeeperId: beekeeper.id,
      hiveId: hive?.id,
      honeyType: "Litchi Blossom",
      quantity: 120.0,
      harvestDate: new Date("2026-08-30"),
      location: "Warehouse #4, Sonipat Agro Logistics Park, Haryana",
      notes: "Commercial wholesale batch of fragrant Muzaffarpur Litchi Honey. Packaged for retail packaging distributors.",
      metadataHash: "0x7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f",
      blockchainTx: "0x1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e",
      status: "DISTRIBUTED",
    },
  });

  await prisma.qualityTest.deleteMany({ where: { batchId: batch5.id } });
  await prisma.qualityTest.create({
    data: {
      batchId: batch5.id,
      labId: lab.id,
      moisture: 17.4,
      sucrose: 1.8,
      fructose: 40.1,
      glucose: 32.7,
      hfmContent: 10.8,
      result: "PASSED",
      reportHash: "QmbWqxBEKC3P8tqsKc98xmWNzrzDtRLMiMPL8wBuTGsMnR",
      reportUrl: "https://ipfs.io/ipfs/QmbWqxBEKC3P8tqsKc98xmWNzrzDtRLMiMPL8wBuTGsMnR",
      testedAt: new Date("2026-09-04"),
    },
  });

  await prisma.supplyChainEvent.deleteMany({ where: { batchId: batch5.id } });
  await prisma.supplyChainEvent.createMany({
    data: [
      {
        batchId: batch5.id,
        actorId: beekeeper.id,
        stage: "HARVEST",
        location: "Muzaffarpur Orchard Cluster, Bihar",
        notes: "Seasonal Litchi blossom harvest.",
        timestamp: new Date("2026-08-30T07:30:00Z"),
      },
      {
        batchId: batch5.id,
        actorId: processor.id,
        stage: "PROCESSING",
        location: "ABC Honey Processing Unit",
        notes: "Purified and standardized.",
        timestamp: new Date("2026-09-01T12:00:00Z"),
      },
      {
        batchId: batch5.id,
        actorId: lab.id,
        stage: "LAB_TESTING",
        location: "National Quality Testing Lab",
        notes: "Passed single-flora pollen density assay.",
        timestamp: new Date("2026-09-04T16:00:00Z"),
      },
      {
        batchId: batch5.id,
        actorId: wholesaler.id,
        stage: "DISTRIBUTED",
        location: "Sonipat Agro Logistics Park, Haryana",
        notes: "Stocked by National Honey Wholesalers for bulk delivery.",
        timestamp: new Date("2026-09-07T09:00:00Z"),
      },
    ],
  });

  console.log("✅ Successfully seeded 5 authentic marketplace batches with Wholesalers & Retailers!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
