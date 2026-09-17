import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runPipeline } from "@/lib/pipeline";

export const runtime = "nodejs";

type TelemetryPayload = {
  hiveCode?: unknown;
  hiveId?: unknown;
  temperature?: unknown;
  humidity?: unknown;
  weight?: unknown;
  beeActivity?: unknown;
  battery?: unknown;
};

function expectedDeviceKey(): string | null {
  if (process.env.IOT_DEVICE_KEY) return process.env.IOT_DEVICE_KEY;
  return process.env.NODE_ENV === "production" ? null : "dev-only-iot-device-key";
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

  if (!/^[A-Za-z0-9_-]{1,50}$/.test(hiveCode) || temperature === null || humidity === null || weight === null || beeActivity === null || battery === null) {
    return null;
  }
  return { hiveCode, temperature, humidity, weight, beeActivity, battery };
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
    if (rawBody.length > 4_096) {
      return NextResponse.json({ error: "Telemetry payload is too large." }, { status: 413 });
    }
    const body = JSON.parse(rawBody) as TelemetryPayload;
    const telemetry = validateTelemetry(body);
    if (!telemetry) {
      return NextResponse.json({ error: "Invalid telemetry payload or unit range." }, { status: 400 });
    }

    const allowedHives = process.env.IOT_DEVICE_HIVE_CODES?.split(",").map((code) => code.trim()).filter(Boolean);
    if (allowedHives?.length && !allowedHives.includes(telemetry.hiveCode)) {
      return NextResponse.json({ error: "Device is not provisioned for this hive." }, { status: 403 });
    }

    const targetHive = await prisma.hive.findUnique({ where: { hiveCode: telemetry.hiveCode } });
    if (!targetHive) {
      return NextResponse.json({ error: "Target hive was not found." }, { status: 404 });
    }

    const reading = await prisma.sensorReading.create({
      data: { hiveId: targetHive.id, ...telemetry },
    });
    const pipelineResult = await runPipeline(targetHive.id, telemetry);

    return NextResponse.json({
      success: true,
      reading: { id: reading.id, hiveId: targetHive.id, timestamp: reading.timestamp },
      pipeline: {
        alerts: pipelineResult.alerts.length,
        prediction: pipelineResult.prediction
          ? { score: pipelineResult.prediction.healthScore, risk: pipelineResult.prediction.riskLevel }
          : null,
      },
    }, { status: 201 });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Telemetry body must be valid JSON." }, { status: 400 });
    }
    console.error("[iot] telemetry ingestion failed", error);
    return NextResponse.json({ error: "Failed to process telemetry." }, { status: 500 });
  }
}
