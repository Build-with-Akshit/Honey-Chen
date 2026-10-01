import { NextResponse } from "next/server";
import { createTraceToken, getPublicTraceUrl } from "@/lib/trace-token";

export const dynamic = "force-dynamic";

/**
 * Public Trace Token Generator API
 * Used by QR generators, packaging printing, and dashboards to produce
 * cryptographically signed unguessable trace URLs conforming to OWASP anti-enumeration standards.
 */
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const batchId = url.searchParams.get("batchId")?.trim();
    const serial = url.searchParams.get("j")?.trim() || url.searchParams.get("serial")?.trim() || null;

    if (!batchId) {
      return NextResponse.json({ error: "batchId parameter required" }, { status: 400 });
    }

    const token = createTraceToken(batchId, serial);
    const tracePath = `/trace/${token}`;
    const origin = url.origin || "https://honeychain.in";
    const fullUrl = `${origin}${tracePath}`;

    return NextResponse.json({
      batchId,
      serial,
      token,
      tracePath,
      fullUrl,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to generate trace token" }, { status: 500 });
  }
}
