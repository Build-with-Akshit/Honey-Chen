import { redirect } from "next/navigation";
import BottleTraceClient from "./BottleTraceClient";

export const dynamic = "force-dynamic";

interface BottleTracePageProps {
  params: Promise<{ traceToken: string }>;
}

export default async function BottleTracePage(props: BottleTracePageProps) {
  const resolvedParams = await Promise.resolve(props.params);
  const rawToken = resolvedParams?.traceToken || "";
  const decodedToken = decodeURIComponent(rawToken).trim();

  // If this is an industrial bulk drum (HC-2026-... or legacy t_...), redirect to dedicated drum route
  if (decodedToken.startsWith("HC-") || decodedToken.startsWith("t_")) {
    redirect(`/trace/${encodeURIComponent(decodedToken)}`);
  }

  return <BottleTraceClient traceToken={decodedToken} />;
}
