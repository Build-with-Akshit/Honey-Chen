import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

/**
 * Honey Chain — Dev Super Admin Mutation & Inspection Engine
 * Executes 100% real database operations on PostgreSQL (Supabase) via Prisma.
 */

async function withDbRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 300): Promise<T> {
  let lastError: any;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const isConnectionError =
        err?.message?.includes("Can't reach database server") ||
        err?.message?.includes("Connection refused") ||
        err?.message?.includes("Timed out") ||
        err?.message?.includes("pooler");
      if (i < retries && isConnectionError) {
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export async function getEntityList(entityType: string, search?: string) {
  return withDbRetry(async () => {
    switch (entityType) {
    case "users": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { role: { contains: q, mode: "insensitive" } },
          { phone: { contains: q, mode: "insensitive" } },
        ];
      }
      return prisma.user.findMany({
        where,
        orderBy: { id: "asc" },
        include: {
          _count: {
            select: {
              honeyBatches: true,
              hives: true,
              qualityTests: true,
              supplyEvents: true,
            },
          },
        },
      });
    }

    case "batches": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { batchId: { contains: q, mode: "insensitive" } },
          { honeyType: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
        ];
      }
      return prisma.honeyBatch.findMany({
        where,
        orderBy: { id: "desc" },
        include: {
          beekeeper: { select: { id: true, name: true, role: true, email: true } },
          hive: { select: { id: true, hiveCode: true } },
          qualityTests: { select: { id: true, result: true, moisture: true } },
          _count: { select: { events: true, jarUnits: true, qrScans: true } },
        },
      });
    }

    case "hives": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { hiveCode: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
        ];
      }
      return prisma.hive.findMany({
        where,
        orderBy: { id: "asc" },
        include: {
          beekeeper: { select: { id: true, name: true } },
          cluster: { select: { id: true, name: true, state: true } },
          _count: { select: { sensorReadings: true, honeyBatches: true, aiPredictions: true } },
        },
      });
    }

    case "clusters": {
      return prisma.cluster.findMany({
        orderBy: { id: "asc" },
        include: { _count: { select: { hives: true } } },
      });
    }

    case "qualityTests": {
      return prisma.qualityTest.findMany({
        orderBy: { id: "desc" },
        include: {
          batch: { select: { id: true, batchId: true, honeyType: true } },
          lab: { select: { id: true, name: true } },
        },
      });
    }

    case "events": {
      return prisma.supplyChainEvent.findMany({
        take: 100,
        orderBy: { timestamp: "desc" },
        include: {
          batch: { select: { id: true, batchId: true } },
          actor: { select: { id: true, name: true, role: true } },
        },
      });
    }

    case "jars": {
      return prisma.jarUnit.findMany({
        take: 100,
        orderBy: { id: "desc" },
        include: { batch: { select: { id: true, batchId: true } } },
      });
    }

    case "scans": {
      return prisma.qRScan.findMany({
        take: 100,
        orderBy: { scannedAt: "desc" },
        include: { batch: { select: { id: true, batchId: true, honeyType: true } } },
      });
    }

    case "sensors": {
      return prisma.sensorReading.findMany({
        take: 100,
        orderBy: { timestamp: "desc" },
        include: { hive: { select: { id: true, hiveCode: true } } },
      });
    }

    case "ai": {
      return prisma.aiPrediction.findMany({
        take: 100,
        orderBy: { createdAt: "desc" },
        include: { hive: { select: { id: true, hiveCode: true } } },
      });
    }

    case "lineage": {
      return prisma.lineageNode.findMany({
        take: 100,
        orderBy: { id: "desc" },
        include: {
          batch: { select: { id: true, batchId: true } },
          parent: { select: { id: true, nodeType: true } },
        },
      });
    }

    case "batchHives": {
      return prisma.batchHive.findMany({
        take: 100,
        include: {
          batch: { select: { id: true, batchId: true } },
          hive: { select: { id: true, hiveCode: true } },
        },
      });
    }

    case "feedback": {
      return prisma.alertFeedback.findMany({
        take: 100,
        orderBy: { id: "desc" },
        include: {
          hive: { select: { id: true, hiveCode: true } },
        },
      });
    }

    case "chatSessions": {
      return prisma.aiChatSession.findMany({
        take: 100,
        orderBy: { updatedAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { messages: true } },
        },
      });
    }

    case "encryptedChats": {
      return prisma.aiEncryptedChat.findMany({
        take: 100,
        orderBy: { id: "desc" },
        include: {
          user: { select: { id: true, name: true } },
          session: { select: { id: true, title: true } },
        },
      });
    }

    default:
      throw new Error(`Unsupported entity type: ${entityType}`);
    }
  });
}

