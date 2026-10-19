import { prisma } from "@/lib/prisma";
import { isBlockchainReachable, syncParticipantRoleOnChain } from "@/lib/blockchain";
import { CONTRACT_ADDRESS, NETWORK_CONFIG, BATCH_STATUS_MAP, SUPPLY_CHAIN_STAGE_MAP } from "@/lib/contracts";

/**
 * Server-side Admin Service for HoneyChain Control Tower.
 * Queries 100% real data directly from PostgreSQL (Prisma) and live blockchain contract.
 */

// In-memory cache buffers for rapid multi-tab switching in Admin Console
let _overviewCache: { time: number; data: any } | null = null;
let _verificationsCache: { time: number; data: any } | null = null;
let _iotCache: { time: number; data: any } | null = null;
let _qrCache: { time: number; data: any } | null = null;
const _batchesCache = new Map<string, { time: number; data: any }>();
const _orgsCache = new Map<string, { time: number; data: any }>();

export async function getAdminOverviewStats(force = false) {
  if (!force && _overviewCache && Date.now() - _overviewCache.time < 10_000) {
    return _overviewCache.data;
  }

  // Execute all independent database queries and blockchain probe CONCURRENTLY in parallel
  const [
    roleGroups,
    activeHivesCount,
    totalClustersCount,
    totalBatches,
    batchStatusGroups,
    verifiedQualityCount,
    qtyAgg,
    totalQrScans,
    totalBottles,
    unverifiedUsersCount,
    recentEvents,
    blockchainReachable,
  ] = await Promise.all([
    prisma.user.groupBy({
      by: ["role"],
      _count: { id: true },
    }),
    prisma.hive.count({ where: { status: "ACTIVE" } }),
    prisma.cluster.count(),
    prisma.honeyBatch.count(),
    prisma.honeyBatch.groupBy({
      by: ["status"],
      _count: { id: true },
    }),
    prisma.qualityTest.count({
      where: { result: { in: ["PASSED", "PASS"] } },
    }),
    prisma.honeyBatch.aggregate({
      _sum: { quantity: true },
    }),
    prisma.qRScan.count(),
    prisma.bottleUnit.count(),
    prisma.user.count({ where: { isVerified: false, role: { not: "ADMIN" } } }),
    prisma.supplyChainEvent.findMany({
      take: 8,
      orderBy: { timestamp: "desc" },
      include: {
        actor: { select: { name: true, role: true } },
        batch: { select: { batchId: true, honeyType: true, quantity: true } },
      },
    }),
    isBlockchainReachable().catch(() => false),
  ]);

  const roleCounts: Record<string, number> = {
    BEEKEEPER: 0,
    PROCESSOR: 0,
    LAB: 0,
    DISTRIBUTOR: 0,
    WHOLESALER: 0,
    RETAILER: 0,
  };

  let totalOrganizations = 0;
  for (const group of roleGroups) {
    if (group.role !== "ADMIN") {
      roleCounts[group.role] = group._count.id;
      totalOrganizations += group._count.id;
    }
  }

  const stageCounts = {
    HARVESTED: 0,
    PROCESSING: 0,
    LAB_TESTING: verifiedQualityCount,
    DISTRIBUTED: 0,
    RETAIL: 0,
    COMPLETED: 0,
    FLAGGED: 0,
  };

  for (const group of batchStatusGroups) {
    const s = group.status?.toUpperCase() || "HARVESTED";
    if (s in stageCounts) {
      (stageCounts as any)[s] = group._count.id;
    } else {
      stageCounts.HARVESTED += group._count.id;
    }
  }

  const totalHoneyKg = Number(qtyAgg._sum.quantity || 0);
  const totalHoneyTons = (totalHoneyKg / 1000).toFixed(2);
  const totalJars = totalBottles;

  const result = {
    overview: {
      totalOrganizations,
      roleCounts,
      activeHives: activeHivesCount,
      totalClusters: totalClustersCount,
      totalBatches,
      totalHoneyKg,
      totalHoneyTons,
      totalQrScans,
      totalBottles,
      totalJars,
      unverifiedUsersCount,
      stageCounts,
      blockchainReachable,
      contractAddress: CONTRACT_ADDRESS,
      network: NETWORK_CONFIG.networkName,
    },
    recentEvents: recentEvents.map((evt) => ({
      id: evt.id,
      stage: evt.stage,
      actorName: evt.actor?.name || "System Actor",
      actorRole: evt.actor?.role || "STAKEHOLDER",
      batchId: evt.batch?.batchId || "UNKNOWN",
      honeyType: evt.batch?.honeyType || "Natural Honey",
      quantity: evt.batch?.quantity ? `${evt.batch.quantity} KG` : null,
      location: evt.location,
      txHash: evt.txHash,
      timestamp: evt.timestamp,
    })),
  };

  _overviewCache = { time: Date.now(), data: result };
  return result;
}

