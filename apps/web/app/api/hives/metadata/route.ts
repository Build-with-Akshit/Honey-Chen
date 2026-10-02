import { NextResponse } from "next/server";
import { getDynamicClusterMetadata } from "@/lib/agro-metadata";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const clusterIdParam = searchParams.get("clusterId");
    const clusterId = clusterIdParam ? parseInt(clusterIdParam, 10) : undefined;

    const metadata = await getDynamicClusterMetadata(clusterId);

    return NextResponse.json({
      success: true,
      data: metadata,
      source: "CLOUD_POSTGRESQL_KVIC_SYNC",
    });
  } catch (error: any) {
    console.error("Failed to resolve dynamic hive metadata from cloud database:", error);
    return NextResponse.json(
      { error: "Failed to resolve apiary metadata", message: error?.message },
      { status: 500 }
    );
  }
}
