"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import DangerTakeover from "@/components/ui/DangerTakeover";

function StatusGlyph({
  state,
  size = 56,
}: {
  state: "ok" | "fail" | "warn" | "pending";
  size?: number;
}) {
  const s = { width: size, height: size };
  if (state === "ok")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "9999px", background: "var(--ink)", color: "var(--paper)" }}
        aria-hidden
      >
        <AppIcon name="check" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "fail")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "22%", background: "#dc2626", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="cross" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "warn")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "9999px", background: "#f59e0b", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="warn" size={size * 0.55} ariaLabel="" />
      </span>
    );
  return (
    <span
      className="flex items-center justify-center"
      style={{ ...s, borderRadius: "9999px", background: "var(--bg-muted)", color: "var(--ink-soft)" }}
      aria-hidden
    >
      <AppIcon name="pending" size={size * 0.55} ariaLabel="" />
    </span>
  );
}

export default function ConsumerTracePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const rawBatchId = params.batchId as string;
  const batchId = rawBatchId ? decodeURIComponent(rawBatchId) : "";
  const router = useRouter();

  const [data, setData] = useState<any>(() => {
    // SWR: show cached data instantly while revalidating
    if (typeof window !== "undefined" && batchId) {
      try {
        const cached = localStorage.getItem(`trace_${batchId}`);
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState("");
  const [dangerAcked, setDangerAcked] = useState(false);

  const fetchConsumerPassport = useCallback(async () => {
    if (!batchId) return;
    try {
      if (!data) setLoading(true);
      const jParam = searchParams.get("j");
      const sParam = searchParams.get("s");
      let url = `/api/trace/${encodeURIComponent(batchId)}`;
      const q = new URLSearchParams();
      if (jParam) q.set("j", jParam);
      if (sParam) q.set("s", sParam);
      if (q.toString()) url += `?${q.toString()}`;

      const res = await fetch(url);
      if (!res.ok) {
        const errData = await res.json();
        setError(errData.error || "Batch not found on the blockchain registry.");
        return;
      }
      const json = await res.json();
      setData(json);
      // Cache response for instant revisit
      try { localStorage.setItem(`trace_${batchId}`, JSON.stringify(json)); } catch {}
    } catch (err: any) {
      console.error("Trace load error:", err);
      if (!data) setError("Failed to fetch honey authenticity data.");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  useEffect(() => {
    fetchConsumerPassport();
  }, [fetchConsumerPassport]);

  if (loading && !data) {
    return (
      <div className="mx-auto min-h-[100dvh] w-full max-w-[480px] px-4 py-10" aria-busy="true">
        <div className="skeleton h-8 w-28 rounded-lg" />
        <div className="card mt-6 space-y-4 text-center p-6">
          <div className="skeleton mx-auto h-16 w-16 rounded-full" />
          <div className="skeleton h-7 w-3/4 mx-auto rounded-md" />
          <div className="skeleton h-4 w-1/2 mx-auto rounded-md" />
        </div>
        <div className="card mt-4 space-y-3 p-5">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
          <div className="skeleton h-4 w-4/5 rounded" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col items-center justify-center px-4 text-center py-12">
        <StatusGlyph state="warn" size={64} />
        <h1 className="text-xl font-black mt-4 text-gray-900 font-[family-name:var(--font-outfit)]">
          Honey Batch Not Found
        </h1>
        <p className="text-sm text-gray-600 mt-2 max-w-xs">
          This QR code is not registered on the official HoneyChain registry.
        </p>
        <p className="mt-2 font-mono text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-lg">
          {decodeURIComponent(batchId)}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all"
        >
          <AppIcon name="home" size={16} ariaLabel="" />
          <span>HoneyChain Home</span>
        </Link>
      </div>
    );
  }

  const isTampered = !!data.tampered;
  const isRecalled = !!data.recalled;
  const inDanger = isTampered || isRecalled;
  const verdictState = inDanger ? "fail" : data.verified ? "ok" : "warn";

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-[480px] px-4 pb-12 pt-3 font-sans">
      {/* Danger Takeover Modal if batch is compromised */}
      <DangerTakeover
        open={inDanger && !dangerAcked}
        kind={isTampered ? "tamper" : "recall"}
        reason={data.recallReason || (isTampered ? "Cryptographic hash mismatch" : "Product recall active")}
        onAcknowledge={() => setDangerAcked(true)}
      />

      {/* ── Top Bar: Brand and Batch Identifier ── */}
      <header className="flex items-center justify-between gap-2 py-2.5 border-b border-amber-200/60 mb-4">
        <div className="flex items-center gap-2">
          <Image src="/apple-icon.png" alt="HoneyChain" width={22} height={22} className="rounded-md object-contain shadow-2xs" />
          <span className="font-bold text-xs tracking-wider uppercase text-amber-900 font-[family-name:var(--font-outfit)]">
            HoneyChain
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-extrabold border border-amber-300">
            KVIC
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-bold text-gray-500 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/80">
            {data.batchId || batchId}
          </span>
        </div>
      </header>

      {/* ── Verdict Hero Banner ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-sm p-6 text-center relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col items-center">
          <div className="mb-3">
            <StatusGlyph state={verdictState} size={64} />
          </div>

          <h1 className="text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight inline-flex items-center justify-center gap-2 flex-wrap">
            {isTampered ? (
              <>Tampering Detected <AppIcon name="warn" size={22} ariaLabel="" className="text-red-600" /></>
            ) : isRecalled ? (
              <>Batch Recalled <AppIcon name="cross" size={22} ariaLabel="" className="text-red-600" /></>
            ) : (
              <>Genuine Pure Honey <AppIcon name="check" size={22} ariaLabel="" className="text-emerald-600" /></>
            )}
          </h1>

          <p className="text-xs font-semibold text-gray-500 mt-1">
            {isTampered
              ? "Cryptographic verification failed — Do not consume"
              : isRecalled
              ? "Recalled by safety authorities"
              : "Verified on HoneyChain Blockchain"}
          </p>

          {/* Trust Score Bar */}
          <div className="w-full mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-600">
              Trust & Authenticity
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-amber-950 font-mono">
                {data.trustScore}
              </span>
              <span className="text-[11px] font-semibold text-gray-400">/ 100</span>
            </div>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                data.trustScore > 85 ? "bg-emerald-500" : data.trustScore > 60 ? "bg-amber-500" : "bg-red-500"
              }`}
              style={{ width: `${data.trustScore}%` }}
            />
          </div>
        </div>
      </section>

      {/* ── Every Bottle's Full Truth (Farmer & Flora Details) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3.5">
        <h2 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)] flex items-center justify-between">
          <span>Batch & Packaging Custody Truth</span>
          <span className="text-[10px] font-mono text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md">
            {data.batchId}
          </span>
        </h2>

        <div className="divide-y divide-gray-100 text-xs">
          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="profile" size={14} ariaLabel="" />
              <span>Beekeeper</span>
            </span>
            <span className="font-bold text-gray-900 text-right">
              {data.beekeeper?.name}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="store" size={14} ariaLabel="" />
              <span>Village / Apiary Area</span>
            </span>
            <span className="font-semibold text-gray-800 text-right">
              {data.originLocation}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="flower" size={14} ariaLabel="" />
              <span>Flower Source</span>
            </span>
            <span className="font-bold text-amber-900 text-right">
              {data.honeyType}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="weight" size={14} ariaLabel="" />
              <span>Net Weight</span>
            </span>
            <span className="font-bold text-gray-900 text-right">
              {data.quantityKg} KG
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="batches" size={14} ariaLabel="" />
              <span>Harvest Date</span>
            </span>
            <span className="font-semibold text-gray-800 text-right">
              {data.harvestDate}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="lab" size={14} ariaLabel="" />
              <span>Lab Test Purity</span>
            </span>
            {data.quality?.tested && data.quality?.status === "PASS" ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <AppIcon name="check" size={12} ariaLabel="" />
                <span>Certified Pure</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                <AppIcon name="pending" size={12} ariaLabel="" />
                <span>Pending Verification</span>
              </span>
            )}
          </div>
        </div>

        {/* Lab Parameters pill row — only shown when lab test is completed */}
        {data.quality?.tested && data.quality?.status === "PASS" && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">Moisture</span>
              <span className="text-xs font-bold text-gray-800">{data.quality?.moisture}%</span>
              <span className="text-[9px] text-emerald-600 block">&lt; 20% (Govt OK)</span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">F/G Ratio</span>
              <span className="text-xs font-bold text-gray-800">
                {data.quality?.fructose && data.quality?.glucose
                  ? (data.quality.fructose / data.quality.glucose).toFixed(2)
                  : "—"}
              </span>
              <span className="text-[9px] text-emerald-600 block">Natural</span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">HMF Level</span>
              <span className="text-xs font-bold text-gray-800">{data.quality?.hmf} mg/kg</span>
              <span className="text-[9px] text-emerald-600 block">&lt; 80 mg/kg</span>
            </div>
          </div>
        )}
      </section>



      {/* ── Honey's Traceability Journey Timeline ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3">
        <h2 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)]">
          This Honey&apos;s Journey
        </h2>

        <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-amber-200">
          {(data.journey && data.journey.length > 0) ? (
            data.journey.map((step: any, idx: number) => {
              // Map stage names to icons and colors
              const stageConfig: Record<string, { icon: IconKey; bg: string; label: string }> = {
                HARVEST: { icon: "hives", bg: "bg-amber-500", label: "Harvested from Apiary" },
                PROCESSING: { icon: "factory", bg: "bg-amber-600", label: "Centrifugal Filtration & Cold Settling" },
                LAB_TESTING: { icon: "lab", bg: "bg-emerald-600", label: "NABL Quality Laboratory Testing" },
                QUALITY_TESTED: { icon: "lab", bg: "bg-emerald-600", label: "Quality Tested & Certified" },
                PACKAGING: { icon: "batches", bg: "bg-amber-800", label: "Packaged & Tamper-Proof Sealed" },
                DISTRIBUTION: { icon: "truck", bg: "bg-blue-600", label: "Distribution & Transit" },
                RETAIL: { icon: "store", bg: "bg-violet-600", label: "Retail Delivery" },
                RECALLED: { icon: "warn", bg: "bg-red-600", label: "Batch Recalled" },
              };
              const config = stageConfig[step.stage] || { icon: "batches" as IconKey, bg: "bg-gray-500", label: step.stage };
              return (
                <div key={idx} className="relative flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full ${config.bg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10`}>
                    <AppIcon name={config.icon} size={14} ariaLabel="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-900">{config.label}</p>
                    <p className="text-[11px] text-gray-500">
                      {step.location || data.originLocation}{step.timestamp ? ` · ${new Date(step.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}` : ""}
                    </p>
                    {step.actorName && (
                      <p className="text-[10px] text-gray-400 mt-0.5">by {step.actorName}</p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            /* Fallback: if no journey events exist yet, show just the harvest */
            <div className="relative flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10">
                <AppIcon name="hives" size={14} ariaLabel="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900">Harvested from Apiary</p>
                <p className="text-[11px] text-gray-500">
                  {data.originLocation} · {data.harvestDate}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Blockchain Certificate Receipt Card ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-xs p-5 mt-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <AppIcon name="verify" size={14} ariaLabel="" />
            <span>Blockchain Cryptographic Receipt</span>
          </span>
          {data.blockchain?.verified ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <AppIcon name="check" size={10} ariaLabel="" />
              <span>Verified</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              <AppIcon name="pending" size={10} ariaLabel="" />
              <span>Pending</span>
            </span>
          )}
        </div>

        <p className="text-[11px] font-mono break-all text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
          {data.blockchain?.txHash}
        </p>

        <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
          <span>Network: Sepolia Testnet</span>
          <a
            href={`https://sepolia.etherscan.io/tx/${data.blockchain?.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-700 hover:text-amber-900 font-bold underline cursor-pointer"
          >
            View on Etherscan ↗
          </a>
        </div>
      </section>
    </div>
  );
}