export async function getAdminOrganizations(roleFilter?: string) {
  const where: any = { role: { not: "ADMIN" } };
  if (roleFilter && roleFilter !== "ALL") {
    where.role = roleFilter.toUpperCase();
  }

  const users = await prisma.user.findMany({
    where,
    orderBy: [{ role: "asc" }, { id: "asc" }],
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

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    isVerified: u.isVerified,
    walletAddress: u.walletAddress,
    createdAt: u.createdAt,
    batchesHandled: u.role === "BEEKEEPER" ? u._count.honeyBatches : u._count.supplyEvents,
    supplyEventsCount: u._count.supplyEvents,
    hivesCount: u._count.hives,
    testsConducted: u._count.qualityTests,
  }));
}

export async function getAdminBatches(params?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, params?.page || 1);
  const limit = Math.min(100, params?.limit || 25);
  const skip = (page - 1) * limit;

  const where: any = {};

  if (params?.status && params.status !== "ALL") {
    where.status = params.status.toUpperCase();
  }

  if (params?.search) {
    const q = params.search.trim();
    where.OR = [
      { batchId: { contains: q, mode: "insensitive" } },
      { honeyType: { contains: q, mode: "insensitive" } },
      { location: { contains: q, mode: "insensitive" } },
      { beekeeper: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [totalCount, batches] = await Promise.all([
    prisma.honeyBatch.count({ where }),
    prisma.honeyBatch.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        beekeeper: { select: { id: true, name: true, email: true, walletAddress: true } },
        hive: { select: { id: true, hiveCode: true, location: true, cluster: { select: { name: true, state: true } } } },
        events: {
          orderBy: { timestamp: "asc" },
          include: { actor: { select: { id: true, name: true, role: true } } },
        },
        qualityTests: {
          orderBy: { testedAt: "desc" },
          take: 1,
          include: { lab: { select: { id: true, name: true } } },
        },
        _count: {
          select: {
            qrScans: true,
            bottleUnits: true,
            lineageNodes: true,
          },
        },
      },
    }),
  ]);

  return {
    totalCount,
    page,
    limit,
    totalPages: Math.ceil(totalCount / limit),
    batches: batches.map((b) => {
      const qualityTest = b.qualityTests[0] || null;
      return {
        id: b.id,
        batchId: b.batchId,
        status: b.status,
        quantityKg: Number(b.quantity || 0),
        honeyType: b.honeyType || "Natural Honey",
        harvestDate: b.harvestDate,
        location: b.location,
        metadataHash: b.metadataHash,
        blockchainTx: b.blockchainTx,
        beekeeper: b.beekeeper,
        hive: b.hive,
        qrScansCount: b._count.qrScans,
        bottlesCount: b._count.bottleUnits,
        jarsCount: b._count.bottleUnits,
        qualityTest: qualityTest
          ? {
              result: qualityTest.result,
              moisture: qualityTest.moisture ? `${qualityTest.moisture}%` : null,
              sucrose: qualityTest.sucrose ? `${qualityTest.sucrose}%` : null,
              hfmContent: qualityTest.hfmContent ? `${qualityTest.hfmContent} mg/kg` : null,
              reportHash: qualityTest.reportHash,
              reportUrl: qualityTest.reportUrl,
              testedAt: qualityTest.testedAt,
              labName: qualityTest.lab?.name || "Accredited Quality Testing Lab",
            }
          : null,
        events: b.events.map((e) => ({
          id: e.id,
          stage: e.stage,
          actorName: e.actor?.name || "System",
          actorRole: e.actor?.role || "STAKEHOLDER",
          location: e.location,
          notes: e.notes,
          txHash: e.txHash,
          timestamp: e.timestamp,
        })),
      };
    }),
  };
}