export async function updateEntityRecord(entityType: string, id: number, data: any) {
  switch (entityType) {
    case "users": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData._count;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      if (updateData.password && typeof updateData.password === "string" && updateData.password.trim() !== "") {
        updateData.password = await bcrypt.hash(updateData.password.trim(), 12);
      } else {
        delete updateData.password;
      }

      return prisma.user.update({
        where: { id },
        data: updateData,
      });
    }

    case "batches": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.beekeeper;
      delete updateData.hive;
      delete updateData.qualityTests;
      delete updateData._count;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      if (updateData.quantity !== undefined && updateData.quantity !== null) {
        updateData.quantity = Number(updateData.quantity);
      }
      if (updateData.beekeeperId !== undefined && updateData.beekeeperId !== null) {
        updateData.beekeeperId = updateData.beekeeperId ? Number(updateData.beekeeperId) : null;
      }
      if (updateData.hiveId !== undefined && updateData.hiveId !== null) {
        updateData.hiveId = updateData.hiveId ? Number(updateData.hiveId) : null;
      }

      return prisma.honeyBatch.update({
        where: { id },
        data: updateData,
      });
    }

    case "hives": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.beekeeper;
      delete updateData.cluster;
      delete updateData._count;
      delete updateData.createdAt;

      if (updateData.beekeeperId !== undefined) {
        updateData.beekeeperId = updateData.beekeeperId ? Number(updateData.beekeeperId) : null;
      }
      if (updateData.clusterId !== undefined) {
        updateData.clusterId = updateData.clusterId ? Number(updateData.clusterId) : null;
      }

      return prisma.hive.update({
        where: { id },
        data: updateData,
      });
    }

    case "clusters": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData._count;
      delete updateData.createdAt;

      if (updateData.totalBeekeepers !== undefined) updateData.totalBeekeepers = Number(updateData.totalBeekeepers);
      if (updateData.totalHives !== undefined) updateData.totalHives = Number(updateData.totalHives);

      return prisma.cluster.update({
        where: { id },
        data: updateData,
      });
    }

    case "qualityTests": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.batch;
      delete updateData.lab;
      delete updateData.testedAt;

      return prisma.qualityTest.update({
        where: { id },
        data: updateData,
      });
    }

    case "events": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.batch;
      delete updateData.actor;
      delete updateData.timestamp;

      return prisma.supplyChainEvent.update({
        where: { id },
        data: updateData,
      });
    }

    case "jars": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.batch;
      delete updateData.createdAt;
      if (updateData.scannedCount !== undefined) updateData.scannedCount = Number(updateData.scannedCount);

      return prisma.jarUnit.update({
        where: { id },
        data: updateData,
      });
    }

    case "sensors": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.hive;
      delete updateData.timestamp;

      return prisma.sensorReading.update({
        where: { id },
        data: updateData,
      });
    }

    case "ai": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.hive;
      delete updateData.createdAt;
      if (updateData.healthScore !== undefined) updateData.healthScore = Number(updateData.healthScore);

      return prisma.aiPrediction.update({
        where: { id },
        data: updateData,
      });
    }

    default:
      throw new Error(`Unsupported entity type: ${entityType}`);
  }
}

