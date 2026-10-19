import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { ensureHarvestNode, computeNodeHash } from "@/lib/lineage";
import { calculateBatchTrustScore } from "@/lib/trust-score";

interface CachedBatchesResponse {
  data: any[];
  cachedAt: number;
}
const batchesCache = new Map<string, CachedBatchesResponse>();
const BATCHES_CACHE_TTL_MS = 3000; // 3s server memory cache

export async function GET(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const url = new URL(req.url);
    const forceFresh = url.searchParams.get("fresh") === "true";

    const cacheKey = `${user!.id}_${user!.role}`;
    if (!forceFresh) {
      const cached = batchesCache.get(cacheKey);
      if (cached && Date.now() - cached.cachedAt < BATCHES_CACHE_TTL_MS) {
        return NextResponse.json(cached.data);
      }
    }

    // Role-based filtering:
    // 1. BEEKEEPER: Sees only batches they harvested
    // 2. ADMIN: Sees all batches
    // 3. SUPPLY CHAIN (Processor, Lab, Distributor, Retailer, Wholesaler): Sees batches where they are the current custodian or involved in the events
    let whereClause = {};
    if (user!.role === "BEEKEEPER") {
      whereClause = { beekeeperId: user!.id };
    } else if (user!.role === "ADMIN") {
      whereClause = {};
    } else {
      // Supply chain roles: batches they own or interacted with
      whereClause = {
        OR: [
          { events: { some: { actorId: user!.id } } },
          { beekeeperId: user!.id }
        ]
      };
    }

    const batches = await prisma.honeyBatch.findMany({
      where: whereClause,
      include: {
        hive: true,
        hives: { include: { hive: true } },
        beekeeper: true,
        events: {
          orderBy: { timestamp: "asc" },
          include: { actor: { select: { id: true, name: true, role: true } } }
        },
        qualityTests: true,
        bottleUnits: {
          select: {
            id: true,
            serial: true,
            status: true,
            scannedCount: true,
            traceToken: true,
            currentOwnerId: true,
            currentOwner: {
              select: { id: true, name: true, role: true, email: true },
            },
          },
          orderBy: { serial: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedBatches = batches.map((b) => ({
      ...b,
      traceToken: b.batchId,
      trustScore: calculateBatchTrustScore(b),
    }));

    batchesCache.set(cacheKey, { data: enrichedBatches, cachedAt: Date.now() });
    return NextResponse.json(enrichedBatches);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch batches" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth(["BEEKEEPER", "ADMIN"]);
    if (errorResponse) return errorResponse;

    const data = await req.json();
    const {
      batchId,
      hiveId,
      hiveIds,          // NEW: multi-hive harvest (array of hive ids or codes)
      honeyType,
      quantityKg,
      harvestDate,
      originLocation,
      notes,
      blockchainTx,
      txHash,
      metadataHash,
      jarSizeKg,         // optional: kg per jar (default 0.5)
      idempotencyKey,    // offline outbox flush — dedupes replayed submissions
    } = data;

    if (!batchId || !quantityKg) {
      return NextResponse.json({ error: "batchId and quantityKg are required" }, { status: 400 });
    }

    // Idempotency: an offline-queued harvest replays with the same key after
    // the first flush succeeded; return the existing batch instead of 500/dupe.
    if (typeof idempotencyKey === "string" && idempotencyKey.length > 0) {
      const existing = await prisma.honeyBatch.findFirst({
        where: { batchId, beekeeperId: user!.id },
        select: { id: true, batchId: true },
      });
      if (existing) {
        return NextResponse.json({ ...existing, deduped: true }, { status: 200 });
      }
    }

    // ── Resolve the hive set ─────────────────────────────────────────
    // Accepts hiveIds: number[] (ids) or string[] (codes), plus the legacy
    // single hiveId/hiveCode. Deduplicates; falls back to legacy lookup.
    const idFilter: number[] = [];
    const codeFilter: string[] = [];
    const rawHiveList = Array.isArray(hiveIds) ? hiveIds : [];
    for (const h of rawHiveList) {
      if (typeof h === "number") idFilter.push(h);
      else if (typeof h === "string" && h.length > 0) codeFilter.push(h);
    }

    const resolvedHives: { id: number; hiveCode: string; location: string | null; flowerSource: string | null; beekeeperId: number | null }[] = [];

    if (idFilter.length > 0 || codeFilter.length > 0) {
      const found = await prisma.hive.findMany({
        where: { OR: [
          ...(idFilter.length > 0 ? [{ id: { in: idFilter } }] : []),
          ...(codeFilter.length > 0 ? [{ hiveCode: { in: codeFilter } }] : []),
        ] },
      });
      resolvedHives.push(...found);
    }

    // Legacy single-hive path (also the fallback when hiveIds is absent)
    if (resolvedHives.length === 0) {
      const targetCode = data.hiveCode || (typeof hiveId === "string" ? hiveId : "HIVE-007");
      let hive = await prisma.hive.findFirst({
        where: {
          OR: [
            { id: typeof hiveId === 'number' ? hiveId : undefined },
            { hiveCode: targetCode }
          ]
        },
      });

      if (!hive) {
        // Auto-create hive if not found in database to prevent blocking batch creation
        hive = await prisma.hive.create({
          data: {
            hiveCode: targetCode,
            location: originLocation || "Ganaur Apiary, Sonipat, Haryana",
            flowerSource: honeyType || "Mustard Flower",
            beekeeperId: user?.id,
            status: "ACTIVE"
          },
        });
      }
      resolvedHives.push(hive);
    }

    const primaryHive = resolvedHives[0];
    const hashVersion = resolvedHives.length > 1 ? 2 : 1;

    // Use the authenticated user's ID as the beekeeper
    const beekeeperId = user!.role === "ADMIN" ? (primaryHive.beekeeperId || user!.id) : user!.id;

    const newBatch = await prisma.honeyBatch.create({
      data: {
        batchId,
        hiveId: primaryHive.id,
        hashVersion,
        beekeeperId: beekeeperId,
        honeyType: honeyType || primaryHive.flowerSource,
        quantity: Number(quantityKg),
        harvestDate: harvestDate ? new Date(harvestDate) : new Date(),
        location: originLocation || primaryHive.location,
        notes,
        metadataHash: metadataHash || null,
        blockchainTx: txHash || blockchainTx || null,
        status: "HARVESTED",
        hives: resolvedHives.length > 1
          ? { create: resolvedHives.map((h) => ({ hiveId: h.id })) }
          : undefined,
        events: {
          create: {
            stage: "HARVEST",
            actorId: beekeeperId,
            location: originLocation || primaryHive.location,
            notes: notes || "Batch created via Honey Chain Web3 Portal",
            txHash: txHash || blockchainTx || null,
          }
        }
      },
      include: {
        hive: true,
        hives: { include: { hive: true } },
        beekeeper: true,
        events: true,
      }
    });

    // NOTE: Serialized bottle units are NOT created at raw harvest.
    // Raw honey is stored in bulk drums. Individual bottles with Merkle proofs
    // are minted at the Packaging Studio stage (/api/batches/[id]/package) after NABL lab clearance.

    // ── Auto-create HARVEST lineage node (root of DAG) ──────────────
    try {
      await ensureHarvestNode(
        newBatch.id,
        newBatch.batchId,
        metadataHash || computeNodeHash({ batchId: newBatch.batchId, quantity: quantityKg, honeyType }),
        {
          batchId: newBatch.batchId,
          quantity: quantityKg,
          honeyType: honeyType || primaryHive.flowerSource,
          harvestDate: newBatch.harvestDate?.toISOString(),
          location: newBatch.location,
          hives: resolvedHives.map((h) => h.hiveCode),
        }
      );
    } catch (e) {}

    // ── Update Hive Telemetry Post-Harvest ─────────────────────────────
    // Deduct harvested honey weight from the physical scale readings of harvested hives
    try {
      const perHiveHarvestKg = Number((Number(quantityKg) / Math.max(1, resolvedHives.length)).toFixed(1));
      const simUrl = process.env.SIMULATOR_API_URL
        ? process.env.SIMULATOR_API_URL.replace(/\/+$/, "")
        : (process.env.NODE_ENV !== "production" ? "http://localhost:8080" : "https://honey-chan-intelligent-simulator.onrender.com");
      const simKey = process.env.SIMULATOR_API_KEY || process.env.IOT_DEVICE_KEY || "dev-only-iot-device-key";

      for (const h of resolvedHives) {
        const latest = await prisma.sensorReading.findFirst({
          where: { hiveId: h.id },
          orderBy: { timestamp: "desc" },
        });
        const currentGross = latest?.weight ? Number(latest.weight) : 39.5;
        // Standard tare weight is ~18.2 kg + colony minimum 2.5 kg = 20.7 kg floor
        const postHarvestGross = Number(Math.max(20.5, currentGross - perHiveHarvestKg).toFixed(1));

        await prisma.sensorReading.create({
          data: {
            hiveId: h.id,
            temperature: latest?.temperature ?? 34.5,
            humidity: latest?.humidity ?? 62.0,
            weight: postHarvestGross,
            beeActivity: 0.85,
            battery: latest?.battery ?? 96.0,
          },
        });

        // Notify Python Digital Twin simulator so continuous physics model syncs with DB
        // Resilient dual-sync: Try dedicated harvest endpoint; fallback to reset+rehydrate
        (async () => {
          try {
            const harvestRes = await fetch(`${simUrl}/api/simulator/hive/harvest`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-simulator-key": simKey,
              },
              body: JSON.stringify({
                hiveCode: h.hiveCode,
                harvestedKg: perHiveHarvestKg,
                postHarvestGrossKg: postHarvestGross,
              }),
              signal: AbortSignal.timeout(6000),
            }).catch(() => null);

            // If simulator doesn't have /harvest endpoint yet (HTTP 404), use universal reset+rehydrate sequence
            if (!harvestRes || (!harvestRes.ok && harvestRes.status === 404)) {
              await fetch(`${simUrl}/api/simulator/hive/reset`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-simulator-key": simKey },
                body: JSON.stringify({ hiveCode: h.hiveCode }),
                signal: AbortSignal.timeout(4000),
              }).catch(() => null);

              await fetch(`${simUrl}/api/simulator/hive/toggle`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-simulator-key": simKey },
                body: JSON.stringify({ hiveCode: h.hiveCode, active: true }),
                signal: AbortSignal.timeout(4000),
              }).catch(() => null);

              await fetch(`${simUrl}/api/simulator/iot/toggle`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "x-simulator-key": simKey },
                body: JSON.stringify({ hiveCode: h.hiveCode, enabled: true }),
                signal: AbortSignal.timeout(4000),
              }).catch(() => null);
            }
          } catch (_) {
            // Fire-and-forget: simulator network glitches must NEVER block harvest batch creation
          }
        })();
      }
    } catch (telemetryErr) {
      console.warn("Post-harvest telemetry scale update error:", telemetryErr);
    }

    batchesCache.clear();

    return NextResponse.json(
      {
        ...newBatch,
        traceToken: newBatch.batchId,
        jarCount: 0,
        jars: [],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create batch" }, { status: 500 });
  }
}
