import BottleTraceClient from "./BottleTraceClient";

export const dynamic = "force-dynamic";

interface BottleTracePageProps {
  params: Promise<{ traceToken: string }>;
}

export default async function BottleTracePage(props: BottleTracePageProps) {
  const { traceToken } = await props.params;
  const decodedToken = decodeURIComponent(traceToken || "").trim();

  return <BottleTraceClient traceToken={decodedToken} />;
}
