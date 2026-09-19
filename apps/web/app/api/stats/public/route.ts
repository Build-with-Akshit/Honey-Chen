import { NextResponse } from "next/server";
import { getPublicStats } from "@/lib/public-stats";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const stats = await getPublicStats();
  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    },
  });
}
