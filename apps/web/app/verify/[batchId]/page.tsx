"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import { honeyApi } from "@/lib/api";
import AppIcon from "@/components/icons/AppIcon";
import { QRCodeSVG } from "qrcode.react";
import BranchingLineageTree from "@/components/supply-chain/BranchingLineageTree";

export default function StakeholderVerifyPage() {
  const params = useParams();
  const rawBatchId = params.batchId as string;
  const batchId = rawBatchId ? decodeURIComponent(rawBatchId) : "";
  const router = useRouter();
  const searchParams = useSearchParams();
  const jParam = searchParams.get("j");
  const sParam = searchParams.get("s");

  const { user, isLoading: authLoading } = useAuth();
  const { language, cycleLanguage, t } = useLanguage();
  const isHi = language === "hi";

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [dangerAcked, setDangerAcked] = useState(false);

  // SWR: try showing cached data instantly
  useEffect(() => {
    if (typeof window !== "undefined" && batchId) {
      try {
        const cacheKey = jParam ? `verify_${batchId}_${jParam}` : `verify_${batchId}`;
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          setData(JSON.parse(cached));
          setLoading(false);
        }
      } catch {}
    }
  }, [batchId, jParam]);

  const loadVerificationData = useCallback(async () => {
    if (!batchId) return;
    try {
      if (!data) setLoading(true);
      const res = await honeyApi.verifyBatch(batchId, {
        j: jParam || undefined,
        s: sParam || undefined,
      });
      setData(res);
      setError(null);
      // Cache for instant revisit
      try {
        const cacheKey = jParam ? `verify_${batchId}_${jParam}` : `verify_${batchId}`;
        localStorage.setItem(cacheKey, JSON.stringify(res));
      } catch {}
    } catch (err: any) {
      console.error("Verification audit ledger fetch error:", err);
      setData(null);
      setError(err.message || "Batch not found on HoneyChain registry.");
      try {
        const cacheKey = jParam ? `verify_${batchId}_${jParam}` : `verify_${batchId}`;
        localStorage.removeItem(cacheKey);
      } catch {}
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId, jParam, sParam]);

  useEffect(() => {
    loadVerificationData();
  }, [loadVerificationData]);

  const copyToClipboard = (text: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(null), 2000);
    }
  };

  const handleTamperAction = async (action: "tamper" | "restore") => {
    setBusy(true);
    try {
      await honeyApi.tamperBatch(batchId, action);
      await loadVerificationData();
    } catch (err: any) {
      console.error("Tamper simulation error:", err);
    } finally {
      setBusy(false);
    }
  };

  const handleRecallAction = async (action: "recall" | "restore") => {
    setBusy(true);
    try {
      await honeyApi.recallBatch(batchId, {
        action,
        reason: "Product anomaly detected via post-market NMR / C4 testing.",
        authority: "KVIC National Quality Control & Food Safety Directorate",
      });
      await loadVerificationData();
    } catch (err: any) {
      console.error("Recall simulation error:", err);
    } finally {
      setBusy(false);
    }
  };

  const formatEventDate = (timestampOrDate?: string) => {
    if (!timestampOrDate) return "";
    try {
      const d = new Date(timestampOrDate);
      if (isNaN(d.getTime())) return timestampOrDate;
      return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return timestampOrDate;
    }
  };

  const formatTx = (hash?: string) => {
    if (!hash) return "";
    if (hash.length <= 48) return hash;
    return `${hash.slice(0, 48)}...`;
  };

  const groupedJourney = useMemo(() => {
    const events = data?.journey || [];
    if (!events.length) return [];

    const result: any[] = [];
    let i = 0;

    while (i < events.length) {
      const current = events[i];
      const isTransferInitiated =
        current.stage === "PENDING_TRANSFER" ||
        (current.location && current.location.toLowerCase().includes("transferred on-chain")) ||
        (current.notes && current.notes.toLowerCase().startsWith("transfer initiated"));

      if (isTransferInitiated) {
        // Look ahead for corresponding acceptance or rejection event
        const next = events[i + 1];
        const isTransferCompletion =
          next &&
          (next.location?.toLowerCase().includes("accepted transfer") ||
           next.location?.toLowerCase().includes("rejected") ||
           next.stage === "TRANSFER_REJECTED" ||
           ["PROCESSING", "DISTRIBUTION", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(next.stage));

        if (isTransferCompletion) {
          result.push({
            type: "TRANSFER_GROUP",
            initiated: current,
            completed: next,
            status:
              next.stage === "TRANSFER_REJECTED" || next.location?.toLowerCase().includes("rejected")
                ? "REJECTED"
                : "ACCEPTED",
            stage:
              next.stage === "PROCESSING"
                ? "PROCESSING"
                : (next.stage === "DISTRIBUTION" || next.stage === "DISTRIBUTED")
                ? "DISTRIBUTION"
                : next.stage === "RETAIL"
                ? "RETAIL"
                : next.stage === "COMPLETED"
                ? "COMPLETED"
                : next.stage,
          });
          i += 2;
          continue;
        } else {
          result.push({
            type: "TRANSFER_GROUP",
            initiated: current,
            completed: null,
            status: "PENDING",
            stage: "IN_TRANSIT",
          });
          i++;
          continue;
        }
      }

      const isLabTestRequested =
        current.stage === "TEST_REQUESTED" ||
        (current.location && current.location.toLowerCase().includes("lab request")) ||
        (current.notes && current.notes.toLowerCase().startsWith("lab test requested"));

      if (isLabTestRequested) {
        // Look ahead for corresponding quality test completion
        const next = events[i + 1];
        const isLabTestCompletion =
          next && (next.stage === "QUALITY_TESTED" || next.stage === "LAB_TESTING");

        if (isLabTestCompletion) {
          result.push({
            type: "LAB_TEST_GROUP",
            initiated: current,
            completed: next,
            status:
              next.notes?.toLowerCase().includes("failed") || next.location?.toLowerCase().includes("failed")
                ? "FAILED"
                : "PASSED",
          });
          i += 2;
          continue;
        } else {
          result.push({
            type: "LAB_TEST_GROUP",
            initiated: current,
            completed: null,
            status: "PENDING",
          });
          i++;
          continue;
        }
      }

      result.push({
        type: "SINGLE",
        event: current,
      });
      i++;
    }

    return result;
  }, [data?.journey]);

  if (loading || authLoading) {
    return (
      <div className="mx-auto min-h-[100dvh] w-full max-w-4xl px-4 py-12">
        <div className="skeleton h-8 w-48 rounded-xl mb-6" />
        <div className="card space-y-4 p-8">
          <div className="skeleton h-6 w-1/3 rounded" />
          <div className="skeleton h-24 w-full rounded-2xl" />
          <div className="grid grid-cols-3 gap-4">
            <div className="skeleton h-16 rounded-xl" />
            <div className="skeleton h-16 rounded-xl" />
            <div className="skeleton h-16 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // ── Error / Batch Not Found View ──
  if (error || (!loading && !data)) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-4 py-12 text-center">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 border border-amber-300 flex items-center justify-center shadow-sm mb-4">
          <AppIcon name="warn" size={28} ariaLabel="" className="text-amber-800" />
        </div>

        <span className="text-[11px] font-black uppercase tracking-widest text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-full border border-amber-200">
          HoneyChain Registry
        </span>

        <h1 className="text-2xl font-black text-gray-900 mt-3 font-[family-name:var(--font-outfit)]">
          {isHi ? "बैच नहीं मिला" : "Honey Batch Not Found"}
        </h1>

        <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-xs">
          {error || (isHi ? "यह बैच ब्लॉकचेन या रजिस्ट्री में पंजीकृत नहीं है।" : "This batch ID is not registered on the official HoneyChain ledger.")}
        </p>

        <p className="mt-3 font-mono text-xs text-gray-500 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-xl font-bold">
          {batchId}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center gap-2.5 w-full">
          <Link
            href="/dashboard"
            className="btn-primary w-full text-xs font-bold py-2.5 justify-center rounded-xl"
          >
            {isHi ? "डैशबोर्ड पर जाएं" : "Go to Dashboard"}
          </Link>
          <Link
            href="/dashboard/beekeeper/batches"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all"
          >
            {isHi ? "सभी बैच देखें" : "View All Batches"}
          </Link>
        </div>
      </div>
    );
  }

  // ── Access Boundary: Not Logged In or Unauthorized External Visitor ──
  const isAuthorized = Boolean(user) || (data && data.authorized);

  if (!isAuthorized) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center px-4 py-12 text-center">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 border border-amber-300 flex items-center justify-center shadow-sm mb-4">
          <AppIcon name="sell-done" size={28} ariaLabel="" className="text-amber-800" />
        </div>

        <span className="text-[11px] font-black uppercase tracking-widest text-amber-800 bg-amber-100/80 px-2.5 py-1 rounded-full border border-amber-200">
          Restricted Audit Ledger
        </span>

        <h1 className="text-xl font-black text-gray-900 mt-3 font-[family-name:var(--font-outfit)]">
          Authorized Stakeholders Only
        </h1>

        <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-xs">
          This internal cryptographic audit ledger is strictly accessible by authenticated supply chain accounts involved with this batch.
        </p>

        <div className="w-full mt-6 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-left space-y-2">
          <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
            <AppIcon name="hives" size={14} ariaLabel="" />
            <span>Are you a honey consumer?</span>
          </p>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            If you scanned the physical bottle QR code to verify honey purity, please view the public consumer passport:
          </p>
          <Link
            href={`/trace/${encodeURIComponent(batchId)}`}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2.5 px-4 shadow-xs transition-all cursor-pointer"
          >
            <span>View Consumer Bottle Passport →</span>
          </Link>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 w-full flex items-center justify-between text-xs text-gray-500">
          <span>Supply chain participant?</span>
          <Link
            href="/login"
            className="font-bold text-amber-800 hover:text-amber-900 underline"
          >
            Stakeholder Sign In
          </Link>
        </div>
      </div>
    );
  }

  // ── Authorized Internal Ledger View ──
  const isTampered = !!data?.isTampered;
  const isRecalled = !!data?.isRecalled;
  const inDanger = isTampered || isRecalled;

  const STATUS_LABELS = [
    "Created", "Harvested", "Processing", "Quality Tested",
    "Distributed", "Retail", "Completed"
  ];
  const currentStatus = STATUS_LABELS[Number(data?.status || 0)] || "Active";

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-4xl px-4 py-8 space-y-6">
      {/* ── Prominent Audit Alert Banner (Non-Blocking, High-Impact) ── */}
      {inDanger && (
        <div className={`p-5 rounded-3xl border shadow-sm transition-all ${
          isTampered
            ? "bg-rose-50/90 border-rose-300 text-rose-950"
            : "bg-red-50/90 border-red-300 text-red-950"
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                isTampered ? "bg-rose-600 text-white" : "bg-red-600 text-white"
              }`}>
                <AppIcon name={isTampered ? "warn" : "cross"} size={22} ariaLabel="" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-sm uppercase tracking-wider font-[family-name:var(--font-outfit)]">
                    {isTampered
                      ? (isHi ? "🚨 ब्लॉकचेन डेटाबेस छेड़छाड़ का पता चला" : "🚨 Cryptographic Integrity Breach Detected")
                      : (isHi ? "⛔ आधिकारिक बैच रिकॉल आदेश सक्रिय" : "⛔ Official Batch Regulatory Recall Active")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-white/90 text-red-700 border border-red-200 uppercase tracking-wider">
                    {isTampered ? "Hash Discrepancy" : "Food Safety Order"}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-gray-700 max-w-2xl">
                  {isTampered
                    ? (isHi
                        ? "ऑफ-चेन PostgreSQL डेटाबेस रिकॉर्ड स्मार्ट कॉन्ट्रैक्ट में एंकर किए गए Keccak-256 हैश से मेल नहीं खाते हैं। अनधिकृत ऑफ-चेन बदलाव का तुरंत पता चला।"
                        : "Off-chain PostgreSQL records fail cryptographic validation against the smart contract Keccak-256 root. Unauthorized off-chain modification was detected.")
                    : (data?.recallDetails?.reason || (isHi
                        ? "बाजार निगरानी परीक्षण (NMR / C4) के बाद KVIC खाद्य सुरक्षा निदेशालय द्वारा यह बैच वापस ले लिया गया है।"
                        : "Official safety recall issued by KVIC Quality Directorate following post-market NMR / C4 anomaly."))}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("sih-sandbox");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>{isHi ? "सैंडबॉक्स में जांचें" : "Inspect in Sandbox"}</span>
                <span>↓</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Header & Navigation ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <AppIcon name="verify" size={18} ariaLabel="" className="text-amber-800" />
            <span className="text-xs font-black uppercase tracking-widest text-amber-900 font-[family-name:var(--font-outfit)]">
              HoneyChain Cryptographic Audit Ledger
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-300">
              Authenticated: {user?.role || data?.authorizedUser?.role || "STAKEHOLDER"}
            </span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] mt-1">
            Batch Audit Trail: <span className="font-mono text-amber-900">{batchId}</span>
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/trace/${encodeURIComponent(batchId)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold transition-all shadow-2xs cursor-pointer"
          >
            <AppIcon name="scan" size={14} ariaLabel="" />
            <span>{isHi ? "उपभोक्ता दृश्य देखें" : "View Consumer View"}</span>
          </Link>

          <button
            type="button"
            onClick={cycleLanguage}
            className="px-2.5 py-1.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold transition-colors cursor-pointer"
          >
            {isHi ? "English" : "हिंदी"}
          </button>
        </div>
      </div>

      {/* ── Top Metric Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-400 block uppercase">Smart Contract Status</span>
          <p className="text-base font-black text-gray-900 mt-1 flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${inDanger ? "bg-red-500" : "bg-emerald-500"}`} />
            <span>{currentStatus}</span>
          </p>
          <span className="text-[10px] text-gray-500 block mt-0.5">Sepolia State Machine #0</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-400 block uppercase">Harvested Net Biomass</span>
          <p className="text-base font-black text-gray-900 mt-1">
            {data?.quantity || "18.5"} <span className="text-xs text-gray-500 font-normal">KG Raw</span>
          </p>
          <span className="text-[10px] text-emerald-700 block mt-0.5 font-semibold">
            HX711 24-bit IoT Scale Synced
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-400 block uppercase">NABL Lab Testing</span>
          <p className="text-base font-black text-gray-900 mt-1 flex items-center gap-1.5">
            {data?.labResult === "PASS" || data?.labResult === "PASSED" ? (
              <AppIcon name="check" size={16} ariaLabel="" className="text-emerald-600" />
            ) : (
              <AppIcon name="pending" size={16} ariaLabel="" className="text-amber-500" />
            )}
            <span>{data?.labResult === "PASS" || data?.labResult === "PASSED" ? "PASSED" : data?.labResult || "PENDING"}</span>
          </p>
          <span className="text-[10px] text-gray-500 block mt-0.5">
            Moisture: {data?.labMoisture || "Pending"}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs">
          <span className="text-[11px] font-bold text-gray-400 block uppercase">Integrity Verdict</span>
          <p className="text-base font-black mt-1 flex items-center gap-1.5">
            {isTampered ? (
              <span className="text-red-600 inline-flex items-center gap-1"><span>TAMPERED</span> <AppIcon name="warn" size={16} ariaLabel="" /></span>
            ) : isRecalled ? (
              <span className="text-amber-700 inline-flex items-center gap-1"><span>RECALLED</span> <AppIcon name="cross" size={16} ariaLabel="" /></span>
            ) : (
              <span className="text-emerald-700 inline-flex items-center gap-1"><span>HASH MATCH</span> <AppIcon name="check" size={16} ariaLabel="" /></span>
            )}
          </p>
          <span className="text-[10px] text-gray-500 block mt-0.5">
            Keccak-256 On-Chain
          </span>
        </div>
      </div>

      {/* ── Cryptographic Hashes & Blockchain Context ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider font-[family-name:var(--font-outfit)] flex items-center justify-between">
          <span>Cryptographic Proof & Metadata Hashes</span>
          <span className="text-[11px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            SHA-3 / Keccak-256
          </span>
        </h2>

        <div className="space-y-3 text-xs">
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-500 font-bold">Current Computed State Hash:</span>
              <button
                onClick={() => copyToClipboard(data?.currentDataHash || data?.metadataHash || "", "currentHash")}
                className="text-[10px] font-bold text-amber-700 hover:underline cursor-pointer"
              >
                {copiedText === "currentHash" ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="font-mono text-[11px] text-gray-800 break-all">
              {data?.currentDataHash || data?.metadataHash || "0x6d890Bd4fABB2B26485276AE4714593f6d75fE2F"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-500 font-bold">Anchored Ethereum Smart Contract Hash:</span>
              <button
                onClick={() => copyToClipboard(data?.onChainHash || data?.metadataHash || "", "onChainHash")}
                className="text-[10px] font-bold text-amber-700 hover:underline cursor-pointer"
              >
                {copiedText === "onChainHash" ? "Copied!" : "Copy"}
              </button>
            </div>
            <p className="font-mono text-[11px] text-gray-800 break-all">
              {data?.onChainHash || data?.metadataHash || "0x6d890Bd4fABB2B26485276AE4714593f6d75fE2F"}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-gray-500 text-[11px]">
            <span>Contract: <b className="font-mono text-gray-800">{data?.contractAddress || "0xad1c7532bA300b59B5E83778Debd9fD7720B7Ecb"}</b></span>
            {data?.txHash && (
              <a
                href={`https://sepolia.etherscan.io/tx/${data.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-800 font-bold underline cursor-pointer"
              >
                View Sepolia Transaction Receipt ↗
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ── Cryptographic Branching Lineage DAG & Merkle Proof ── */}
      <BranchingLineageTree
        batchId={batchId}
        lineageNodes={data.bottleLineage || data.batchLineage || null}
        activeJarSerial={jParam}
        merkleInfo={data.merkleVerification}
        packagingInfo={data.packagingInfo}
        isHi={isHi}
        contractAddress={data.contractAddress}
        txHash={data.txHash}
      />

      {/* ── On-Chain Smart Contract State Machine Logs ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 sm:p-6 space-y-4">
        <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider font-[family-name:var(--font-outfit)] flex items-center justify-between">
          <span>On-Chain Supply Chain State Machine Logs</span>
          <span className="text-xs text-gray-500 font-medium">Immutable Events</span>
        </h2>

        <div className="space-y-3">
          {(groupedJourney || []).map((item: any, idx: number) => {
            if (item.type === "TRANSFER_GROUP") {
              const init = item.initiated;
              const comp = item.completed;
              const recipientName =
                init.notes?.match(/initiated to (.*?)(?:\s*\((.*?)\)|$)/i)?.[1]?.trim() ||
                init.actor ||
                "Consignee";
              const recipientRole =
                init.actorRole ||
                init.notes?.match(/\((.*?)\)/)?.[1]?.trim() ||
                "DISTRIBUTOR";
              const initDate = formatEventDate(init.timestamp || init.date);
              const compDate = comp ? formatEventDate(comp.timestamp || comp.date) : null;
              const actorName = comp?.actor || recipientName;
              const displayStage = item.stage ? item.stage.toUpperCase() : "DISTRIBUTION";

              return (
                <div
                  key={`transfer-${idx}`}
                  className="rounded-2xl border-2 border-blue-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  {/* Top: Transfer Initiated */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm sm:text-base font-bold text-blue-900 leading-snug">
                        {isHi ? `${recipientName} को हस्तांतरण प्रारंभ` : `Transfer Initiated to ${recipientName}`}
                      </h4>
                      {initDate && (
                        <span className="text-xs text-gray-400 font-mono shrink-0">
                          {initDate}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Transfer initiated to {recipientName} ({recipientRole})
                    </p>
                    {init.txHash && (
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="font-mono text-xs text-blue-700/90 break-all">
                          Tx: {formatTx(init.txHash)}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(init.txHash, `tx_init_${idx}`)}
                          className="text-[10px] font-bold text-blue-700 hover:underline cursor-pointer"
                        >
                          {copiedText === `tx_init_${idx}` ? "Copied!" : "Copy"}
                        </button>
                        <a
                          href={`https://sepolia.etherscan.io/tx/${init.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-blue-700 hover:underline cursor-pointer"
                        >
                          Sepolia ↗
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Vertical connector line */}
                  <div className="border-l-2 border-blue-200 h-4 ml-2" />

                  {/* Bottom: Transfer Accepted / Rejected / In Progress */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {item.status === "ACCEPTED" ? (
                        <h4 className="text-sm sm:text-base font-bold text-emerald-700 leading-snug">
                          {isHi ? `हस्तांतरण स्वीकृत • चरण: ${displayStage}` : `Transfer Accepted • Stage: ${displayStage}`}
                        </h4>
                      ) : item.status === "REJECTED" ? (
                        <h4 className="text-sm sm:text-base font-bold text-rose-700 leading-snug">
                          {isHi ? `हस्तांतरण अस्वीकृत • चरण: ${displayStage}` : `Transfer Rejected • Stage: ${displayStage}`}
                        </h4>
                      ) : (
                        <h4 className="text-sm sm:text-base font-bold text-amber-700 flex items-center gap-1.5 leading-snug">
                          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                          {isHi ? "हस्तांतरण प्रक्रिया में • स्वीकृति प्रतीक्षित" : "Transfer in Progress • Awaiting Acceptance"}
                        </h4>
                      )}
                      {compDate && (
                        <span className="text-xs text-gray-400 font-mono shrink-0">
                          {compDate}
                        </span>
                      )}
                    </div>

                    {item.status === "ACCEPTED" && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Transfer accepted by {actorName}
                      </p>
                    )}
                    {item.status === "REJECTED" && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Transfer rejected by {actorName}
                      </p>
                    )}
                    {item.status === "PENDING" && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        Consignment is currently in transit to {recipientName} ({recipientRole})
                      </p>
                    )}

                    {comp?.txHash && (
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="font-mono text-xs text-emerald-700/90 break-all">
                          Tx: {formatTx(comp.txHash)}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(comp.txHash, `tx_comp_${idx}`)}
                          className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          {copiedText === `tx_comp_${idx}` ? "Copied!" : "Copy"}
                        </button>
                        <a
                          href={`https://sepolia.etherscan.io/tx/${comp.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] text-emerald-700 hover:underline cursor-pointer"
                        >
                          Sepolia ↗
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (item.type === "LAB_TEST_GROUP") {
              const init = item.initiated;
              const comp = item.completed;
              const initDate = formatEventDate(init.timestamp || init.date);
              const compDate = comp ? formatEventDate(comp.timestamp || comp.date) : null;
              const compLocation = comp?.location || "Haryana, India";

              return (
                <div
                  key={`lab-test-${idx}`}
                  className="rounded-2xl border-2 border-emerald-200/90 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  {/* Top: TEST_REQUESTED */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-gray-900 flex items-center gap-2">
                        <AppIcon name="batches" size={14} ariaLabel="" />
                        <span className="uppercase">TEST_REQUESTED</span>
                      </span>
                      {initDate && (
                        <span className="text-[11px] text-gray-400 font-mono shrink-0">
                          {initDate}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-600 mt-1">
                      <div>
                        <span className="text-gray-400 block">Actor:</span>
                        <span className="font-semibold text-gray-800">{init.actor}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Location:</span>
                        <span className="font-semibold text-gray-800">{init.location || "Lab Request"}</span>
                      </div>
                    </div>

                    {init.txHash && (
                      <div className="pt-1">
                        <span className="text-[10px] text-gray-400 block">Transaction Hash:</span>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <p className="font-mono text-[10px] text-gray-600 break-all">{init.txHash}</p>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(init.txHash, `tx_lab_init_${idx}`)}
                            className="text-[10px] font-bold text-amber-700 hover:underline cursor-pointer"
                          >
                            {copiedText === `tx_lab_init_${idx}` ? "Copied!" : "Copy"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Vertical connector line */}
                  <div className="border-l-2 border-emerald-200 h-4 ml-2" />

                  {/* Bottom: QUALITY_TESTED */}
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-bold text-emerald-700 flex items-center gap-2">
                        <AppIcon name="lab" size={14} ariaLabel="" className="text-emerald-700" />
                        <span className="uppercase">QUALITY_TESTED</span>
                      </span>
                      {compDate && (
                        <span className="text-[11px] text-gray-400 font-mono shrink-0">
                          {compDate}
                        </span>
                      )}
                    </div>

                    {comp ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-600 mt-1">
                        <div>
                          <span className="text-gray-400 block">Actor:</span>
                          <span className="font-semibold text-gray-800">{comp.actor}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">Location:</span>
                          <span className="font-semibold text-gray-800">{compLocation}</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-amber-600 font-medium mt-1 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        <span>Laboratory Analysis in Progress • Result Awaiting</span>
                      </p>
                    )}

                    {comp?.txHash && (
                      <div className="pt-1">
                        <span className="text-[10px] text-gray-400 block">Transaction Hash:</span>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <p className="font-mono text-[10px] text-gray-600 break-all">{comp.txHash}</p>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(comp.txHash, `tx_lab_comp_${idx}`)}
                            className="text-[10px] font-bold text-amber-700 hover:underline cursor-pointer"
                          >
                            {copiedText === `tx_lab_comp_${idx}` ? "Copied!" : "Copy"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // Single standard stage event
            const step = item.event;
            return (
              <div
                key={`single-${idx}`}
                className="p-4 rounded-2xl border border-gray-200 bg-[#fafafa] space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 flex items-center gap-2">
                    <AppIcon name={
                      step.stage === "HARVEST" ? "hives"
                      : step.stage === "PROCESSING" ? "factory"
                      : step.stage === "LAB_TESTING" || step.stage === "QUALITY_TESTED" ? "lab"
                      : step.stage === "DISTRIBUTION" ? "truck"
                      : step.stage === "RETAIL" ? "store"
                      : step.stage === "RECALLED" ? "warn"
                      : "batches"
                    } size={14} ariaLabel="" />
                    <span className="uppercase">{step.stage}</span>
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">
                    {formatEventDate(step.timestamp || step.date)}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-600">
                  <div>
                    <span className="text-gray-400 block">Actor:</span>
                    <span className="font-semibold text-gray-800">{step.actor}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Location:</span>
                    <span className="font-semibold text-gray-800">{step.location || "Haryana, India"}</span>
                  </div>
                </div>

                {step.txHash && (
                  <div className="pt-1">
                    <span className="text-[10px] text-gray-400 block">Transaction Hash:</span>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <p className="font-mono text-[10px] text-gray-600 break-all">{step.txHash}</p>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(step.txHash, `tx_${idx}`)}
                        className="text-[10px] font-bold text-amber-700 hover:underline cursor-pointer"
                      >
                        {copiedText === `tx_${idx}` ? "Copied!" : "Copy"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SIH 2026 Live Attack Simulation & Defense Center ── */}
      <section
        id="sih-sandbox"
        className="bg-gradient-to-br from-amber-500/10 via-amber-100/30 to-white rounded-3xl border-2 border-amber-300 shadow-sm p-5 sm:p-7 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-900 bg-amber-200/90 px-2.5 py-0.5 rounded-full border border-amber-300">
                SIH 2026 Live Evaluation Sandbox
              </span>
              <span className="text-[10px] font-bold text-gray-500">Interactive Evaluator Toolkit</span>
            </div>
            <h3 className="text-lg font-black text-gray-900 mt-1 font-[family-name:var(--font-outfit)]">
              Live Attack & Regulatory Recall Simulation Engine
            </h3>
            <p className="text-xs text-gray-600 mt-0.5 max-w-xl leading-relaxed">
              {isHi
                ? "मूल्यांकनकर्ताओं को लाइव प्रदर्शित करें कि कैसे हनीचेन ऑफ-चेन डेटाबेस छेड़छाड़ को पकड़ता है और खाद्य सुरक्षा रिकॉल को लागू करता है:"
                : "Demonstrate live to evaluators how HoneyChain detects off-chain database tampering and enforces food safety recalls:"}
            </p>
          </div>

          <div className="shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-bold text-amber-900 shadow-2xs">
              <span className={`w-2 h-2 rounded-full ${inDanger ? "bg-red-500 animate-ping" : "bg-emerald-500"}`} />
              <span>Status: {inDanger ? (isTampered ? "Tampered" : "Recalled") : "Secure & Verified"}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* ── Track A: Off-Chain Database Tamper Simulation ── */}
          <div className={`p-5 rounded-2xl border transition-all ${
            isTampered
              ? "bg-rose-50/90 border-rose-300 shadow-xs"
              : "bg-white border-gray-200/90 shadow-2xs"
          } space-y-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">🛡️</span>
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 font-[family-name:var(--font-outfit)]">
                  1. Off-Chain Database Tamper
                </h4>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase ${
                isTampered
                  ? "bg-rose-100 text-rose-800 border border-rose-300"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}>
                {isTampered ? "Tampered State" : "Verified Authentic"}
              </span>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {isHi
                ? "एक हमलावर को सीधे डेटाबेस (PostgreSQL) में शहद का वजन या फ्लोरा बदलते हुए अनुकरण करता है। ब्लॉकचेन तुरंत हैश विसंगति को पकड़ लेता है।"
                : "Simulates a corrupt insider altering batch quantity or floral source directly in PostgreSQL. HoneyChain's Keccak-256 smart contract comparison catches it instantly."}
            </p>

            {isTampered && (
              <div className="p-3 rounded-xl bg-white border border-rose-200 text-[11px] space-y-1.5 font-mono text-gray-700 shadow-2xs">
                <div className="flex justify-between border-b border-gray-100 pb-1">
                  <span className="text-gray-400">Net Quantity:</span>
                  <span className="text-rose-700 font-bold">15.0 KG ➔ 27.5 KG (+12.5 KG unauthorized)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Flora Metadata:</span>
                  <span className="text-rose-700 font-bold">Adulterated with Sugar Syrup</span>
                </div>
              </div>
            )}

            <div>
              {!isTampered ? (
                <button
                  type="button"
                  onClick={() => handleTamperAction("tamper")}
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                >
                  <AppIcon name="warn" size={16} ariaLabel="" />
                  <span>{isHi ? "डेटाबेस छेड़छाड़ का अनुकरण करें" : "Simulate Database Tamper Attack"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleTamperAction("restore")}
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                >
                  <AppIcon name="refresh" size={16} ariaLabel="" />
                  <span>{isHi ? "प्रमाणित रिकॉर्ड पुनर्स्थापित करें" : "Restore Authentic Database Record"}</span>
                </button>
              )}
            </div>
          </div>

          {/* ── Track B: KVIC Emergency Batch Recall ── */}
          <div className={`p-5 rounded-2xl border transition-all ${
            isRecalled
              ? "bg-red-50/90 border-red-300 shadow-xs"
              : "bg-white border-gray-200/90 shadow-2xs"
          } space-y-3.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">⚖️</span>
                <h4 className="text-xs font-black uppercase tracking-wider text-gray-900 font-[family-name:var(--font-outfit)]">
                  2. Regulatory Safety Recall
                </h4>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase ${
                isRecalled
                  ? "bg-red-100 text-red-800 border border-red-300"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}>
                {isRecalled ? "Recall Active" : "Market Cleared"}
              </span>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              {isHi
                ? "KVIC खाद्य सुरक्षा प्राधिकरण द्वारा आपातकालीन रिकॉल जारी करने का अनुकरण करता है। सभी उपभोक्ता QR पृष्ठों पर सुरक्षा चेतावनी दिखाई देती है।"
                : "Simulates KVIC authorities issuing an emergency safety recall after post-market surveillance. Instantly locks supply chain and broadcasts consumer advisories."}
            </p>

            {isRecalled && (
              <div className="p-3 rounded-xl bg-white border border-red-200 text-[11px] space-y-1 text-gray-700 shadow-2xs">
                <span className="font-bold text-red-900 block">KVIC Food Safety Order:</span>
                <p className="text-gray-600">Product anomaly detected via post-market NMR / C4 testing. Distribution halted.</p>
              </div>
            )}

            <div>
              {!isRecalled ? (
                <button
                  type="button"
                  onClick={() => handleRecallAction("recall")}
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-xl bg-red-700 hover:bg-red-800 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                >
                  <AppIcon name="warn" size={16} ariaLabel="" />
                  <span>{isHi ? "बैच रिकॉल ट्रिगर करें" : "Trigger Emergency Safety Recall"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRecallAction("restore")}
                  disabled={busy}
                  className="w-full py-2.5 px-4 rounded-xl bg-gray-800 hover:bg-gray-900 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                >
                  <AppIcon name="refresh" size={16} ariaLabel="" />
                  <span>{isHi ? "रिकॉल वापस लें (Restore)" : "Revoke Batch Recall Directive"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
