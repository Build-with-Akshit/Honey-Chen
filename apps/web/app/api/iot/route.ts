import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


// Secret key to verify the request is coming from a real ESP32 device
// Evaluated at request time so Next.js build-time page data collection doesn't crash.
function getExpectedDeviceKey(): string {
  return process.env.IOT_DEVICE_KEY || "dev-only-iot-device-key";
}

// Ensure AI API URL is properly set, fallback to Render URL
const AI_API_URL = process.env.AI_API_URL || "https://honey-chan.onrender.com";

export async function POST(req: Request) {
  try {
    // 1. Verify Device Key
    const expectedKey = getExpectedDeviceKey();
    if (!expectedKey && process.env.NODE_ENV === "production") {
      console.error("[iot] IOT_DEVICE_KEY environment variable is not configured.");
      return NextResponse.json({ error: "Server configuration error: IOT_DEVICE_KEY missing" }, { status: 500 });
    }

    const deviceKey = req.headers.get("x-device-key");
    if (!deviceKey || (expectedKey && deviceKey !== expectedKey)) {
      return NextResponse.json({ error: "Unauthorized device" }, { status: 401 });
    }

    const body = await req.json();
    const { hiveCode, temperature, humidity, weight, beeActivity, battery } = body;

    if (!hiveCode || temperature === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 2. Find Hive in Database
    const hive = await prisma.hive.findUnique({
      where: { hiveCode: hiveCode },
    });

    if (!hive) {
      return NextResponse.json({ error: "Hive not found" }, { status: 404 });
    }

    // Preserve original sense/sample timestamp from edge buffer (Event Time vs Ingestion Time)
    let sensedTimestamp: Date | undefined = undefined;
    const rawTs = body.timestamp || body.rawData?.timestamp;
    if (typeof rawTs === "string" || typeof rawTs === "number") {
      const parsedDate = new Date(rawTs);
      if (!isNaN(parsedDate.getTime())) {
        sensedTimestamp = parsedDate;
      }
    }

    // 3. Save Sensor Reading to Database (Real hardware battery telemetry)
    const reading = await prisma.sensorReading.create({
      data: {
        hiveId: hive.id,
        temperature: temperature,
        humidity: humidity,
        weight: weight,
        beeActivity: beeActivity,
        battery: battery !== undefined && battery !== null ? Number(battery) : null,
        ...(sensedTimestamp ? { timestamp: sensedTimestamp } : {}),
      },
    });

    // 4. Call AI Microservice for Health Prediction
    try {
      const aiResponse = await fetch(`${AI_API_URL}/analyze/hive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hive_id: hiveCode,
          temperature: temperature,
          humidity: humidity,
          weight: weight,
          bee_activity: beeActivity,
        }),
      });

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        
        // Save the AI prediction back to our database
        await prisma.aiPrediction.create({
          data: {
            hiveId: hive.id,
            healthScore: aiData.health_score,
            riskLevel: aiData.risk_level,
            productivityPrediction: aiData.estimated_harvest_kg,
            productivityConfidence: aiData.confidence_score,
            predictionWindowDays: aiData.harvest_window_days,
            explanation: JSON.stringify(aiData.observations),
            recommendation: aiData.recommendation,
          }
        });
        
        console.log(`✅ Saved AI Prediction for Hive ${hiveCode}: Risk = ${aiData.risk_level}`);
      } else {
        console.error("AI API returned error:", await aiResponse.text());
      }
    } catch (aiErr) {
      console.error("Failed to connect to AI Microservice:", aiErr);
    }

    iotResponseCache.clear();

    return NextResponse.json({
      message: "Telemetry received successfully",
      readingId: reading.id,
    }, { status: 201 });

  } catch (error: any) {
    console.error("IoT API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

interface CachedIotResponse {
  data: any;
  cachedAt: number;
}
const iotResponseCache = new Map<string, CachedIotResponse>();
const IOT_CACHE_TTL_MS = 2500; // 2.5s in-memory cache to eliminate repetitive Supabase egress

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const hiveCode = url.searchParams.get("hiveCode");
    const range = url.searchParams.get("range"); // "today" | "7d" | "30d" | "all"
    const limitParam = url.searchParams.get("limit");
    const limit = Math.min(500, Math.max(1, parseInt(limitParam || "30", 10)));
    const latestOnly = url.searchParams.get("latestOnly") === "true";
    const forceFresh = url.searchParams.get("fresh") === "true" || req.headers.get("x-fresh") === "true";

    const cacheKey = `${hiveCode || "ALL"}_${range || "default"}_${limit}_${latestOnly}`;
    if (!forceFresh) {
      const cached = iotResponseCache.get(cacheKey);
      if (cached && Date.now() - cached.cachedAt < IOT_CACHE_TTL_MS) {
        return NextResponse.json(cached.data);
      }
    }

    const action = url.searchParams.get("action");
    if (action === "hives" || hiveCode?.toUpperCase() === "ALL") {
      const activeHives = await prisma.hive.findMany({
        where: { status: { not: "DELETED" } },
        select: { id: true, hiveCode: true, status: true, location: true },
        orderBy: { hiveCode: "asc" },
      });
      const payload = {
        hives: activeHives.map((h) => ({ hiveCode: h.hiveCode, status: h.status, location: h.location })),
      };
      iotResponseCache.set(cacheKey, { data: payload, cachedAt: Date.now() });
      return NextResponse.json(payload);
    }

    if (!hiveCode) {
      const recentReadings = await prisma.sensorReading.findMany({
        take: limit,
        orderBy: { timestamp: "desc" },
        include: {
          hive: {
            select: { id: true, hiveCode: true, flowerSource: true, location: true },
          },
        },
      });
      const payload = { readings: recentReadings };
      iotResponseCache.set(cacheKey, { data: payload, cachedAt: Date.now() });
      return NextResponse.json(payload);
    }

    const hive = await prisma.hive.findFirst({
      where: { hiveCode: { equals: hiveCode, mode: "insensitive" } },
      include: {
        aiPredictions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!hive) {
      return NextResponse.json({ error: "Hive not found" }, { status: 404 });
    }

    // Fast-path for live polling: only fetch 1 reading and prediction without full history overhead
    if (latestOnly) {
      const [latestReading, latestEdgePred] = await Promise.all([
        prisma.sensorReading.findFirst({
          where: { hiveId: hive.id },
          orderBy: { timestamp: "desc" },
        }),
        prisma.aiPrediction.findFirst({
          where: {
            hiveId: hive.id,
            explanation: { startsWith: "{" },
          },
          orderBy: { id: "desc" },
        }),
      ]);

      let latestSource: "DIGITAL_TWIN_SIMULATOR" | "ESP32_HARDWARE" | "UNKNOWN" = "UNKNOWN";
      let edgeDiagnostics: any = null;
      if (latestEdgePred?.explanation) {
        try {
          edgeDiagnostics = JSON.parse(latestEdgePred.explanation);
        } catch { }
      }
      for (const pred of hive.aiPredictions) {
        if (!pred?.explanation) continue;
        const exp = pred.explanation;
        if (!edgeDiagnostics && typeof exp === "string" && exp.trim().startsWith("{")) {
          try {
            edgeDiagnostics = JSON.parse(exp);
          } catch { }
        }
        if (
          exp.includes("DIGITAL_TWIN_SIMULATOR") ||
          exp.includes("HoneyChain-ESP32-S3-v2.4") ||
          exp.includes("HoneyChain-ESP32-S3-v4.0") ||
          exp.includes("UrBAN-TinyML-INT8-Multimodal") ||
          exp.includes("DeepLearning-Multimodal-GRU") ||
          exp.includes("Virtual ESP32")
        ) {
          latestSource = "DIGITAL_TWIN_SIMULATOR";
          break;
        }
        if (exp.includes("ESP32_HARDWARE") || exp.includes("Hardware-Sensor-Cluster")) {
          latestSource = "ESP32_HARDWARE";
          break;
        }
      }

      const payload = {
        hiveCode: hive.hiveCode,
        hiveId: hive.id,
        location: hive.location,
        flowerSource: hive.flowerSource,
        beeColonyType: hive.beeColonyType,
        readings: latestReading ? [latestReading] : [],
        latestPrediction: hive.aiPredictions[0] || null,
        edgeDiagnostics,
        latestSource,
        serverTime: new Date().toISOString(),
      };

      iotResponseCache.set(cacheKey, { data: payload, cachedAt: Date.now() });
      return NextResponse.json(payload);
    }

    // Determine timestamp filter based on range
    let timestampFilter: any = undefined;
    const now = new Date();
    if (range === "today") {
      const startOfToday = new Date(now);
      startOfToday.setHours(0, 0, 0, 0);
      timestampFilter = { gte: startOfToday };
    } else if (range === "7d") {
      timestampFilter = { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
    } else if (range === "30d") {
      timestampFilter = { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    } else if (range === "all") {
      timestampFilter = undefined;
    }

    // Fetch sensor readings, first reading boundary, and harvest batches concurrently
    // Always order by timestamp: "desc" to ensure the absolute most recent readings are returned
    const [readings, firstReading, honeyBatches, latestEdgePred] = await Promise.all([
      prisma.sensorReading.findMany({
        where: {
          hiveId: hive.id,
          ...(timestampFilter ? { timestamp: timestampFilter } : {}),
        },
        orderBy: { timestamp: "desc" },
        take: range === "all" || range === "30d" || range === "7d" ? 500 : limit,
      }),
      prisma.sensorReading.findFirst({
        where: { hiveId: hive.id },
        orderBy: { timestamp: "asc" },
        select: { timestamp: true },
      }),
      prisma.honeyBatch.findMany({
        where: { hiveId: hive.id },
        select: {
          id: true,
          batchId: true,
          harvestDate: true,
          quantity: true,
          honeyType: true,
          createdAt: true,
        },
        orderBy: { harvestDate: "desc" },
      }),
      prisma.aiPrediction.findFirst({
        where: {
          hiveId: hive.id,
          explanation: { startsWith: "{" },
        },
        orderBy: { id: "desc" },
      }),
    ]);

    const harvestEvents = honeyBatches.map((b) => ({
      id: b.id,
      batchId: b.batchId,
      harvestDate: b.harvestDate ? b.harvestDate.toISOString() : b.createdAt ? b.createdAt.toISOString() : new Date().toISOString(),
      quantityKg: Number(b.quantity || 0),
      honeyType: b.honeyType || "Raw Honey",
    }));

    // For timeline / chart view (when range is specified), return chronologically (ascending)
    const formattedReadings = range ? [...readings].reverse() : readings;

    let latestSource: "DIGITAL_TWIN_SIMULATOR" | "ESP32_HARDWARE" | "UNKNOWN" = "UNKNOWN";
    let edgeDiagnostics: any = null;
    if (latestEdgePred?.explanation) {
      try {
        edgeDiagnostics = JSON.parse(latestEdgePred.explanation);
      } catch { }
    }
    for (const pred of hive.aiPredictions) {
      if (!pred?.explanation) continue;
      const exp = pred.explanation;
      if (!edgeDiagnostics && typeof exp === "string" && exp.trim().startsWith("{")) {
        try {
          edgeDiagnostics = JSON.parse(exp);
        } catch { }
      }
      if (
        exp.includes("DIGITAL_TWIN_SIMULATOR") ||
        exp.includes("HoneyChain-ESP32-S3-v2.4") ||
        exp.includes("HoneyChain-ESP32-S3-v4.0") ||
        exp.includes("UrBAN-TinyML-INT8-Multimodal") ||
        exp.includes("DeepLearning-Multimodal-GRU") ||
        exp.includes("Virtual ESP32")
      ) {
        latestSource = "DIGITAL_TWIN_SIMULATOR";
        break;
      }
      if (
        exp.includes("ESP32_HARDWARE") ||
        (exp.includes("HoneyChain-ESP32-v2.4") && !exp.includes("HoneyChain-ESP32-S3-v2.4"))
      ) {
        latestSource = "ESP32_HARDWARE";
        break;
      }
    }

    const fullPayload = {
      hiveCode: hive.hiveCode,
      hiveId: hive.id,
      location: hive.location,
      flowerSource: hive.flowerSource,
      beeColonyType: hive.beeColonyType,
      installationDate: hive.installationDate ? hive.installationDate.toISOString() : null,
      firstReadingDate: firstReading?.timestamp ? firstReading.timestamp.toISOString() : hive.createdAt ? hive.createdAt.toISOString() : null,
      readings: formattedReadings,
      harvestEvents,
      latestPrediction: hive.aiPredictions[0] || null,
      edgeDiagnostics,
      latestSource,
      serverTime: new Date().toISOString(),
    };

    iotResponseCache.set(cacheKey, { data: fullPayload, cachedAt: Date.now() });
    return NextResponse.json(fullPayload);
  } catch (error: any) {
    console.error("[iot-get] Error fetching telemetry:", error);
    return NextResponse.json({ error: "Failed to fetch telemetry" }, { status: 500 });
  }
}

