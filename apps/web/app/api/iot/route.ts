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
    const { hiveCode, temperature, humidity, weight, beeActivity } = body;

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

    // 3. Save Sensor Reading to Database
    const reading = await prisma.sensorReading.create({
      data: {
        hiveId: hive.id,
        temperature: temperature,
        humidity: humidity,
        weight: weight,
        beeActivity: beeActivity,
        battery: 100.0, // Mock battery for now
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

    return NextResponse.json({
      message: "Telemetry received successfully",
      readingId: reading.id,
    }, { status: 201 });

  } catch (error: any) {
    console.error("IoT API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const hiveCode = url.searchParams.get("hiveCode");
    const range = url.searchParams.get("range"); // "today" | "7d" | "30d" | "all"
    const limitParam = url.searchParams.get("limit");
    const limit = Math.min(500, Math.max(1, parseInt(limitParam || "30", 10)));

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
      return NextResponse.json({ readings: recentReadings });
    }

    const hive = await prisma.hive.findFirst({
      where: { hiveCode: { equals: hiveCode, mode: "insensitive" } },
      include: {
        aiPredictions: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!hive) {
      return NextResponse.json({ error: "Hive not found" }, { status: 404 });
    }

    // Determine timestamp filter based on range
    let timestampFilter: any = undefined;
    const now = new Date();
    if (range === "today") {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      timestampFilter = { gte: startOfDay };
    } else if (range === "7d") {
      timestampFilter = { gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
    } else if (range === "30d") {
      timestampFilter = { gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    } else if (range === "all") {
      timestampFilter = undefined;
    }

    // Fetch sensor readings for this hive
    let readings = await prisma.sensorReading.findMany({
      where: {
        hiveId: hive.id,
        ...(timestampFilter ? { timestamp: timestampFilter } : {}),
      },
      orderBy: { timestamp: range ? "asc" : "desc" },
      take: range === "all" || range === "30d" || range === "7d" ? 500 : limit,
    });

    // If no readings exist yet for this hive (e.g., brand new hive created in future), auto-seed calibrated reading
    if (readings.length === 0) {
      try {
        const hash = String(hive.hiveCode || hive.id || "1")
          .split("")
          .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        const pRand = (hash % 100) / 100;
        const grossWeight = Number((35.0 + pRand * 8.0).toFixed(2));
        const initTemp = Number((34.2 + pRand * 1.2).toFixed(1));
        const initHum = Number((60.0 + pRand * 6.0).toFixed(1));
        const initAct = Number((0.80 + pRand * 0.16).toFixed(2));

        const createdReading = await prisma.sensorReading.create({
          data: {
            hiveId: hive.id,
            temperature: initTemp,
            humidity: initHum,
            weight: grossWeight,
            beeActivity: initAct,
            battery: 98.0,
          },
        });
        readings = [createdReading];
      } catch (seedErr) {
        console.warn("[iot-route] Auto-seed error for new hive:", seedErr);
      }
    }

    // First recorded reading timestamp for real history boundary
    const firstReading = await prisma.sensorReading.findFirst({
      where: { hiveId: hive.id },
      orderBy: { timestamp: "asc" },
      select: { timestamp: true },
    });

    // Real harvest batches for this hive
    const honeyBatches = await prisma.honeyBatch.findMany({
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
    });

    const harvestEvents = honeyBatches.map((b) => ({
      id: b.id,
      batchId: b.batchId,
      harvestDate: b.harvestDate ? b.harvestDate.toISOString() : b.createdAt ? b.createdAt.toISOString() : new Date().toISOString(),
      quantityKg: Number(b.quantity || 0),
      honeyType: b.honeyType || "Raw Honey",
    }));

    return NextResponse.json({
      hiveCode: hive.hiveCode,
      hiveId: hive.id,
      location: hive.location,
      flowerSource: hive.flowerSource,
      beeColonyType: hive.beeColonyType,
      installationDate: hive.installationDate ? hive.installationDate.toISOString() : null,
      firstReadingDate: firstReading?.timestamp ? firstReading.timestamp.toISOString() : hive.createdAt ? hive.createdAt.toISOString() : null,
      readings,
      harvestEvents,
      latestPrediction: hive.aiPredictions[0] || null,
      serverTime: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[iot-get] Error fetching telemetry:", error);
    return NextResponse.json({ error: "Failed to fetch telemetry" }, { status: 500 });
  }
}