export async function getAdminQRAnalytics() {
  const [
    totalScans,
    scans,
    jarCloneStats,
    totalFlaggedJars,
    topBatchesGrouped,
    locationGroups,
    gpsVerifiedScans,
  ] = await Promise.all([
    prisma.qRScan.count(),
    prisma.qRScan.findMany({
      take: 100,
      orderBy: { scannedAt: "desc" },
      include: {
        batch: { select: { batchId: true, honeyType: true, location: true } },
      },
    }),
    prisma.bottleUnit.findMany({
      where: {
        OR: [
          { scannedCount: { gt: 1 } },
          { status: "FLAGGED" },
        ],
      },
      take: 20,
      include: {
        batch: { select: { batchId: true, honeyType: true } },
      },
    }),
    prisma.bottleUnit.count({
      where: {
        OR: [
          { scannedCount: { gt: 1 } },
          { status: "FLAGGED" },
        ],
      },
    }),
    // Full DB SQL GROUP BY across the ENTIRE qRScan table
    prisma.qRScan.groupBy({
      by: ["batchId"],
      where: {
        batchId: { not: null },
      },
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: "desc",
        },
      },
      take: 5,
    }),
    // Full DB distinct locations across the country
    prisma.qRScan.groupBy({
      by: ["location"],
      where: {
        location: { not: null },
      },
    }),
    // Full DB count of GPS / verified telemetry scans
    prisma.qRScan.count({
      where: {
        location: { not: null },
        NOT: [
          { location: { contains: "Unknown" } },
          { location: { contains: "Undisclosed" } },
        ],
      },
    }),
  ]);

  // Resolve batch foreign keys to batchId strings
  const batchIntIds = topBatchesGrouped
    .map((g) => g.batchId)
    .filter((id): id is number => id !== null);

  const batches = batchIntIds.length > 0
    ? await prisma.honeyBatch.findMany({
        where: { id: { in: batchIntIds } },
        select: { id: true, batchId: true },
      })
    : [];

  const batchMap = new Map(batches.map((b) => [b.id, b.batchId]));

  const topBatchesByScans = topBatchesGrouped.map((g) => ({
    batchId: (g.batchId ? batchMap.get(g.batchId) : null) || `Batch #${g.batchId}`,
    count: g._count.id,
  }));

  const uniqueLocationsCount = locationGroups.filter((g) => {
    const loc = g.location?.trim();
    return loc && !loc.includes("Unknown") && !loc.includes("Undisclosed");
  }).length;

  // Dynamic authenticity rate calculated strictly from real scanned data and counterfeit anomalies
  const authenticityRate =
    totalScans > 0
      ? `${Math.max(0, Math.min(100, ((totalScans - totalFlaggedJars) / totalScans) * 100)).toFixed(1)}%`
      : "100%";

  return {
    totalScans,
    authenticityRate,
    gpsVerifiedScans,
    uniqueLocationsCount,
    recentScans: scans.map((s) => ({
      id: s.id,
      batchId: s.batch?.batchId || "UNKNOWN",
      honeyType: s.batch?.honeyType || "Natural Honey",
      ipAddress: s.ipAddress || "Direct Scan",
      location: s.location || "Undisclosed Location",
      userAgent: s.userAgent || "Browser Client",
      scannedAt: s.scannedAt,
    })),
    flaggedOrRepeatedBottles: jarCloneStats.map((j) => ({
      id: j.id,
      batchId: j.batch?.batchId || "UNKNOWN",
      serial: j.serial,
      status: j.status,
      scannedCount: j.scannedCount,
      lastScannedAt: j.lastScannedAt,
    })),
    flaggedOrRepeatedJars: jarCloneStats.map((j) => ({
      id: j.id,
      batchId: j.batch?.batchId || "UNKNOWN",
      serial: j.serial,
      status: j.status,
      scannedCount: j.scannedCount,
      lastScannedAt: j.lastScannedAt,
    })),
    topBatchesByScans,
  };
}

