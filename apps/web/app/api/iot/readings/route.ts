import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runPipeline } from "@/lib/pipeline";

export const runtime = "nodejs";

type TelemetryPayload = {
  eventId?: unknown;
  hiveCode?: unknown;
  hiveId?: unknown;
  temperature?: unknown;
  humidity?: unknown;
  weight?: unknown;
  beeActivity?: unknown;
  battery?: unknown;
  timestamp?: unknown;
  rawData?: any;
};

// In-memory bounded LRU set for idempotent duplicate event protection during sync/retry
const acknowledgedEvents = new Set<string>();
function markEventAcknowledged(eventId: string) {
  if (acknowledgedEvents.size > 10_000) {
    const firstItem = acknowledgedEvents.values().next().value;
    if (firstItem) acknowledgedEvents.delete(firstItem);
  }
  acknowledgedEvents.add(eventId);
}

function expectedDeviceKey(): string {
  return process.env.IOT_DEVICE_KEY || "dev-only-iot-device-key";
}

function secureEquals(actual: string, expected: string): boolean {
  const actualBytes = Buffer.from(actual);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

function finiteNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) return null;
  return value;
}

function validateTelemetry(body: TelemetryPayload) {
  const hiveCode = typeof body.hiveCode === "string"
    ? body.hiveCode.trim()
    : typeof body.hiveId === "string"
      ? body.hiveId.trim()
      : "";
  const temperature = finiteNumber(body.temperature, -20, 70);
  const humidity = finiteNumber(body.humidity, 0, 100);
  // All ingestion and AI calculations use kilograms, not grams.
  const weight = finiteNumber(body.weight, 0, 250);
  const beeActivity = finiteNumber(body.beeActivity, 0, 1);
  const battery = finiteNumber(body.battery ?? 100, 0, 100);

  // Preserve the original sensed/sampled timestamp from edge buffer (Event Time vs Sync Ingestion Time)
  let sensedTimestamp: Date | undefined = undefined;
  const rawTs = (body as any).timestamp || (body as any).rawData?.timestamp;
  if (typeof rawTs === "string" || typeof rawTs === "number") {
    const parsedDate = new Date(rawTs);
    if (!isNaN(parsedDate.getTime())) {
      sensedTimestamp = parsedDate;
    }
  }

  if (!/^[A-Za-z0-9_-]{1,50}$/.test(hiveCode) || temperature === null || humidity === null || weight === null || beeActivity === null || battery === null) {
    return null;
  }
  return { hiveCode, temperature, humidity, weight, beeActivity, battery, timestamp: sensedTimestamp };
}

