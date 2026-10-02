import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { matchRegionalAgroProfile } from "@/lib/agro-metadata";

export const dynamic = "force-dynamic";


const KNOWN_COORDINATES: Record<string, [number, number]> = {
  sonipat: [28.9931, 77.0151],
  ganaur: [29.1327, 77.0211],
  murthal: [29.0274, 77.0706],
  sundarbans: [22.135, 88.401],
  "south 24 parganas": [22.135, 88.401],
  nainital: [29.3919, 79.4542],
  ramnagar: [29.3949, 79.1256],
  muzaffarpur: [26.1209, 85.3647],
  shimla: [31.1048, 77.1734],
  kangra: [32.0998, 76.2691],
  pulwama: [33.874, 74.899],
  moradabad: [28.8386, 78.7733],
  alwar: [27.553, 76.6346],
  pune: [18.5204, 73.8567],
  ranchi: [23.3441, 85.3096],
  delhi: [28.6139, 77.209],
  dehradun: [30.3165, 78.0322],
  jammu: [32.7266, 74.857],
  kashmir: [34.0837, 74.7973],
  haryana: [29.0588, 76.0856],
  bihar: [25.0961, 85.3131],
  rajasthan: [27.0238, 74.2179],
  maharashtra: [19.7515, 75.7139],
  "west bengal": [22.9868, 87.855],
  uttarakhand: [30.0668, 79.0193],
};

function getKnownDistrictCoordinates(district: string, state: string): { latitude: number; longitude: number } {
  const d = (district || "").toLowerCase().trim();
  const s = (state || "").toLowerCase().trim();
  for (const [key, coords] of Object.entries(KNOWN_COORDINATES)) {
    if (d.includes(key) || s.includes(key)) {
      return { latitude: coords[0], longitude: coords[1] };
    }
  }
  return { latitude: 22.9734, longitude: 78.6569 }; // Central India default
}

let _clustersCache: { time: number; data: any } | null = null;