export async function getAdminIoTMonitoring(force = false) {
  if (!force && _iotCache && Date.now() - _iotCache.time < 4_000) {
    return _iotCache.data;
  }

  const [hives, totalAiPredictions] = await Promise.all([
    prisma.hive.findMany({
      include: {
        cluster: { select: { name: true, state: true } },
        beekeeper: { select: { name: true, phone: true } },
        sensorReadings: {
          orderBy: { timestamp: "desc" },
          take: 1,
        },
        aiPredictions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        _count: {
          select: { sensorReadings: true, honeyBatches: true },
        },
      },
      orderBy: { hiveCode: "asc" },
    }),
    prisma.aiPrediction.count(),
  ]);

  const totalHives = hives.length;
  let activeHives = 0;
  let totalHealth = 0;
  let hivesWithHealthCount = 0;

  const hiveList = hives.map((h) => {
    const latestReading = h.sensorReadings[0] || null;
    const latestAI = h.aiPredictions[0] || null;
    const isOnline = h.status === "ACTIVE";
    if (isOnline) activeHives++;
    const health = latestAI?.healthScore ?? null;
    if (health !== null) {
      totalHealth += health;
      hivesWithHealthCount++;
    }

    return {
      id: h.id,
      hiveCode: h.hiveCode,
      location: h.location,
      clusterName: h.cluster?.name || "KVIC Cluster",
      clusterState: h.cluster?.state || "India",
      beekeeperName: h.beekeeper?.name || "KVIC Beekeeper",
      status: h.status,
      beeColonyType: h.beeColonyType,
      temperature: latestReading?.temperature ? Number(latestReading.temperature) : null,
      humidity: latestReading?.humidity ? Number(latestReading.humidity) : null,
      weightKg: latestReading?.weight ? Number(latestReading.weight) : null,
      battery: latestReading?.battery ? Number(latestReading.battery) : null,
      beeActivity: latestReading?.beeActivity ? Number(latestReading.beeActivity) : null,
      latestReadingAt: latestReading?.timestamp || null,
      healthScore: health,
      riskLevel: latestAI?.riskLevel || (health !== null ? (health < 70 ? "HIGH" : health < 85 ? "MODERATE" : "LOW") : "NO_DATA"),
      recommendation: latestAI?.recommendation || (health !== null ? "Colony telemetry monitored." : "No sensor or AI prediction records yet."),
    };
  });

  const avgHealthScore = hivesWithHealthCount > 0 ? Math.round(totalHealth / hivesWithHealthCount) : null;

  const result = {
    summary: {
      totalHives,
      activeHives,
      offlineHives: totalHives - activeHives,
      avgHealthScore,
      totalAiPredictions,
      aiModelStatus: totalAiPredictions > 0 ? "Active" : totalHives > 0 ? "Standby" : "No Hives",
    },
    hives: hiveList,
  };

  _iotCache = { time: Date.now(), data: result };
  return result;
}

export async function getAdminVerificationsQueue(force = false) {
  if (!force && _verificationsCache && Date.now() - _verificationsCache.time < 10_000) {
    return _verificationsCache.data;
  }

  const [pendingUsers, verifiedUsers] = await Promise.all([
    prisma.user.findMany({
      where: { isVerified: false, role: { not: "ADMIN" } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        walletAddress: true,
        createdAt: true,
      },
    }),
    prisma.user.findMany({
      where: { isVerified: true, role: { not: "ADMIN" } },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        walletAddress: true,
        createdAt: true,
      },
    }),
  ]);

  const result = {
    pendingCount: pendingUsers.length,
    pending: pendingUsers,
    verified: verifiedUsers,
  };

  _verificationsCache = { time: Date.now(), data: result };
  return result;
}

export async function setUserVerificationStatus(userId: number, isVerified: boolean) {
  _verificationsCache = null;
  _overviewCache = null;

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isVerified },
  });

  if (isVerified && updated.walletAddress && updated.role) {
    syncParticipantRoleOnChain({
      walletAddress: updated.walletAddress,
      role: updated.role,
      name: updated.name,
      waitForConfirmation: false,
    }).catch((err) => {
      console.error("[admin-service] Failed to auto-sync verified user on-chain:", err);
    });
  }

  return updated;
}
