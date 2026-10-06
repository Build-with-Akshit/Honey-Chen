import { redirect } from "next/navigation";
import DrumTraceClient from "./DrumTraceClient";

export const dynamic = "force-dynamic";

interface TracePageProps {
  params: Promise<{ batchId: string }>;
}

export default async function TracePage(props: TracePageProps) {
  const { batchId } = await props.params;
  const rawParam = decodeURIComponent(batchId || "").trim();

  // If a 64-character hex retail bottle trace token is hit on /trace/, route to /trace/bottle/
  if (/^[0-9a-fA-F]{64}$/.test(rawParam)) {
    redirect(`/trace/bottle/${encodeURIComponent(rawParam)}`);
  }

  // Canonical Drum Trace Enforcement:
  // If legacy encrypted token (t_...) is hit, resolve to canonical batchId and 307 redirect
  if (rawParam.startsWith("t_")) {
    const { resolveTraceToken } = await import("@/lib/trace-token");
    const resolved = resolveTraceToken(rawParam);
    if (resolved.valid && resolved.batchId) {
      redirect(`/trace/${encodeURIComponent(resolved.batchId)}`);
    }
  }

  return <DrumTraceClient token={rawParam} />;
}

