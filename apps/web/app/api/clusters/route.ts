import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";


/**
 * Cloud-based forward geocoding using OpenStreetMap Nominatim.
 * Resolves real GPS coordinates for any district and state dynamically without hardcoded tables.
 */
async function geocodeDistrict(district: string, state: string): Promise<{ latitude: number; longitude: number } | null> {
  const cleanDistrict = district.trim();
  const cleanState = state.trim();
  const queries = [
    `${cleanDistrict}, ${cleanState}, India`,
    `${cleanDistrict}, India`,
    `${cleanState}, India`,
  ];

  for (const query of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;
      const res = await fetch(url, {
        headers: {
          "User-Agent": "HoneyChain-App/1.0 (contact@honeychain.org)",
        },
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        if (!isNaN(lat) && !isNaN(lon)) {
          return {
            latitude: Number(lat.toFixed(6)),
            longitude: Number(lon.toFixed(6)),
          };
        }
      }
    } catch (err) {
      console.error(`Cloud geocoding failed for query "${query}":`, err);
    }
  }

  return null;
}

export async function GET() {
  try {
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
          // 3. Fallback: Cloud geocoding on demand if missing in DB, then backfill DB
          const geo = await geocodeDistrict(cluster.district, cluster.state);
          if (geo) {
            clusterLat = geo.latitude;
            clusterLng = geo.longitude;
            resolvedLocationSource = "GEOCODED";
            prisma.cluster
              .update({
                where: { id: cluster.id },
                data: {
                  latitude: geo.latitude,
                  longitude: geo.longitude,
                  locationSource: "GEOCODED",
                },
              })
              .catch((e) => console.error("Cluster coords backfill error:", e));
          }
        }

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
        };
      })
    );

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
      const geo = await geocodeDistrict(district.trim(), state.trim());
      if (geo) {
        resolvedLat = geo.latitude;
        resolvedLng = geo.longitude;
        locationSource = "GEOCODED";
      }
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