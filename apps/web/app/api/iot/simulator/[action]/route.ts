import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

function getSimulatorBackendUrl(): string {
  if (process.env.SIMULATOR_API_URL) {
    return process.env.SIMULATOR_API_URL.replace(/\/+$/, "");
  }
  // If running locally in development, default to local Python FastAPI worker
  if (process.env.NODE_ENV !== "production") {
    return "http://localhost:8080";
  }
  return "https://honey-chan-intelligent-simulator.onrender.com";
}

function getSimulatorKey(): string {
  return process.env.SIMULATOR_API_KEY || process.env.IOT_DEVICE_KEY || "dev-only-iot-device-key";
}

async function verifyHiveOwnership(hiveCode: string, user: { id: number; role: string }) {
  const hive = await prisma.hive.findFirst({
    where: {
      hiveCode: hiveCode,
      status: { not: "DELETED" },
    },
    select: { id: true, hiveCode: true, beekeeperId: true },
  });

  if (!hive) {
    return { error: `Hive '${hiveCode}' not found in registry.`, status: 404, hive: null };
  }

  // Admins can manage any hive; Beekeepers can only manage their own registered hives
  if (user.role === "BEEKEEPER" && hive.beekeeperId !== user.id) {
    return {
      error: `Access Denied: Hive '${hiveCode}' does not belong to your account.`,
      status: 403,
      hive: null,
    };
  }

  return { error: null, status: 200, hive };
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  try {
    const { action } = await params;
    const { user, errorResponse } = await requireAuth(["BEEKEEPER", "ADMIN"]);
    if (errorResponse) return errorResponse;

    if (action !== "status") {
      return NextResponse.json({ error: `Method not allowed for action '${action}'` }, { status: 405 });
    }

    const { searchParams } = new URL(req.url);
    const hiveCode = searchParams.get("hiveCode")?.trim();

    if (!hiveCode) {
      return NextResponse.json({ error: "Missing required 'hiveCode' query parameter." }, { status: 400 });
    }

    const ownership = await verifyHiveOwnership(hiveCode, user!);
    if (ownership.error) {
      return NextResponse.json({ error: ownership.error }, { status: ownership.status });
    }

    const simUrl = getSimulatorBackendUrl();
    const simKey = getSimulatorKey();

    try {
      const res = await fetch(`${simUrl}/api/simulator/status?hiveCode=${encodeURIComponent(hiveCode)}`, {
        cache: "no-store",
        headers: { "x-simulator-key": simKey },
        signal: AbortSignal.timeout(4000),
      });

      if (res.ok) {
        const data = await res.json();
        return NextResponse.json(data);
      } else {
        return NextResponse.json({ status: "UNAVAILABLE", active: false, code: res.status });
      }
    } catch (e: any) {
      return NextResponse.json({
        status: "STOPPED",
        active: false,
        detail: "Simulator service unreachable or offline.",
      });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ action: string }> }
) {
  try {
    const { action } = await params;
    const { user, errorResponse } = await requireAuth(["BEEKEEPER", "ADMIN"]);
    if (errorResponse) return errorResponse;

    if (action !== "start" && action !== "stop") {
      return NextResponse.json({ error: `Invalid action '${action}'. Expected 'start' or 'stop'.` }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const hiveCode = body.hiveCode?.trim();

    if (!hiveCode) {
      return NextResponse.json({ error: "Missing required 'hiveCode' in request body." }, { status: 400 });
    }

    const ownership = await verifyHiveOwnership(hiveCode, user!);
    if (ownership.error) {
      return NextResponse.json({ error: ownership.error }, { status: ownership.status });
    }

    const simUrl = getSimulatorBackendUrl();
    const simKey = getSimulatorKey();

    try {
      const res = await fetch(`${simUrl}/api/simulator/${action}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-simulator-key": simKey,
        },
        body: JSON.stringify({
          hiveCode,
          behaviorType: body.behaviorType || undefined,
        }),
        signal: AbortSignal.timeout(9000),
      });

      const responseData = await res.json().catch(() => null);

      if (!res.ok) {
        return NextResponse.json(
          responseData || { error: `Simulator worker error (HTTP ${res.status})` },
          { status: res.status }
        );
      }

      return NextResponse.json(responseData);
    } catch (netErr: any) {
      return NextResponse.json(
        {
          error: `Cannot reach simulator service at ${simUrl}. Please verify Python simulator is running.`,
          detail: netErr.message,
        },
        { status: 503 }
      );
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
