import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

function getClusterDefaultCoordinates(name?: string | null, district?: string | null, state?: string | null): { latitude: number; longitude: number } {
  const d = (district || "").toLowerCase();
  const s = (state || "").toLowerCase();
  const n = (name || "").toLowerCase();

  if (d.includes("sonipat") || d.includes("ganaur") || d.includes("murthal") || n.includes("sonipat")) {
    return { latitude: 28.9931, longitude: 77.0151 };
  }
  if (d.includes("pulwama") || d.includes("kashmir") || s.includes("jammu") || n.includes("kashmir")) {
    return { latitude: 33.8718, longitude: 74.8955 };
  }
  if (d.includes("shimla") || d.includes("kangra") || s.includes("himachal") || n.includes("kangra") || n.includes("shimla")) {
    return { latitude: 31.1048, longitude: 77.1734 };
  }
  if (d.includes("muzaffarpur") || s.includes("bihar") || n.includes("muzaffarpur") || n.includes("litchi")) {
    return { latitude: 26.1209, longitude: 85.3647 };
  }
  if (d.includes("nainital") || d.includes("ramnagar") || s.includes("uttarakhand") || n.includes("ramnagar")) {
    return { latitude: 29.3949, longitude: 79.1278 };
  }
  if (d.includes("south 24 parganas") || d.includes("sundarbans") || s.includes("west bengal") || n.includes("sundarban")) {
    return { latitude: 21.9497, longitude: 89.1833 };
  }
  if (d.includes("moradabad")) {
    return { latitude: 28.8386, longitude: 78.7733 };
  }
  if (d.includes("alwar") || s.includes("rajasthan")) {
    return { latitude: 27.5530, longitude: 76.6346 };
  }
  if (d.includes("pune") || s.includes("maharashtra")) {
    return { latitude: 18.5204, longitude: 73.8567 };
  }
  if (d.includes("ranchi") || s.includes("jharkhand")) {
    return { latitude: 23.3441, longitude: 85.3096 };
  }
  return { latitude: 28.6139, longitude: 77.2090 };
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

        // Derive cluster coordinates dynamically from real field hive GPS coordinates if available
        const hivesWithCoords = cluster.hives.filter(
          (h) => h.latitude !== null && h.longitude !== null && Number(h.latitude) !== 0 && Number(h.longitude) !== 0
        );

        let clusterLat: number;
        let clusterLng: number;

        if (hivesWithCoords.length > 0) {
          const sumLat = hivesWithCoords.reduce((acc, h) => acc + Number(h.latitude), 0);
          const sumLng = hivesWithCoords.reduce((acc, h) => acc + Number(h.longitude), 0);
          clusterLat = Number((sumLat / hivesWithCoords.length).toFixed(6));
          clusterLng = Number((sumLng / hivesWithCoords.length).toFixed(6));
        } else {
          const coords = getClusterDefaultCoordinates(cluster.name, cluster.district, cluster.state);
          clusterLat = coords.latitude;
          clusterLng = coords.longitude;
        }

        return {
          ...cluster,
          latitude: clusterLat,
          longitude: clusterLng,
          defaultLat: clusterLat,
          defaultLng: clusterLng,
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
    const { name, district, state, totalBeekeepers, totalHives } = body || {};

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

    const cluster = await prisma.cluster.create({
      data: {
        name: name.trim(),
        district: district.trim(),
        state: state.trim(),
        totalBeekeepers: Math.max(0, parseInt(totalBeekeepers, 10) || 0),
        totalHives: Math.max(0, parseInt(totalHives, 10) || 0),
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