import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = 'force-dynamic';

interface CachedHivesResponse {
  data: any[];
  cachedAt: number;
}
const hivesCache = new Map<string, CachedHivesResponse>();
const HIVES_CACHE_TTL_MS = 3000;

export function clearHivesCache() {
  hivesCache.clear();
}

export async function GET(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const forceFresh = url.searchParams.get("fresh") === "true";
    const cacheKey = `${user!.id}_${user!.role}`;

    if (!forceFresh) {
      const cached = hivesCache.get(cacheKey);
      if (cached && Date.now() - cached.cachedAt < HIVES_CACHE_TTL_MS) {
        return NextResponse.json(cached.data);
      }
    }

    // Beekeepers see only their own active hives
    const whereClause: any = user!.role === "BEEKEEPER" ? { beekeeperId: user!.id } : {};
    
    // Always hide soft-deleted hives
    whereClause.status = { not: "DELETED" };

    const hives = await prisma.hive.findMany({
      where: whereClause,
      include: {
        cluster: true,
        beekeeper: true,
        sensorReadings: {
          orderBy: { timestamp: "desc" },
          take: 1
        },
        aiPredictions: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      },
      orderBy: { createdAt: "desc" },
    });

    const mappedHives = hives.map((hive) => {
      const readingsHistory = hive.sensorReadings || [];
      const latestReading = readingsHistory.length > 0 ? readingsHistory[0] : null;
      const latestPrediction = hive.aiPredictions && hive.aiPredictions.length > 0 ? hive.aiPredictions[0] : null;
      
      return {
        ...hive,
        latestReading,
        readingsHistory,
        healthScore: latestPrediction?.healthScore || 85,
        sensorReadings: undefined, // remove from response to keep payload small
        aiPredictions: undefined,
      };
    });

    hivesCache.set(cacheKey, { data: mappedHives, cachedAt: Date.now() });

    return NextResponse.json(mappedHives);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch hives" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth(["BEEKEEPER"]);
    if (errorResponse) return errorResponse;

    const data = await req.json();
    const { hiveCode, location, flowerSource, colonyType, clusterId, latitude, longitude } = data;
    
    const cleanedCode = (hiveCode || "").trim().toUpperCase();
    const HIVE_CODE_REGEX = /^HC-HIVE-\d{2,4}$/;
    if (!HIVE_CODE_REGEX.test(cleanedCode)) {
      return NextResponse.json(
        { error: "Invalid Hive Code. Must follow KVIC format: HC-HIVE-XX (e.g. HC-HIVE-07)" },
        { status: 400 }
      );
    }

    if (!location || typeof location !== "string" || location.trim().length < 3) {
      return NextResponse.json(
        { error: "Apiary location is required and must specify a valid node" },
        { status: 400 }
      );
    }

    // Check if hive code already exists
    const existing = await prisma.hive.findUnique({
      where: { hiveCode: cleanedCode },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Hive with code ${cleanedCode} is already registered in the apiary system.` },
        { status: 409 }
      );
    }

    // Use authenticated user's ID as beekeeper
    const beekeeperId = user!.role === "ADMIN" && data.beekeeperId ? data.beekeeperId : user!.id;

    // Resolve Cluster: Ensure fallback to first available cluster if not specified
    let targetClusterId = clusterId ? Number(clusterId) : 1;
    const clusterExists = await prisma.cluster.findUnique({ where: { id: targetClusterId } });
    if (!clusterExists) {
      const firstCluster = await prisma.cluster.findFirst();
      if (firstCluster) {
        targetClusterId = firstCluster.id;
      }
    }

    const newHive = await prisma.hive.create({
      data: {
        hiveCode: cleanedCode,
        location: location.trim(),
        latitude: latitude != null && !isNaN(Number(latitude)) ? Number(latitude) : null,
        longitude: longitude != null && !isNaN(Number(longitude)) ? Number(longitude) : null,
        flowerSource: flowerSource || "Mustard Flower (Sarson)",
        beeColonyType: colonyType || "Apis cerana indica",
        clusterId: targetClusterId,
        beekeeperId: beekeeperId,
        status: "ACTIVE",
      },
      include: {
        cluster: true,
        beekeeper: true,
      }
    });

    // Keep cluster hive and beekeeper counters in exact sync with real live data
    try {
      const activeHives = await prisma.hive.count({
        where: { clusterId: targetClusterId, status: { not: "DELETED" } },
      });
      const activeBeekeepers = await prisma.hive.findMany({
        where: { clusterId: targetClusterId, status: { not: "DELETED" }, beekeeperId: { not: null } },
        select: { beekeeperId: true },
        distinct: ["beekeeperId"],
      });
      await prisma.cluster.update({
        where: { id: targetClusterId },
        data: {
          totalHives: activeHives,
          totalBeekeepers: activeBeekeepers.length,
        },
      });
    } catch (clusterUpdateErr) {
      console.warn("Could not sync cluster counters on hive creation:", clusterUpdateErr);
    }

    // Hive is registered cleanly. Invalidate cache so UI immediately sees new hive
    hivesCache.clear();

    return NextResponse.json(newHive, { status: 201 });
  } catch (error: any) {
    console.error("Hive creation error:", error);
    return NextResponse.json({ error: error.message || "Failed to create hive" }, { status: 500 });
  }
}
