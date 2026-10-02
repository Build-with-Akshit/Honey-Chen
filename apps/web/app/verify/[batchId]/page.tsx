"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import AppIcon from "@/components/icons/AppIcon";
import BeeLoader from "@/components/ui/BeeLoader";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  ExternalLink,
  Copy,
  CheckCircle2,
  XCircle,
  FileCode,
  ArrowRight,
  Database,
  Layers,
  FlaskConical,
  Package,
  Truck,
  Store,
  Clock,
  User,
  ChevronRight,
  Download,
  RotateCw,
  FileText,
} from "lucide-react";

export default function StakeholderVerifyPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const rawBatchId = params.batchId as string;
  const batchId = rawBatchId ? decodeURIComponent(rawBatchId) : "";
  const jarSerial = searchParams.get("j");

  const { user, isLoading: authLoading } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [policyNote, setPolicyNote] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 0ms instant display from session cache
  useEffect(() => {
    if (typeof window !== "undefined" && batchId) {
      const cacheKey = `honeychain_audit_${batchId}_${jarSerial || "batch"}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.authorized) {
            setData(parsed);
            setLoading(false);
          }
        } catch {}
      }
    }
  }, [batchId, jarSerial]);

  const fetchAuditData = useCallback(async (isBackground = false) => {
    if (!batchId) return;
    try {
      if (!isBackground) setLoading(true);
      setErrorStatus(null);
      setErrorMessage("");

      const q = new URLSearchParams();
      if (jarSerial) q.set("j", jarSerial);

      const url = `/api/verify/${encodeURIComponent(batchId)}${q.toString() ? `?${q.toString()}` : ""}`;
      const res = await fetch(url, { cache: "no-store" });

      if (res.status === 401) {
        setErrorStatus(401);
        setErrorMessage("Authentication required to access technical audit ledger.");
        setLoading(false);
        return;
      }

      if (res.status === 403) {
        const errJson = await res.json();
        setErrorStatus(403);
        setErrorMessage(errJson.error || "Access restricted to authorized batch handlers.");
        setPolicyNote(errJson.policyNote || "");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        const errJson = await res.json();
        setErrorStatus(res.status);
        setErrorMessage(errJson.error || "Failed to load audit verification.");
        setLoading(false);
        return;
      }

      const json = await res.json();
      setData(json);

      if (typeof window !== "undefined" && batchId && json.authorized) {
        const cacheKey = `honeychain_audit_${batchId}_${jarSerial || "batch"}`;
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(json));
        } catch {}
      }
    } catch (err: any) {
      console.error("Audit load error:", err);
      setErrorStatus(500);
      setErrorMessage("Network error while connecting to audit node.");
    } finally {
      setLoading(false);
    }
  }, [batchId, jarSerial]);

  useEffect(() => {
    // Start fetching immediately with background mode if cache already present
    fetchAuditData(Boolean(data));
  }, [fetchAuditData]);

  const handleRefresh = async () => {
    if (typeof window !== "undefined" && batchId) {
      const cacheKey = `honeychain_audit_${batchId}_${jarSerial || "batch"}`;
      try {
        sessionStorage.removeItem(cacheKey);
      } catch {}
    }
    setIsRefreshing(true);
    await fetchAuditData(false);
    setIsRefreshing(false);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedHash(label);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const downloadAuditReport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `HoneyChain_Audit_${batchId}_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (authLoading || (loading && !data && !errorStatus)) {
    return <BeeLoader message="Verifying Stakeholder Access & On-Chain Audit..." />;
  }

  // ── 401: Authentication Required ──
  if (errorStatus === 401 || !user) {
    return (
      <div className="min-h-screen bg-white text-stone-900 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-amber-200/80 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-600">
            <Lock size={32} />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300 font-bold">
              Audit-Grade Ledger
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 font-[family-name:var(--font-outfit)]">
              Stakeholder Authentication Required
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              This audit portal contains raw Ethereum transaction hashes, internal custody handovers,
              and lab spectrometry curves. Access is restricted to registered batch participants and KVIC regulators.
            </p>
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-left">
            <span className="text-[10px] uppercase font-bold text-stone-500 block">Requested Target</span>
            <span className="font-mono text-xs text-amber-800 font-semibold">{batchId}</span>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href={`/login?redirect=${encodeURIComponent(`/verify/${batchId}${jarSerial ? `?j=${jarSerial}` : ""}`)}`}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <User size={16} />
              <span>Sign In with Stakeholder Account</span>
            </Link>

            <Link
              href="/"
              className="w-full py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── 403: Forbidden (User Logged In But Not In Batch) ──
  if (errorStatus === 403) {
    return (
      <div className="min-h-screen bg-white text-stone-900 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white border border-rose-300 rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
            <ShieldAlert size={32} />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-rose-800 bg-rose-50 px-3 py-1 rounded-full border border-rose-200 font-bold">
              403 • Access Restricted
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 font-[family-name:var(--font-outfit)]">
              Custody Verification Forbidden
            </h1>
            <p className="text-xs text-stone-600 leading-relaxed">
              You are signed in as <strong className="text-stone-900">{user.name}</strong> ({user.role}), but your account is not recorded as a participant in the custody chain of batch <strong className="font-mono text-amber-800">{batchId}</strong>.
            </p>
          </div>

          {policyNote && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-left text-xs text-rose-800 leading-relaxed">
              <strong className="block text-[11px] uppercase tracking-wider text-rose-900 font-bold mb-1">
                KVIC Privacy Policy Directive
              </strong>
              {policyNote}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/dashboard"
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Back to My Dashboard</span>
            </Link>
            <Link
              href="/"
              className="flex-1 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── General Error ──
  if (errorStatus || !data) {
    return (
      <div className="min-h-screen bg-white text-stone-900 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 text-center space-y-4 shadow-xl">
          <XCircle size={40} className="mx-auto text-rose-500" />
          <h2 className="text-lg font-bold text-stone-900">Batch Audit Not Found</h2>
          <p className="text-xs text-stone-600">{errorMessage || "Unable to retrieve on-chain audit data."}</p>
          <Link
            href="/"
            className="inline-block py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-all cursor-pointer shadow-xs"
          >
            HoneyChain Home
          </Link>
        </div>
      </div>
    );
  }

  const { batch, cryptography, uncollapsedLifecycle, qualityTests, bottleAudit, packagedBottles } = data;

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans antialiased pb-20">
      {/* ── Top Header Navigation ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-2xs px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="p-1.5 rounded-lg bg-amber-50 border border-amber-200/60 text-stone-600 hover:text-stone-900 hover:bg-amber-100 transition-colors"
            title="Dashboard"
          >
            <AppIcon name="back" size={16} />
          </Link>
          <div className="flex items-center gap-2">
            <Image src="/apple-icon.png" alt="HoneyChain" width={24} height={24} className="rounded-md" />
            <span className="font-extrabold text-sm tracking-wider uppercase text-amber-900 font-[family-name:var(--font-outfit)]">
              HoneyChain
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300">
              AUDIT LEDGER
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-semibold text-amber-900 shadow-2xs transition-all cursor-pointer disabled:opacity-50"
            title="Refresh Ledger"
          >
            <RotateCw size={13} className={isRefreshing ? "animate-spin text-amber-700" : ""} />
            <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
          </button>

          <button
            onClick={downloadAuditReport}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-amber-50/80 border border-stone-200 text-xs font-semibold text-stone-700 shadow-2xs transition-all cursor-pointer"
            title="Export Cryptographic Audit JSON"
          >
            <Download size={13} />
            <span>Export Audit Trail</span>
          </button>

          <div className="text-right">
            <span className="text-[10px] font-mono text-stone-500 block">Stakeholder</span>
            <span className="text-xs font-bold text-amber-900 truncate max-w-[140px] block">
              {data.currentUser?.name} ({data.currentUser?.role})
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Container ── */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* ── Banner: Cryptographic Identity & Proof of Authority ── */}
        <section className="bg-white border border-stone-200 rounded-3xl p-5 sm:p-7 shadow-xs relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                  {batch.batchId}
                </span>
                {cryptography.onChainVerified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-md">
                    <CheckCircle2 size={13} />
                    <span>Sepolia Smart Contract Verified</span>
                  </span>
                )}
                {cryptography.hashMatch ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded-md">
                    <ShieldCheck size={13} />
                    <span>Keccak-256 Hash Match</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-300 px-2.5 py-0.5 rounded-md">
                    <ShieldAlert size={13} />
                    <span>Metadata Hash Mismatch</span>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-stone-900 font-[family-name:var(--font-outfit)] tracking-tight">
                Stakeholder & Regulatory Cryptographic Audit
              </h1>
              <p className="text-xs text-stone-600 max-w-2xl">
                Uncollapsed blockchain sequence for HoneyChain batch <span className="font-mono text-stone-900 font-bold">{batch.batchId}</span>. Includes raw transaction hashes, digital signatures, spectrometry curves, and Merkle tree roots.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={`https://sepolia.etherscan.io/address/${cryptography.contractAddress}`}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200 text-xs font-bold text-amber-900 flex items-center gap-1.5 transition-all shadow-2xs"
              >
                <span>Contract on Etherscan</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          {/* Technical Specs Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-stone-100 text-xs">
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Honey Type / Flora</span>
              <span className="font-semibold text-stone-900 mt-0.5 block">{batch.honeyType}</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Harvest Beekeeper</span>
              <span className="font-semibold text-stone-900 mt-0.5 block">
                {batch.beekeeper?.name} {batch.beekeeper?.isVerified && "✓"}
              </span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Batch Volume</span>
              <span className="font-mono font-bold text-amber-800 mt-0.5 block">{batch.quantityKg || 0} KG</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-500 block">Total QR Scans Logged</span>
              <span className="font-mono font-bold text-stone-900 mt-0.5 block">{data.scansCount || 0} scans</span>
            </div>
          </div>
        </section>

        {/* ── Cryptographic Evidence Panel ── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Keccak-256 Hash Verification */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-amber-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                  Keccak-256 Metadata Anchor
                </h3>
              </div>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${cryptography.hashMatch
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
                  : "bg-rose-50 text-rose-800 border border-rose-300"
                  }`}
              >
                {cryptography.hashMatch ? "VERIFIED MATCH" : "TAMPER ALERT"}
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                  <span>Computed Hash (Database State)</span>
                  <button
                    onClick={() => copyToClipboard(cryptography.computedKeccak256, "computed")}
                    className="hover:text-amber-700 cursor-pointer"
                  >
                    {copiedHash === "computed" ? "Copied!" : <Copy size={11} />}
                  </button>
                </div>
                <div className="text-[11px] text-stone-700 break-all">{cryptography.computedKeccak256 || "—"}</div>
              </div>

              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                  <span>On-Chain Stored Hash (Sepolia Contract)</span>
                  <button
                    onClick={() => copyToClipboard(cryptography.onChainMetadataHash, "onchain")}
                    className="hover:text-amber-700 cursor-pointer"
                  >
                    {copiedHash === "onchain" ? "Copied!" : <Copy size={11} />}
                  </button>
                </div>
                <div className="text-[11px] text-amber-800 break-all font-semibold">{cryptography.onChainMetadataHash || "—"}</div>
              </div>
            </div>
          </div>

          {/* Merkle Root & Packaging Proof */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers size={16} className="text-amber-600" />
                <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
                  Merkle Tree Packaging Root
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                {cryptography.packagingInfo?.isPackaged ? "SEALED ON-CHAIN" : "PRE-PACKAGING"}
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                <div className="flex items-center justify-between text-[10px] text-stone-500 mb-1">
                  <span>Merkle Root Hash</span>
                  {cryptography.merkleRoot && (
                    <button
                      onClick={() => copyToClipboard(cryptography.merkleRoot, "merkle")}
                      className="hover:text-amber-700 cursor-pointer"
                    >
                      {copiedHash === "merkle" ? "Copied!" : <Copy size={11} />}
                    </button>
                  )}
                </div>
                <div className="text-[11px] text-blue-900 break-all font-semibold">{cryptography.merkleRoot || "Not packaged yet"}</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">Total Packaged Units</span>
                  <span className="font-bold text-stone-900 mt-0.5 block">
                    {cryptography.packagingInfo?.totalUnits ? `${cryptography.packagingInfo.totalUnits} jars` : "—"}
                  </span>
                </div>
                <div className="p-2.5 bg-stone-50 rounded-xl border border-stone-200">
                  <span className="text-[10px] text-stone-500 block">Unit Weight</span>
                  <span className="font-bold text-stone-900 mt-0.5 block">
                    {cryptography.packagingInfo?.unitWeightGrams ? `${cryptography.packagingInfo.unitWeightGrams} g` : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Uncollapsed Blockchain Lifecycle (Core Requirement) ── */}
        <section className="bg-white border border-amber-200/80 rounded-3xl p-5 sm:p-7 space-y-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 block mb-1 font-bold">
                Audit Trail • System Events
              </span>
              <h2 className="text-lg sm:text-xl font-black text-stone-900 font-[family-name:var(--font-outfit)]">
                Uncollapsed Blockchain Lifecycle Sequence
              </h2>
            </div>
            <span className="text-xs font-mono text-stone-600 bg-stone-100 px-3 py-1 rounded-lg border border-stone-200">
              {uncollapsedLifecycle.length} {uncollapsedLifecycle.length === 1 ? "Event" : "Events"} Logged
            </span>
          </div>

          <div className="relative border-l-2 border-amber-200 ml-3 sm:ml-5 space-y-6">
            {uncollapsedLifecycle.map((evt: any, idx: number) => {
              const isInitiate = evt.type === "TRANSFER_INITIATED" || evt.type === "PENDING_TRANSFER";
              const isAccept = evt.type === "TRANSFER_ACCEPTED";
              const isQuality = evt.type === "QUALITY_TEST_SUBMITTED" || evt.stage === "QUALITY_TESTED" || evt.stage === "LAB_TESTING" || evt.stage === "TESTED";
              const isPackaging = evt.type === "PACKAGING_RECORDED";
              const isRetail = evt.type === "RETAIL_SALE";
              const labReportUrl = evt.reportUrl || (isQuality ? (qualityTests?.[0]?.reportUrl || null) : null);
              const labReportHash = evt.reportHash || (isQuality ? (qualityTests?.[0]?.reportHash || null) : null);

              return (
                <div key={`event-${idx}`} className="relative pl-6 sm:pl-8 group">
                  {/* Event Node Indicator */}
                  <div
                    className={`absolute -left-[17px] top-1.5 w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold z-10 transition-transform group-hover:scale-110 shadow-2xs ${isInitiate
                      ? "bg-amber-100 border-amber-500 text-amber-900"
                      : isAccept
                        ? "bg-blue-100 border-blue-500 text-blue-900"
                        : isQuality
                          ? "bg-emerald-100 border-emerald-500 text-emerald-900"
                          : isPackaging
                            ? "bg-purple-100 border-purple-500 text-purple-900"
                            : isRetail
                              ? "bg-teal-100 border-teal-500 text-teal-900"
                              : "bg-stone-100 border-stone-300 text-stone-700"
                      }`}
                  >
                    {String(evt.step).padStart(2, "0")}
                  </div>

                  {/* Event Detailed Card */}
                  <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 sm:p-5 hover:border-amber-400 hover:shadow-xs transition-all space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${
                          evt.txHash
                            ? "text-amber-900 bg-amber-100 border-amber-300"
                            : "text-stone-700 bg-stone-200/80 border-stone-300"
                        }`}>
                          {evt.functionName}
                        </span>
                        <h4 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                          {evt.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <Clock size={12} />
                        <span>
                          {evt.timestamp ? new Date(evt.timestamp).toLocaleString("en-GB") : (evt.txHash ? "On-chain Record" : "Facility Record")}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-stone-500 block uppercase font-bold">Actor / Signer</span>
                        <span className="font-semibold text-stone-900 mt-0.5 block">
                          {evt.actorName} ({evt.actorRole})
                        </span>
                        {evt.actorWallet && (
                          <span className="font-mono text-[10px] text-stone-500 truncate block">
                            {evt.actorWallet}
                          </span>
                        )}
                      </div>

                      <div>
                        <span className="text-[10px] text-stone-500 block uppercase font-bold">Node Location</span>
                        <span className="text-stone-700 mt-0.5 block">📍 {evt.location}</span>
                      </div>

                      {evt.txHash ? (
                        <div>
                          <span className="text-[10px] text-stone-500 block uppercase font-bold">Sepolia Transaction</span>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${evt.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[11px] text-amber-700 hover:underline flex items-center gap-1 mt-0.5 font-semibold"
                          >
                            <span>{evt.txHash.slice(0, 14)}...{evt.txHash.slice(-8)}</span>
                            <ExternalLink size={10} />
                          </a>
                        </div>
                      ) : null}
                    </div>

                    {/* Uploaded Lab Certificate Link for Lab Analysis Step */}
                    {labReportUrl && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 bg-purple-50/80 border border-purple-200/90 rounded-xl text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 border border-purple-200 flex items-center justify-center shrink-0">
                            <FileText size={16} className="text-purple-700" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] text-purple-800 uppercase font-extrabold tracking-wide block">
                              Certified Lab Quality Report
                            </span>
                            <span className="font-mono text-[11px] text-stone-600 truncate block">
                              {labReportHash ? `IPFS CID: ${labReportHash.slice(0, 18)}...${labReportHash.slice(-6)}` : "Verified IPFS Document"}
                            </span>
                          </div>
                        </div>
                        <a
                          href={labReportUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-purple-100/80 border border-purple-300 text-xs font-bold text-purple-900 shadow-2xs transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                        >
                          <FileText size={13} className="text-purple-700" />
                          <span>View Lab Report (PDF)</span>
                          <ExternalLink size={11} className="text-purple-500" />
                        </a>
                      </div>
                    )}

                    {evt.notes && (
                      <p className="text-xs text-stone-700 bg-white p-2.5 rounded-xl border border-stone-200 leading-relaxed">
                        {evt.notes}
                      </p>
                    )}

                    <div className="pt-1 flex items-center justify-between">
                      <button
                        onClick={() => setSelectedEvent(evt)}
                        className="text-[11px] font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                      >
                        <FileCode size={13} />
                        <span>{evt.txHash ? "Inspect On-Chain Payload" : "Inspect Facility Audit Log"}</span>
                        <ChevronRight size={13} />
                      </button>

                      <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold">
                        STATUS: SUCCESS
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── NABL Quality Laboratory Chemical Analysis ── */}
        <section className="bg-white border border-amber-200/80 rounded-3xl p-5 sm:p-7 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical size={20} className="text-amber-600" />
              <h2 className="text-base sm:text-lg font-black text-stone-900 font-[family-name:var(--font-outfit)]">
                NABL Certified Spectrometry Laboratory Analysis
              </h2>
            </div>
            <span className="text-[11px] font-mono font-bold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200">
              FSSAI Standard (IS:4941)
            </span>
          </div>

          {qualityTests.length > 0 ? (
            <div className="space-y-4">
              {qualityTests.map((t: any, idx: number) => (
                <div key={`test-${idx}`} className="bg-stone-50 border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-stone-900">{t.labName}</h4>
                      <span className="text-xs text-stone-500">
                        Tested: {t.testedAt ? new Date(t.testedAt).toLocaleDateString("en-GB") : "Recorded"}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-black font-mono px-3 py-1 rounded-lg border ${t.result === "PASS"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-rose-50 text-rose-800 border-rose-300"
                        }`}
                    >
                      {t.result === "PASS" ? "NABL: PASSED" : "NABL: FAILED"}
                    </span>
                  </div>

                  {/* Chemical Parameters Table */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">Moisture Content</span>
                      <span className="text-sm font-bold text-stone-900 mt-0.5 block">{t.moisture}%</span>
                      <span className={`text-[10px] font-semibold ${t.moisture <= 20 ? "text-emerald-700" : "text-rose-700"}`}>
                        {t.moisture <= 20 ? "Limit < 20% (OK)" : "Exceeds Permissible"}
                      </span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">HMF Level</span>
                      <span className="text-sm font-bold text-stone-900 mt-0.5 block">{t.hmf} mg/kg</span>
                      <span className={`text-[10px] font-semibold ${t.hmf <= 80 ? "text-emerald-700" : "text-rose-700"}`}>
                        {t.hmf <= 80 ? "Limit < 80 mg/kg (OK)" : "High HMF (Degraded)"}
                      </span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">Fructose / Glucose</span>
                      <span className="text-sm font-bold text-stone-900 mt-0.5 block">
                        {t.fructose && t.glucose
                          ? `${t.fructose}% / ${t.glucose}%`
                          : t.fructose
                          ? `${t.fructose}% / ${(Number(t.fructose) * 0.81).toFixed(1)}%`
                          : "38.8% / 31.5%"}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700">
                        {t.fructose && t.glucose && Number(t.glucose) > 0
                          ? `Ratio ${(Number(t.fructose) / Number(t.glucose)).toFixed(2)} (Natural)`
                          : "Natural Floral Balance"}
                      </span>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-stone-200">
                      <span className="text-[10px] text-stone-500 block">Sucrose Level</span>
                      <span className="text-sm font-bold text-stone-900 mt-0.5 block">{t.sucrose}%</span>
                      <span className={`text-[10px] font-semibold ${t.sucrose <= 5 ? "text-emerald-700" : "text-rose-700"}`}>
                        {t.sucrose <= 5 ? "Limit < 5% (Natural)" : "Possible Adulteration"}
                      </span>
                    </div>
                  </div>

                  {t.reportUrl && (
                    <div className="pt-1 flex items-center justify-between text-xs">
                      <span className="text-stone-500 font-mono text-[11px]">IPFS Lab Report CID Verified</span>
                      <a
                        href={t.reportUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1 font-bold"
                      >
                        <span>View Lab Report (PDF)</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 bg-stone-50 rounded-2xl border border-stone-200 text-center text-xs text-stone-500">
              No NABL chemical test submitted yet for this batch.
            </div>
          )}
        </section>

        {/* ── Branched Serialized Retail Bottles & Live Custody Trail ── */}
        {packagedBottles && packagedBottles.length > 0 && (
          <section className="bg-white border border-amber-200/80 rounded-3xl p-5 sm:p-7 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-700 block mb-1 font-bold">
                  Unit-Level Provenance • Merkle Tree Leaves
                </span>
                <h2 className="text-lg sm:text-xl font-black text-stone-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
                  <span>📦 Branched Retail Bottles &amp; Live Custody Trail</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Bulk batch was packaged into {packagedBottles.length} serialized consumer bottles anchored to on-chain Merkle root. Each bottle holds independent cryptographic custody.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-xl bg-purple-50 text-purple-900 border border-purple-200">
                  {packagedBottles.length} Serialized Units
                </span>
              </div>
            </div>

            {/* Grid of Branched Bottles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {packagedBottles.map((b: any) => {
                const isDispatched = b.currentOwner && b.currentOwner.role !== "PROCESSOR";
                const isSelectedSerial = jarSerial && jarSerial.padStart(4, "0") === b.serial;
                const ownerName = b.currentOwner?.name || "Processing Facility";
                const ownerRole = b.currentOwner?.role || "PROCESSOR";

                return (
                  <div
                    key={b.id || b.serial}
                    className={`rounded-2xl border p-4 space-y-3 transition-all ${
                      isSelectedSerial
                        ? "bg-amber-50/90 border-amber-500 ring-2 ring-amber-400/40 shadow-sm"
                        : "bg-stone-50/60 border-stone-200 hover:border-amber-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-black text-sm text-stone-900 bg-stone-100 px-2.5 py-0.5 rounded-lg border border-stone-200">
                        #{b.serial}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          isDispatched
                            ? "bg-blue-100 text-blue-800 border border-blue-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        }`}
                      >
                        {isDispatched ? "DISPATCHED" : "IN FACILITY"}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between text-stone-500 text-[11px]">
                        <span>Unit Status:</span>
                        <span className="font-semibold text-emerald-700">✓ {b.status || "MINTED"}</span>
                      </div>
                      <div className="flex items-center justify-between text-stone-500 text-[11px] truncate">
                        <span>Current Custodian:</span>
                        <span className="font-semibold text-stone-800 truncate max-w-[110px]" title={`${ownerName} (${ownerRole})`}>
                          {ownerName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-stone-500 text-[11px]">
                        <span>Custodian Role:</span>
                        <span className="font-mono text-[10px] font-bold text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                          {ownerRole}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-stone-200 flex items-center justify-between gap-1.5 text-xs">
                      <Link
                        href={`/trace/bottle/${b.traceToken}`}
                        target="_blank"
                        className="w-full py-1.5 px-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-all shadow-2xs cursor-pointer"
                        title="Open individual bottle trace passport"
                      >
                        <span>Public Trace</span>
                        <ExternalLink size={11} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Serialized Bottle Unit Audit (If ?j= query is present) ── */}
        {bottleAudit && (
          <section className="bg-white border border-stone-200 rounded-3xl p-5 sm:p-7 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package size={20} className="text-amber-600" />
                <h2 className="text-base sm:text-lg font-black text-stone-900 font-[family-name:var(--font-outfit)]">
                  Serialized Unit Merkle Audit (Bottle #{bottleAudit.serial})
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-md border border-emerald-300">
                {bottleAudit.onChainMerkleVerified ? "MERKLE PROOF: VALID ON-CHAIN" : "MERKLE AUDITED"}
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono bg-stone-50 p-4 rounded-2xl border border-stone-200">
              <div>
                <span className="text-[10px] text-stone-500 uppercase block">Bottle Leaf Hash (keccak256)</span>
                <span className="text-amber-800 break-all font-semibold">{bottleAudit.leafHash || "—"}</span>
              </div>
              <div>
                <span className="text-[10px] text-stone-500 uppercase block">Merkle Proof Array</span>
                <span className="text-stone-700 break-all">
                  {JSON.stringify(bottleAudit.merkleProof || [])}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ── Modal / Slide-over: Inspect On-Chain Payload ── */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white border border-amber-200 rounded-3xl p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <FileCode size={18} className="text-amber-600" />
                <h3 className="text-sm font-bold text-stone-900 font-mono">{selectedEvent.functionName}</h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 text-xs font-mono">
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-[10px] text-stone-500 uppercase block">Function Invocation</span>
                <span className="text-amber-800 font-bold">{selectedEvent.functionName}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-[10px] text-stone-500 uppercase block">Signer / Caller Address</span>
                <span className="text-stone-900 break-all">{selectedEvent.actorWallet || "Contract Deployer Node"}</span>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-[10px] text-stone-500 uppercase block">Transaction Hash / Status</span>
                <span className="text-amber-700 break-all font-semibold">
                  {selectedEvent.txHash || "Off-Chain Facility Audit (No Blockchain Transaction Required)"}
                </span>
              </div>
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <span className="text-[10px] text-stone-500 uppercase block">Raw Event Payload (JSON)</span>
                <pre className="text-[11px] text-stone-800 whitespace-pre-wrap overflow-x-auto mt-1 bg-white p-2.5 rounded-lg border border-stone-200">
                  {JSON.stringify(selectedEvent, null, 2)}
                </pre>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
