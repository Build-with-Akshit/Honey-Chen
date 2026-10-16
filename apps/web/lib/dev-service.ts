import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { formatPhoneDisplay, isValidIndianMobile } from "@/lib/phone";
import { syncParticipantRoleOnChain } from "@/lib/blockchain";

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

export async function getEntityList(entityType: string, search?: string, limit?: number) {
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
          { walletAddress: { contains: q, mode: "insensitive" } },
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
          _count: { select: { events: true, bottleUnits: true, qrScans: true } },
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
      const clusters = await prisma.cluster.findMany({
        orderBy: { id: "asc" },
        include: {
          hives: {
            where: { status: { not: "DELETED" } },
            select: { beekeeperId: true },
          },
          _count: {
            select: {
              hives: { where: { status: { not: "DELETED" } } },
            },
          },
        },
      });

      return clusters.map((cluster) => {
        const liveHives = cluster._count.hives;
        const beekeeperIds = new Set(
          cluster.hives.map((h) => h.beekeeperId).filter((id): id is number => typeof id === "number" && id > 0)
        );
        const liveBeekeepers = beekeeperIds.size;
        return {
          ...cluster,
          totalHives: liveHives,
          totalBeekeepers: liveBeekeepers,
        };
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
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { stage: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { batch: { batchId: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.supplyChainEvent.findMany({
        where,
        take: limit,
        orderBy: { timestamp: "desc" },
        include: {
          batch: { select: { id: true, batchId: true } },
          actor: { select: { id: true, name: true, role: true } },
        },
      });
    }

    case "jars":
    case "bottles": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { serial: { contains: q, mode: "insensitive" } },
          { status: { contains: q, mode: "insensitive" } },
          { batch: { batchId: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.bottleUnit.findMany({
        where,
        take: limit,
        orderBy: { id: "desc" },
        include: { batch: { select: { id: true, batchId: true } } },
      });
    }

    case "scans": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { ipAddress: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { batch: { batchId: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.qRScan.findMany({
        where,
        take: limit,
        orderBy: { scannedAt: "desc" },
        include: { batch: { select: { id: true, batchId: true, honeyType: true } } },
      });
    }

    case "sensors": {
      const searchTrim = search?.trim();
      if (searchTrim) {
        return prisma.$queryRawUnsafe(`
          SELECT 
            sr.id,
            sr.hive_id as "hiveId",
            sr.temperature::float as "temperature",
            sr.humidity::float as "humidity",
            sr.weight::float as "weight",
            sr.bee_activity::float as "beeActivity",
            sr.battery::float as "battery",
            sr.timestamp,
            COALESCE(sr.buffer_index, 0) as "bufferIndex",
            COALESCE(sr.network_status, 'ONLINE') as "networkStatus",
            json_build_object('id', h.id, 'hiveCode', h.hive_code) as "hive"
          FROM sensor_readings sr
          LEFT JOIN hives h ON sr.hive_id = h.id
          WHERE h.hive_code ILIKE $1
          ORDER BY sr.timestamp DESC
          LIMIT $2;
        `, `%${searchTrim}%`, limit);
      }
      return prisma.$queryRawUnsafe(`
        SELECT 
          sr.id,
          sr.hive_id as "hiveId",
          sr.temperature::float as "temperature",
          sr.humidity::float as "humidity",
          sr.weight::float as "weight",
          sr.bee_activity::float as "beeActivity",
          sr.battery::float as "battery",
          sr.timestamp,
          COALESCE(sr.buffer_index, 0) as "bufferIndex",
          COALESCE(sr.network_status, 'ONLINE') as "networkStatus",
          json_build_object('id', h.id, 'hiveCode', h.hive_code) as "hive"
        FROM sensor_readings sr
        LEFT JOIN hives h ON sr.hive_id = h.id
        ORDER BY sr.timestamp DESC
        LIMIT $1;
      `, limit);
    }

    case "ai": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { riskLevel: { contains: q, mode: "insensitive" } },
          { hive: { hiveCode: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.aiPrediction.findMany({
        where,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { hive: { select: { id: true, hiveCode: true } } },
      });
    }

    case "lineage": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { nodeType: { contains: q, mode: "insensitive" } },
          { bottleSerial: { contains: q, mode: "insensitive" } },
          { batch: { batchId: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.lineageNode.findMany({
        where,
        take: limit,
        orderBy: { id: "desc" },
        include: {
          batch: { select: { id: true, batchId: true } },
          parent: { select: { id: true, nodeType: true } },
        },
      });
    }

    case "batchHives": {
      return prisma.batchHive.findMany({
        take: limit,
        include: {
          batch: { select: { id: true, batchId: true } },
          hive: { select: { id: true, hiveCode: true } },
        },
      });
    }

    case "feedback": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { alertKey: { contains: q, mode: "insensitive" } },
          { outcome: { contains: q, mode: "insensitive" } },
          { hive: { hiveCode: { contains: q, mode: "insensitive" } } },
        ];
      }
      return prisma.alertFeedback.findMany({
        where,
        take: limit,
        orderBy: { id: "desc" },
        include: {
          hive: { select: { id: true, hiveCode: true } },
        },
      });
    }

    case "chatSessions": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { title: { contains: q, mode: "insensitive" } },
          { hiveCode: { contains: q, mode: "insensitive" } },
        ];
      }
      return prisma.aiChatSession.findMany({
        where,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: {
          user: { select: { id: true, name: true, email: true } },
          _count: { select: { messages: true } },
        },
      });
    }

    case "encryptedChats": {
      const where: any = {};
      if (search?.trim()) {
        const q = search.trim();
        where.OR = [
          { hiveCode: { contains: q, mode: "insensitive" } },
          { role: { contains: q, mode: "insensitive" } },
        ];
      }
      return prisma.aiEncryptedChat.findMany({
        where,
        take: limit,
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

      // Handle password update
      const rawPassword = updateData.newPassword !== undefined ? updateData.newPassword : updateData.password;
      if (rawPassword && typeof rawPassword === "string" && rawPassword.trim() !== "") {
        const trimmed = rawPassword.trim();
        // If it's already a 60-character bcrypt hash, keep it; otherwise hash it
        if ((trimmed.startsWith("$2a$") || trimmed.startsWith("$2b$")) && trimmed.length === 60) {
          updateData.password = trimmed;
        } else {
          updateData.password = await bcrypt.hash(trimmed, 12);
        }
      } else {
        delete updateData.password;
      }
      delete updateData.newPassword;

      // Handle phone update
      if (updateData.phone !== undefined) {
        if (!updateData.phone || typeof updateData.phone !== "string" || updateData.phone.trim() === "") {
          updateData.phone = null;
        } else {
          const trimmed = updateData.phone.trim();
          if (!isValidIndianMobile(trimmed)) {
            throw new Error("Invalid mobile number. Must be a valid 10-digit number in +91 XXXXX XXXXX format.");
          }
          updateData.phone = formatPhoneDisplay(trimmed);
        }
      }

      // Handle wallet address update
      if (updateData.walletAddress !== undefined) {
        if (!updateData.walletAddress || typeof updateData.walletAddress !== "string" || updateData.walletAddress.trim() === "") {
          updateData.walletAddress = null;
        } else {
          updateData.walletAddress = updateData.walletAddress.trim();
        }
      }

      const existingUser = await prisma.user.findUnique({
        where: { id },
        select: { id: true, name: true, role: true, walletAddress: true },
      });

      const updated = await prisma.user.update({
        where: { id },
        data: updateData,
      });

      // Automatically sync on-chain role in background if user has a wallet address and role
      if (updated.walletAddress && updated.role) {
        const oldRole = existingUser?.role;
        syncParticipantRoleOnChain({
          walletAddress: updated.walletAddress,
          role: updated.role,
          name: updated.name,
          oldRole: oldRole && oldRole !== updated.role ? oldRole : undefined,
          waitForConfirmation: false,
        }).then((res) => {
          if (res.txHash) {
            console.log(`[dev-service] Auto-synced on-chain role for User #${id}: Tx ${res.txHash}`);
          }
        }).catch((err) => {
          console.error(`[dev-service] Auto-sync on-chain role error for User #${id}:`, err);
        });
      }

      return updated;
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

    case "jars":
    case "bottles": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.batch;
      delete updateData.createdAt;
      if (updateData.scannedCount !== undefined) updateData.scannedCount = Number(updateData.scannedCount);

      return prisma.bottleUnit.update({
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
        where: { id: Number(id) },
        data: updateData,
      });
    }

    case "lineage": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.batch;
      delete updateData.parent;
      delete updateData.children;
      delete updateData.createdAt;

      return prisma.lineageNode.update({
        where: { id: Number(id) },
        data: updateData,
      });
    }

    case "batchHives": {
      const updateData: any = { ...data };
      delete updateData.batch;
      delete updateData.hive;
      const bId = Number(data.batchId || id);
      const hId = Number(data.hiveId);
      if (updateData.weightKg !== undefined) updateData.weightKg = Number(updateData.weightKg);

      return prisma.batchHive.update({
        where: { batchId_hiveId: { batchId: bId, hiveId: hId } },
        data: { weightKg: updateData.weightKg },
      });
    }

    case "feedback": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.hive;
      delete updateData.createdAt;

      return prisma.alertFeedback.update({
        where: { id: Number(id) },
        data: updateData,
      });
    }

    case "chatSessions": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.user;
      delete updateData.messages;
      delete updateData._count;
      delete updateData.createdAt;
      delete updateData.updatedAt;

      return prisma.aiChatSession.update({
        where: { id: String(id) },
        data: updateData,
      });
    }

    case "encryptedChats": {
      const updateData: any = { ...data };
      delete updateData.id;
      delete updateData.user;
      delete updateData.session;
      delete updateData.createdAt;

      return prisma.aiEncryptedChat.update({
        where: { id: Number(id) },
        data: updateData,
      });
    }

    default:
      throw new Error(`Unsupported entity type: ${entityType}`);
  }
}

export async function deleteEntityRecord(entityType: string, id: number | string) {
  switch (entityType) {
    case "users": {
      const numId = Number(id);
      await prisma.hive.updateMany({ where: { beekeeperId: numId }, data: { beekeeperId: null } });
      await prisma.honeyBatch.updateMany({ where: { beekeeperId: numId }, data: { beekeeperId: null } });
      await prisma.supplyChainEvent.deleteMany({ where: { actorId: numId } });
      await prisma.qualityTest.deleteMany({ where: { labId: numId } });
      await prisma.aiEncryptedChat.deleteMany({ where: { userId: numId } });
      await prisma.aiChatSession.deleteMany({ where: { userId: numId } });
      return prisma.user.delete({ where: { id: numId } });
    }

    case "batches": {
      const numId = Number(id);
      await prisma.bottleUnit.deleteMany({ where: { batchId: numId } });
      await prisma.lineageNode.deleteMany({ where: { batchId: numId } });
      await prisma.batchHive.deleteMany({ where: { batchId: numId } });
      await prisma.qRScan.deleteMany({ where: { batchId: numId } });
      await prisma.qualityTest.deleteMany({ where: { batchId: numId } });
      await prisma.supplyChainEvent.deleteMany({ where: { batchId: numId } });
      try {
        return await prisma.honeyBatch.delete({ where: { id: numId } });
      } catch (err: any) {
        if (err?.code === "P2025") {
          return { id: numId, deleted: true, note: "Batch already deleted." };
        }
        throw err;
      }
    }

    case "hives": {
      const numId = Number(id);
      await prisma.batchHive.deleteMany({ where: { hiveId: numId } });
      await prisma.aiPrediction.deleteMany({ where: { hiveId: numId } });
      await prisma.sensorReading.deleteMany({ where: { hiveId: numId } });
      await prisma.alertFeedback.deleteMany({ where: { hiveId: numId } });
      await prisma.honeyBatch.updateMany({ where: { hiveId: numId }, data: { hiveId: null } });
      return prisma.hive.delete({ where: { id: numId } });
    }

    case "clusters": {
      const numId = Number(id);
      await prisma.hive.updateMany({ where: { clusterId: numId }, data: { clusterId: null } });
      return prisma.cluster.delete({ where: { id: numId } });
    }

    case "qualityTests": {
      return prisma.qualityTest.delete({ where: { id: Number(id) } });
    }

    case "events": {
      return prisma.supplyChainEvent.delete({ where: { id: Number(id) } });
    }

    case "jars":
    case "bottles": {
      return prisma.bottleUnit.delete({ where: { id: Number(id) } });
    }

    case "scans": {
      return prisma.qRScan.delete({ where: { id: Number(id) } });
    }

    case "sensors": {
      return prisma.sensorReading.delete({ where: { id: Number(id) } });
    }

    case "ai": {
      return prisma.aiPrediction.delete({ where: { id: Number(id) } });
    }

    case "lineage": {
      return prisma.lineageNode.delete({ where: { id: Number(id) } });
    }

    case "batchHives": {
      const idStr = String(id);
      const [b, h] = idStr.includes("_") ? idStr.split("_").map(Number) : [Number(id), 0];
      return prisma.batchHive.deleteMany({ where: { batchId: b, hiveId: h || undefined } });
    }

    case "feedback": {
      return prisma.alertFeedback.delete({ where: { id: Number(id) } });
    }

    case "chatSessions": {
      return prisma.aiChatSession.delete({ where: { id: String(id) } });
    }

    case "encryptedChats": {
      return prisma.aiEncryptedChat.delete({ where: { id: Number(id) } });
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