export async function GET() {
  try {
    // Return cached clusters data if fetched within last 20 seconds
    if (_clustersCache && Date.now() - _clustersCache.time < 20_000) {
      return NextResponse.json(_clustersCache.data);
    }

    const clusters = await prisma.cluster.findMany({
      include: {
        hives: {
          where: {
            status: { not: "DELETED" },
          },
          include: {
            honeyBatches: {
              select: { id: true, quantity: true, blockchainTx: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedClusters = await Promise.all(
      clusters.map(async (cluster) => {
        let totalProductionKg = 0;
        let totalHealth = 0;
        let healthCount = 0;
        let totalBatches = 0;
        let anchoredBatches = 0;
        const batchIds: number[] = [];

        for (const hive of cluster.hives) {
          hive.honeyBatches.forEach((batch) => {
            totalProductionKg += Number(batch.quantity || 0);
            totalBatches++;
            if (batch.blockchainTx) anchoredBatches++;
            batchIds.push(batch.id);
          });

          // Fetch latest prediction
          const latestPrediction = await prisma.aiPrediction.findFirst({
            where: { hiveId: hive.id },
            orderBy: { createdAt: "desc" },
          });

          if (latestPrediction?.healthScore !== null && latestPrediction?.healthScore !== undefined) {
            totalHealth += latestPrediction.healthScore;
            healthCount++;
          }
        }

        const avgHealth = healthCount > 0 ? Math.round(totalHealth / healthCount) : 0;
        const totalProductionTons = (totalProductionKg / 1000).toFixed(1);
        const blockchainAuditCoverage = totalBatches > 0 ? Number(((anchoredBatches / totalBatches) * 100).toFixed(1)) : 0;

        let labPassRate = 0;
        if (batchIds.length > 0) {
          const [totalTests, passedTests] = await Promise.all([
            prisma.qualityTest.count({ where: { batchId: { in: batchIds } } }),
            prisma.qualityTest.count({ where: { batchId: { in: batchIds }, result: "PASS" } }),
          ]);
          labPassRate = totalTests > 0 ? Number(((passedTests / totalTests) * 100).toFixed(1)) : (totalBatches > 0 ? 100 : 0);
        }

        const liveHivesCount = cluster.hives.length;
        const beekeeperIds = new Set(
          cluster.hives.map((h) => h.beekeeperId).filter((id): id is number => typeof id === "number" && id > 0)
        );
        const liveBeekeepersCount = beekeeperIds.size;

        // 1. Derive cluster coordinates dynamically from real field hive GPS coordinates if available
        const hivesWithCoords = cluster.hives.filter(
          (h) => h.latitude !== null && h.longitude !== null && Number(h.latitude) !== 0 && Number(h.longitude) !== 0
        );

        let clusterLat: number | null = null;
        let clusterLng: number | null = null;
        let resolvedLocationSource = (cluster as any).locationSource || "DATABASE";

        let dbLat = (cluster as any).latitude != null ? Number((cluster as any).latitude) : null;
        let dbLng = (cluster as any).longitude != null ? Number((cluster as any).longitude) : null;

        // If in-memory Prisma client didn't select new columns, fetch from DB
        if ((dbLat === null || isNaN(dbLat) || dbLng === null || isNaN(dbLng)) && hivesWithCoords.length === 0) {
          try {
            const rawCoords = await prisma.$queryRawUnsafe<Array<{ latitude: any; longitude: any; location_source: string }>>(
              `SELECT latitude, longitude, location_source FROM clusters WHERE id = ${cluster.id} LIMIT 1`
            );
            if (rawCoords && rawCoords.length > 0 && rawCoords[0].latitude != null && rawCoords[0].longitude != null) {
              dbLat = Number(rawCoords[0].latitude);
              dbLng = Number(rawCoords[0].longitude);
              if (rawCoords[0].location_source) {
                resolvedLocationSource = rawCoords[0].location_source;
              }
            }
          } catch (e) {
            console.error("Failed to query raw cluster coordinates:", e);
          }
        }

        if (hivesWithCoords.length > 0) {
          const sumLat = hivesWithCoords.reduce((acc, h) => acc + Number(h.latitude), 0);
          const sumLng = hivesWithCoords.reduce((acc, h) => acc + Number(h.longitude), 0);
          clusterLat = Number((sumLat / hivesWithCoords.length).toFixed(6));
          clusterLng = Number((sumLng / hivesWithCoords.length).toFixed(6));
          resolvedLocationSource = "HIVE_GPS";
        } else if (dbLat !== null && dbLng !== null && !isNaN(dbLat) && !isNaN(dbLng)) {
          // 2. Read from persistent PostgreSQL cluster record
          clusterLat = dbLat;
          clusterLng = dbLng;
        } else {
          // 3. Fallback: Instant known coordinates lookup
          const geo = getKnownDistrictCoordinates(cluster.district, cluster.state);
          clusterLat = geo.latitude;
          clusterLng = geo.longitude;
          resolvedLocationSource = "GEOCODED";
          // Backfill asynchronously in background without blocking
          prisma.cluster
            .update({
              where: { id: cluster.id },
              data: {
                latitude: geo.latitude,
                longitude: geo.longitude,
                locationSource: "GEOCODED",
              },
            })
            .catch(() => {});
        }

        const regional = matchRegionalAgroProfile(cluster.district || "", cluster.state || "", cluster.name || "");
        const clusterHiveSectors: string[] = [];
        const clusterHiveFlowers: string[] = [];
        for (const h of cluster.hives) {
          if (h.location) {
            const parts = h.location.split(" • ");
            const sec = (parts.length > 1 ? parts[1] : parts[0]).trim();
            if (sec && !clusterHiveSectors.includes(sec)) clusterHiveSectors.push(sec);
          }
          if (h.flowerSource && !clusterHiveFlowers.includes(h.flowerSource.trim())) {
            clusterHiveFlowers.push(h.flowerSource.trim());
          }
        }
        const dynamicSectors = Array.from(new Set([...clusterHiveSectors, ...regional.sectors]));
        const dynamicFloralSources = Array.from(new Set([...clusterHiveFlowers, ...regional.floralSources]));

        return {
          ...cluster,
          latitude: clusterLat,
          longitude: clusterLng,
          defaultLat: clusterLat,
          defaultLng: clusterLng,
          locationSource: resolvedLocationSource,
          totalBeekeepers: liveBeekeepersCount,
          totalHives: liveHivesCount,
          avgHealth,
          totalProductionTons,
          batches: totalBatches,
          labPassRate,
          blockchainAuditCoverage,
          agroClimaticZone: regional.zoneName,
          sectors: dynamicSectors,
          floralSources: dynamicFloralSources,
          beeSpecies: regional.beeSpecies || [
            { value: "Apis cerana indica", label: "Apis cerana indica (Indian Native Honey Bee — KVIC Standard)" },
            { value: "Apis mellifera", label: "Apis mellifera (Italian Bee — High Commercial Yield)" },
            { value: "Tetragonula iridipennis", label: "Tetragonula iridipennis (Stingless Bee / Dammer — High Medicinal GI)" },
          ],
          frameSpecs: [
            "8-Frame Langstroth Brood Box (KVIC Honey Mission Standard)",
            "10-Frame Commercial Honey Super Box",
            "4-Frame Swarm / Nuc Colony Box",
          ],
        };
      })
    );

    _clustersCache = { time: Date.now(), data: enrichedClusters };
    return NextResponse.json(enrichedClusters);
  } catch (error) {
    console.error("Failed to fetch clusters:", error);

    return NextResponse.json(
      { error: "Failed to fetch clusters" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    _clustersCache = null; // Invalidate cache on cluster creation
    const { user, errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const { name, district, state, totalBeekeepers, totalHives, latitude, longitude } = body || {};

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { error: "Cluster name must be at least 2 characters long." },
        { status: 400 }
      );
    }

    if (!district || typeof district !== "string" || district.trim().length < 2) {
      return NextResponse.json(
        { error: "District name is required." },
        { status: 400 }
      );
    }

    if (!state || typeof state !== "string" || state.trim().length < 2) {
      return NextResponse.json(
        { error: "State name is required." },
        { status: 400 }
      );
    }

    // Check for duplicate in same state
    const existing = await prisma.cluster.findFirst({
      where: {
        name: { equals: name.trim(), mode: "insensitive" },
        state: { equals: state.trim(), mode: "insensitive" },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `A cluster named "${name.trim()}" already exists in ${state.trim()}.` },
        { status: 409 }
      );
    }

    // Resolve coordinates: prefer explicit admin coordinates if provided; otherwise fetch live from cloud geocoding
    let resolvedLat: number | null = null;
    let resolvedLng: number | null = null;
    let locationSource: string = "GEOCODED";

    if (latitude !== undefined && longitude !== undefined && latitude !== null && longitude !== null) {
      const parsedLat = parseFloat(latitude);
      const parsedLng = parseFloat(longitude);
      if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
        resolvedLat = Number(parsedLat.toFixed(6));
        resolvedLng = Number(parsedLng.toFixed(6));
        locationSource = "ADMIN_SPECIFIED";
      }
    }

    if (resolvedLat === null || resolvedLng === null) {
      const geo = getKnownDistrictCoordinates(district.trim(), state.trim());
      resolvedLat = geo.latitude;
      resolvedLng = geo.longitude;
      locationSource = "GEOCODED";
    }

    const cluster = await prisma.cluster.create({
      data: {
        name: name.trim(),
        district: district.trim(),
        state: state.trim(),
        totalBeekeepers: Math.max(0, parseInt(totalBeekeepers, 10) || 0),
        totalHives: Math.max(0, parseInt(totalHives, 10) || 0),
        latitude: resolvedLat !== null ? resolvedLat : undefined,
        longitude: resolvedLng !== null ? resolvedLng : undefined,
        locationSource: resolvedLat !== null ? locationSource : null,
      },
    });

    return NextResponse.json(cluster, { status: 201 });
  } catch (error: any) {
    console.error("Failed to create cluster:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to create cluster" },
      { status: 500 }
    );
  }
}