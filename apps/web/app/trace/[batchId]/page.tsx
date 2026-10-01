import { redirect } from "next/navigation";
import { createTraceToken } from "@/lib/trace-token";
import ConsumerTraceClient from "./ConsumerTraceClient";

export const dynamic = "force-dynamic";

interface TracePageProps {
  params: Promise<{ batchId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function TracePage(props: TracePageProps) {
  const { batchId } = await props.params;
  const searchParams = await props.searchParams;
  const rawParam = decodeURIComponent(batchId || "").trim();

  // ── ENFORCE ZERO RAW BATCH ID IN PUBLIC TRACE URL ──
  // If the user visits /trace/HC-2026-443705 (or any raw identifier without "t_"),
  // IMMEDIATELY 307-redirect on the server to the cryptographic token!
  // The raw batch ID will NEVER stay in the user's browser address bar.
  if (rawParam && !rawParam.startsWith("t_")) {
    const jarSerial = typeof searchParams?.j === "string" ? searchParams.j : undefined;
    const token = createTraceToken(rawParam, jarSerial);
    redirect(`/trace/${token}`);
  }

  const jarSerial = typeof searchParams?.j === "string" ? searchParams.j : null;

  return <ConsumerTraceClient initialToken={rawParam} jarSerial={jarSerial} />;
}
