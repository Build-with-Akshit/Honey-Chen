import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface TracePageProps {
  params: Promise<{ batchId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function TracePage(props: TracePageProps) {
  const { batchId } = await props.params;
  const searchParams = await props.searchParams;
  const rawParam = decodeURIComponent(batchId || "").trim();

  const queryParam = searchParams?.j || searchParams?.serial;
  const qs = queryParam ? `?j=${encodeURIComponent(String(queryParam))}` : "";

  // Synchronize and route every trace request directly to the modern Bottle Provenance Passport
  redirect(`/trace/bottle/${encodeURIComponent(rawParam)}${qs}`);
}