export async function deleteEntityRecord(entityType: string, id: number) {
  switch (entityType) {
    case "users": {
      // Cascading unlink
      await prisma.hive.updateMany({ where: { beekeeperId: id }, data: { beekeeperId: null } });
      await prisma.honeyBatch.updateMany({ where: { beekeeperId: id }, data: { beekeeperId: null } });
      await prisma.supplyChainEvent.deleteMany({ where: { actorId: id } });
      await prisma.qualityTest.deleteMany({ where: { labId: id } });
      await prisma.aiEncryptedChat.deleteMany({ where: { userId: id } });
      await prisma.aiChatSession.deleteMany({ where: { userId: id } });
      return prisma.user.delete({ where: { id } });
    }

    case "batches": {
      await prisma.jarUnit.deleteMany({ where: { batchId: id } });
      await prisma.lineageNode.deleteMany({ where: { batchId: id } });
      await prisma.batchHive.deleteMany({ where: { batchId: id } });
      await prisma.qRScan.deleteMany({ where: { batchId: id } });
      await prisma.qualityTest.deleteMany({ where: { batchId: id } });
      await prisma.supplyChainEvent.deleteMany({ where: { batchId: id } });
      return prisma.honeyBatch.delete({ where: { id } });
    }

    case "hives": {
      await prisma.batchHive.deleteMany({ where: { hiveId: id } });
      await prisma.aiPrediction.deleteMany({ where: { hiveId: id } });
      await prisma.sensorReading.deleteMany({ where: { hiveId: id } });
      await prisma.alertFeedback.deleteMany({ where: { hiveId: id } });
      await prisma.honeyBatch.updateMany({ where: { hiveId: id }, data: { hiveId: null } });
      return prisma.hive.delete({ where: { id } });
    }

    case "clusters": {
      await prisma.hive.updateMany({ where: { clusterId: id }, data: { clusterId: null } });
      return prisma.cluster.delete({ where: { id } });
    }

    case "qualityTests": {
      return prisma.qualityTest.delete({ where: { id } });
    }

    case "events": {
      return prisma.supplyChainEvent.delete({ where: { id } });
    }

    case "jars": {
      return prisma.jarUnit.delete({ where: { id } });
    }

    case "scans": {
      return prisma.qRScan.delete({ where: { id } });
    }

    case "sensors": {
      return prisma.sensorReading.delete({ where: { id } });
    }

    case "ai": {
      return prisma.aiPrediction.delete({ where: { id } });
    }

    default:
      throw new Error(`Unsupported entity type: ${entityType}`);
  }
}

/**
 * Safely detach/unlink a batch from any on-chain references without attempting
 * to delete immutable blocks from Ethereum nodes.
 */
export async function unlinkBatchBlockchainReference(batchIdentifier: string | number) {
  const batch = await prisma.honeyBatch.findFirst({
    where: {
      OR: [
        { id: typeof batchIdentifier === "number" ? batchIdentifier : undefined },
        { batchId: String(batchIdentifier) },
      ],
    },
  });

  if (!batch) {
    throw new Error(`Batch not found: ${batchIdentifier}`);
  }

  // 1. Clear on-chain tx & metadata hash on the batch record
  const updatedBatch = await prisma.honeyBatch.update({
    where: { id: batch.id },
    data: {
      blockchainTx: null,
      metadataHash: null,
      status: batch.status === "FLAGGED" ? "HARVESTED" : batch.status,
    },
  });

  // 2. Clear blocking tx hashes from related supply chain events
  await prisma.supplyChainEvent.updateMany({
    where: { batchId: batch.id, txHash: { not: null } },
    data: { txHash: null },
  });

  return {
    success: true,
    batchId: updatedBatch.batchId,
    previousTx: batch.blockchainTx,
    message: `Blockchain reference successfully unlinked. Batch ${updatedBatch.batchId} can now be re-anchored or edited freely without transaction conflicts.`,
  };
}
