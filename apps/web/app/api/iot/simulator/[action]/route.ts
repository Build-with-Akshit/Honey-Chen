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
  if (hiveCode === "ALL" && user.role === "ADMIN") {
    return { error: null, status: 200, hive: null };
  }

  const hive = await prisma.hive.findFirst({
    where: {
      hiveCode: hiveCode,
      status: { not: "DELETED" },
    },
    select: { id: true, hiveCode: true, beekeeperId: true },
  });

  if (!hive) {
    if (user.role === "ADMIN") {
      return { error: null, status: 200, hive: null };
    }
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

    const simUrl = getSimulatorBackendUrl();
    const simKey = getSimulatorKey();

    if (action === "fleet") {
      try {
        const [res, dbHives] = await Promise.all([
          fetch(`${simUrl}/api/simulator/fleet/status`, {
            cache: "no-store",
            headers: { "x-simulator-key": simKey },
            signal: AbortSignal.timeout(4000),
          }).catch(() => null),
          prisma.hive.findMany({
            where: { status: { not: "DELETED" } },
            select: { hiveCode: true },
          }),
        ]);

        let fleetHives: Record<string, any> = {};
        if (res && res.ok) {
          const data = await res.json().catch(() => ({}));
          fleetHives = data.hives || {};
        }

        // Guarantee that EVERY registered hive in PostgreSQL exists in fleet status
        for (const dh of dbHives) {
          if (!fleetHives[dh.hiveCode]) {
            fleetHives[dh.hiveCode] = {
              hiveCode: dh.hiveCode,
              status: "STOPPED",
              desiredState: "STOPPED",
              hiveBiologicalActive: true,
              iotDeviceEnabled: true,
              networkConnected: true,
              bufferCount: 0,
              lastSuccessfulSend: null,
              consecutiveFailures: 0,
              totalReadingsSent: 0,
            };
          }
        }

        return NextResponse.json({ hives: fleetHives, timestamp: new Date().toISOString() });
      } catch (e: any) {
        return NextResponse.json({ hives: {}, error: e.message }, { status: 200 });
      }
    }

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

    const actionMap: Record<string, string> = {
      start: "/api/simulator/start",
      stop: "/api/simulator/stop",
      "hive-toggle": "/api/simulator/hive/toggle",
      "iot-toggle": "/api/simulator/iot/toggle",
      "network-toggle": "/api/simulator/network/toggle",
      "sync-buffer": "/api/simulator/network/sync",
      "hive-reset": "/api/simulator/hive/reset",
      "harvest-notify": "/api/simulator/hive/harvest",
    };

    const targetEndpoint = actionMap[action];
    if (!targetEndpoint) {
      return NextResponse.json({ error: `Invalid action '${action}'.` }, { status: 400 });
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

    let targetHiveCodes: string[] | undefined = undefined;
    if (hiveCode === "ALL") {
      const allHives = await prisma.hive.findMany({
        where: { status: { not: "DELETED" } },
        select: { hiveCode: true },
      });
      targetHiveCodes = allHives.map((h) => h.hiveCode);
    }

    const simUrl = getSimulatorBackendUrl();
    const simKey = getSimulatorKey();

    try {
      const res = await fetch(`${simUrl}${targetEndpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-simulator-key": simKey,
        },
        body: JSON.stringify({
          hiveCode,
          hiveCodes: targetHiveCodes,
          active: body.active,
          enabled: body.enabled,
          connected: body.connected,
          behaviorType: body.behaviorType || undefined,
          harvestedKg: body.harvestedKg !== undefined ? Number(body.harvestedKg) : undefined,
          postHarvestGrossKg: body.postHarvestGrossKg !== undefined ? Number(body.postHarvestGrossKg) : undefined,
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