export async function GET(req: Request) {
  try {
    const key = expectedDeviceKey();
    if (!key) {
      return NextResponse.json({ error: "Telemetry ingestion is not configured." }, { status: 503 });
    }
    const presentedKey = req.headers.get("x-device-key");
    if (!presentedKey || !secureEquals(presentedKey, key)) {
      return NextResponse.json({ error: "Unauthorized IoT Gateway device." }, { status: 401 });
    }

    const hives = await prisma.hive.findMany({
      where: { status: { not: "DELETED" } },
      select: {
        id: true,
        hiveCode: true,
        location: true,
        flowerSource: true,
        beeColonyType: true,
        createdAt: true,
        beekeeper: {
          select: { id: true, name: true, email: true },
        },
        cluster: {
          select: { id: true, name: true, district: true, state: true },
        },
      },
      orderBy: { id: "asc" },
    });

    return NextResponse.json({ hives });
  } catch (error) {
    console.error("[iot] Failed to fetch active hives list", error);
    return NextResponse.json({ error: "Failed to fetch active hives." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const key = expectedDeviceKey();
    if (!key) {
      console.error("[iot] IOT_DEVICE_KEY is not configured.");
      return NextResponse.json({ error: "Telemetry ingestion is not configured." }, { status: 503 });
    }
    const presentedKey = req.headers.get("x-device-key");
    if (!presentedKey || !secureEquals(presentedKey, key)) {
      return NextResponse.json({ error: "Unauthorized device." }, { status: 401 });
    }

    const rawBody = await req.text();
    if (rawBody.length > 32_768) {
      return NextResponse.json({ error: "Telemetry payload is too large." }, { status: 413 });
    }
    const body = JSON.parse(rawBody) as TelemetryPayload & { rawData?: any; predictions?: any };
    const telemetry = validateTelemetry(body);
    if (!telemetry) {
      return NextResponse.json({ error: "Invalid telemetry payload or unit range." }, { status: 400 });
    }

    const allowedHives = process.env.IOT_DEVICE_HIVE_CODES?.split(",").map((code) => code.trim()).filter(Boolean);
    if (allowedHives?.length && !allowedHives.includes(telemetry.hiveCode)) {
      return NextResponse.json({ error: "Device is not provisioned for this hive." }, { status: 403 });
    }

    let targetHive = await prisma.hive.findUnique({ where: { hiveCode: telemetry.hiveCode } });
    if (!targetHive) {
      targetHive = await prisma.hive.findFirst({
        where: { hiveCode: { equals: telemetry.hiveCode, mode: "insensitive" } }
      });
    }
    if (!targetHive) {
      return NextResponse.json({ error: "Target hive was not found." }, { status: 404 });
    }

    const eventId = typeof (body as any).eventId === "string"
      ? (body as any).eventId.trim()
      : typeof body.rawData?.eventId === "string"
        ? body.rawData.eventId.trim()
        : null;

    if (eventId && acknowledgedEvents.has(eventId)) {
      return NextResponse.json({
        success: true,
        acknowledged: true,
        duplicate: true,
        eventId,
        message: "Telemetry event already processed and acknowledged (idempotent)."
      }, { status: 200 });
    }

    const rawBufferIndex =
      typeof (body as any).bufferIndex === "number"
        ? (body as any).bufferIndex
        : typeof (body as any).rawData?.bufferIndex === "number"
          ? (body as any).rawData.bufferIndex
          : 0;
    const rawNetStatus =
      typeof (body as any).networkStatus === "string"
        ? (body as any).networkStatus
        : typeof (body as any).rawData?.networkStatus === "string"
          ? (body as any).rawData.networkStatus
          : rawBufferIndex > 0
            ? "OFFLINE_BUFFER"
            : "ONLINE";

    // Physical Continuity & Anti-Desync Guard:
    // If a hive was recently harvested (previous scale reading in DB was < 26.0 kg within last 48h),
    // an un-notified or desynchronized simulator/hardware node must NOT jump back to 37+ kg.
    // Bees cannot produce 15 kg of surplus honey in 15 minutes.
    let calibratedWeight = telemetry.weight;
    try {
      const prevReading = await prisma.sensorReading.findFirst({
        where: { hiveId: targetHive.id },
        orderBy: { timestamp: "desc" },
        select: { weight: true, timestamp: true },
      });

      if (prevReading && prevReading.weight != null) {
        const prevW = Number(prevReading.weight);
        const prevTime = prevReading.timestamp ? new Date(prevReading.timestamp).getTime() : Date.now();
        const hoursSincePrev = Math.max(0.1, (Date.now() - prevTime) / 3600000);
        if (prevW < 26.0 && calibratedWeight > 28.0 && hoursSincePrev < 48) {
          // Re-clamp incoming weight to natural biological accumulation rate (~0.005 kg/15min)
          calibratedWeight = Number((prevW + Math.min(0.05, Math.max(0, calibratedWeight - prevW) * 0.005)).toFixed(2));
        }
      }
    } catch (_) {}

    const readingRes: any[] = await prisma.$queryRawUnsafe(`
      INSERT INTO sensor_readings (hive_id, temperature, humidity, weight, bee_activity, battery, timestamp, buffer_index, network_status)
      VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::timestamp, CURRENT_TIMESTAMP), $8, $9)
      RETURNING id, hive_id as "hiveId", timestamp, buffer_index as "bufferIndex", network_status as "networkStatus";
    `,
      targetHive.id,
      telemetry.temperature,
      telemetry.humidity,
      calibratedWeight,
      telemetry.beeActivity,
      telemetry.battery,
      telemetry.timestamp ? telemetry.timestamp.toISOString() : null,
      rawBufferIndex,
      rawNetStatus
    );
    const reading = readingRes[0];

    let edgePrediction: any = null;
    if (body.predictions && typeof body.predictions === "object") {
      const p = body.predictions;
      const score = typeof p.healthScore === "number" ? Math.max(0, Math.min(100, Math.round(p.healthScore))) : null;
      const risk = typeof p.riskLevel === "string" ? p.riskLevel : null;
      const harvestKg = p.harvestReadiness?.extractableHoneyKg ?? p.productivityPrediction ?? null;
      const isSimulated =
        body.rawData?.source === "DIGITAL_TWIN_SIMULATOR" ||
        body.rawData?.simulationMode === "ML_GENERATIVE_ONLY" ||
        p.edgeMetadata?.firmwareVersion === "HoneyChain-ESP32-S3-v2.4" ||
        p.edgeMetadata?.firmwareVersion === "HoneyChain-ESP32-S3-v4.0" ||
        p.edgeMetadata?.modelArchitecture === "UrBAN-TinyML-INT8-Multimodal" ||
        p.edgeMetadata?.modelArchitecture === "DeepLearning-Multimodal-GRU" ||
        body.rawData?.source === "VIRTUAL_SIMULATOR" ||
        body.rawData?.source === "WOKWI_SIMULATOR";

      const telemetrySource = isSimulated ? "DIGITAL_TWIN_SIMULATOR" : "ESP32_HARDWARE";
      const explanation = JSON.stringify({
        source: telemetrySource,
        simulationMode: body.rawData?.simulationMode || "HARDWARE",
        sequenceNumber: body.rawData?.sequenceNumber ?? null,
        provenance: body.rawData?.provenance || null,
        acoustics: body.rawData?.inmp441 || null,
        dht11: body.rawData?.dht11 || null,
        bme280: body.rawData?.bme280 || body.rawData?.dht11 || null,
        hx711: body.rawData?.hx711 || null,
        power: body.rawData?.power || body.rawData?.powerBms || null,
        varroa: p.varroaRisk || null,
        queen: p.queenStatus || null,
        swarming: p.swarming || null,
        harvest: p.harvestReadiness || null,
        edgeMetadata: p.edgeMetadata || null,
      });
      const recommendation = typeof p.recommendation === "object"
        ? `${p.recommendation.en || ""}\n${p.recommendation.hi || ""}`.trim()
        : typeof p.recommendation === "string" ? p.recommendation : null;

      if (score !== null) {
        try {
          edgePrediction = await prisma.aiPrediction.create({
            data: {
              hive: { connect: { id: targetHive.id } },
              healthScore: score,
              riskLevel: risk || (score >= 88 ? "LOW" : score >= 72 ? "MEDIUM" : score >= 50 ? "HIGH" : "CRITICAL"),
              productivityPrediction: harvestKg,
              productivityConfidence: p.confidence ?? 0.90,
              predictionWindowDays: p.harvestReadiness?.harvestWindowHours ? Math.max(1, Math.round(p.harvestReadiness.harvestWindowHours / 24)) : 7,
              explanation,
              recommendation,
            },
          });
        } catch (predErr) {
          console.warn("[iot] Could not save edge prediction:", predErr);
        }
      }
    }

    let pipelineAlertsCount = 0;
    let pipelinePred: any = null;
    try {
      const pipelineResult = await runPipeline(
        targetHive.id,
        telemetry,
        body.rawData?.source === "DIGITAL_TWIN_SIMULATOR" ||
        body.predictions?.edgeMetadata?.firmwareVersion === "HoneyChain-ESP32-S3-v2.4"
          ? "DIGITAL_TWIN_SIMULATOR"
          : "ESP32_HARDWARE",
        Boolean(edgePrediction) // Skip duplicate DB write if edgePrediction was already saved!
      );
      pipelineAlertsCount = pipelineResult.alerts.length;
      pipelinePred = pipelineResult.prediction;
    } catch (pipelineErr) {
      console.warn("[iot] Pipeline analysis warning (non-fatal):", pipelineErr);
    }

    if (eventId) {
      markEventAcknowledged(eventId);
    }

    return NextResponse.json({
      success: true,
      acknowledged: true,
      eventId,
      reading: { id: reading.id, hiveId: targetHive.id, timestamp: reading.timestamp },
      edgePrediction: edgePrediction ? { id: edgePrediction.id, score: edgePrediction.healthScore, risk: edgePrediction.riskLevel } : null,
      pipeline: {
        alerts: pipelineAlertsCount,
        prediction: pipelinePred
          ? { score: pipelinePred.healthScore, risk: pipelinePred.riskLevel }
          : edgePrediction
            ? { score: edgePrediction.healthScore, risk: edgePrediction.riskLevel }
            : null,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Telemetry body must be valid JSON." }, { status: 400 });
    }
    console.error("[iot] telemetry ingestion failed", error);
    return NextResponse.json({
      error: "Failed to process telemetry.",
      details: error instanceof Error ? error.message : String(error),
    }, { status: 500 });
  }
}
