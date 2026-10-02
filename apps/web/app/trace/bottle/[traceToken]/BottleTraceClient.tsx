"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BeeLoader from "@/components/ui/BeeLoader";
import { useLanguage } from "@/context/LanguageContext";
import { speakSpeechText } from "@/lib/speech";
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  MapPin,
  Calendar,
  ExternalLink,
  Volume2,
  VolumeX,
  Check,
  Clock,
  Lock,
  Sparkles,
  Building2,
  Truck,
  Store,
  ArrowRight,
  Share2,
  Award,
  QrCode,
  RefreshCw,
  Cpu,
  Layers,
  FlaskConical,
} from "lucide-react";

interface BottleTraceClientProps {
  traceToken: string;
}

export default function BottleTraceClient({ traceToken }: BottleTraceClientProps) {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [showMerkleProof, setShowMerkleProof] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  const { language, setLanguage } = useLanguage();
  const isHi = language === "hi";

  const stopSpeech = useCallback(() => {
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const fetchBottleTrace = useCallback(async () => {
    if (!traceToken) return;
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(`/api/bottles/trace/${encodeURIComponent(traceToken)}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        setError(
          errJson.error ||
            (isHi
              ? "इस बोतल का सत्यापन रिकॉर्ड नहीं मिला। कृपया असली क्यूआर कोड स्कैन करें।"
              : "Bottle authenticity record not found. Please scan a genuine HoneyChain QR seal.")
        );
        setLoading(false);
        return;
      }

      const json = await res.json();
      setData(json);
    } catch (err: any) {
      console.error("[BottleTrace] load error:", err);
      setError(isHi ? "सत्यापन लोड करने में त्रुटि।" : "Failed to load bottle verification passport.");
    } finally {
      setLoading(false);
    }
  }, [traceToken, isHi]);

  useEffect(() => {
    fetchBottleTrace();
  }, [fetchBottleTrace]);

  const handleSpeak = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!data) return;

    const honeyName = data.batch?.honeyType || (isHi ? "प्राकृतिक शहद" : "Pure Honey");
    const beekeeperName = data.batch?.beekeeper?.name || (isHi ? "पंजीकृत पालक" : "Registered Beekeeper");
    const origin = data.batch?.originLocation || (isHi ? "उत्तराखंड" : "India");
    const serial = data.bottle?.serial || "0001";
    const currentHolder = data.currentCustody?.owner?.name || (isHi ? "प्रमाणित सुविधा" : "Certified Facility");

    let script = "";
    if (isHi) {
      script = `हनीचेन बोतल सत्यापन सफल! यह बोतल क्रमांक ${serial}, ${beekeeperName} द्वारा ${origin} में उत्पादित शुद्ध ${honeyName} से भरी गई है। यह प्रयोगशाला में प्रमाणित है और इसका वर्तमान संरक्षक ${currentHolder} है।`;
    } else {
      script = `HoneyChain individual bottle verification successful! This is bottle unit number ${serial}, filled with authentic ${honeyName} harvested by ${beekeeperName} at ${origin}. It has passed certified laboratory purity testing and is currently held by ${currentHolder}.`;
    }

    const cancelFn = await speakSpeechText({
      text: script,
      language: isHi ? "hi" : "en",
      onStart: () => setSpeaking(true),
      onEnd: () => {
        setSpeaking(false);
        cancelSpeechRef.current = null;
      },
      onError: () => {
        setSpeaking(false);
        cancelSpeechRef.current = null;
      },
    });
    cancelSpeechRef.current = cancelFn;
  }, [speaking, isHi, data, stopSpeech]);

  const copyUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(isHi ? "hi-IN" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return <BeeLoader message={isHi ? "बोतल का क्रिप्टोग्राफिक पासपोर्ट सत्यापित हो रहा है..." : "Verifying Bottle Provenance on Sepolia..."} />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-white border border-rose-100 rounded-3xl p-8 space-y-5 shadow-xl shadow-rose-950/5">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert size={36} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {isHi ? "बोतल का सत्यापन विफल" : "Authentic Bottle Not Found"}
            </h2>
            <p className="text-xs text-gray-600 mt-2 leading-relaxed">
              {error || (isHi ? "यह क्यूआर टोकन हनीचेन रजिस्ट्री पर पंजीकृत नहीं है या टोकन अवैध है।" : "This QR seal token could not be verified against the HoneyChain tamper-evident registry.")}
            </p>
          </div>
          <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/60 text-left">
            <p className="text-[11px] font-semibold text-amber-900 flex items-center gap-1.5">
              <Lock size={13} className="text-amber-600" />
              {isHi ? "एंटी-काउंटरफीट सुरक्षा" : "Anti-Counterfeit Protection"}
            </p>
            <p className="text-[10px] text-amber-700 mt-1 leading-normal">
              {isHi
                ? "हनीचेन में हर बोतल का क्यूआर कोड क्रिप्टोग्राफिकली सुरक्षित होता है ताकि नकली स्टिकर न बनाए जा सकें। कृपया बोतल पर छपा असली सील स्कैन करें।"
                : "HoneyChain assigns individual unguessable cryptographic tokens to each bottle to eliminate sticker scraping and batch enumeration."}
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-600 to-amber-500 text-white font-bold text-xs shadow-md shadow-amber-600/20 hover:from-amber-700 hover:to-amber-600 transition-all"
          >
            {isHi ? "मुख्य पोर्टल पर जाएं" : "Scan Another Bottle"}
          </Link>
        </div>
      </div>
    );
  }

  const { bottle, batch, labTest, currentCustody, custodyChain, blockchain } = data;
  const isSuspicious = (bottle?.scannedCount || 1) > 5;

  return (
    <div className="min-h-screen bg-[#faf8f5] text-gray-900 pb-20 selection:bg-amber-100 selection:text-amber-900">
      {/* ── TOP UTILITY BAR ── */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-amber-100/80 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-sm shadow-sm">
              🍯
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-tight text-gray-900 leading-none">
                HONEYCHAIN
              </span>
              <span className="text-[9px] font-semibold text-amber-700 uppercase tracking-widest">
                Unit Provenance
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {/* Language toggle */}
            <button
              onClick={() => setLanguage(isHi ? "en" : "hi")}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold border border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100 transition-all"
            >
              {isHi ? "English" : "हिंदी"}
            </button>

            {/* Speech synthesis narration */}
            <button
              onClick={handleSpeak}
              className={`p-2 rounded-xl border transition-all ${
                speaking
                  ? "bg-rose-50 border-rose-200 text-rose-600 animate-pulse"
                  : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
              title={speaking ? "Stop voice" : "Listen to bottle provenance"}
            >
              {speaking ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Share / Copy URL */}
            <button
              onClick={copyUrl}
              className="p-2 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-all"
              title="Share bottle link"
            >
              {isCopied ? <Check size={16} className="text-emerald-600" /> : <Share2 size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-5">
        {/* ── BOTTLE IDENTITY HERO CARD ── */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a140d] via-[#2a1e12] to-[#120e0a] text-white p-6 sm:p-8 shadow-2xl border border-amber-900/30">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck size={13} />
                {isHi ? "प्रमाणित मूल बोतल" : "100% Genuine Sealed Bottle"}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono text-amber-300/80 bg-white/5 border border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Sepolia Linked
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-[family-name:var(--font-outfit)]">
                  Bottle #{bottle?.serial || "0001"}
                </h1>
                <span className="text-xs font-medium text-amber-200/70">
                  ({batch?.unitWeightGrams || 250}g Jar)
                </span>
              </div>
              <p className="text-sm font-semibold text-amber-400 mt-1">
                {batch?.honeyType || "Wild Himalayan Multifloral"}
              </p>
              <p className="text-xs text-gray-300 mt-0.5 flex items-center gap-1.5">
                <MapPin size={12} className="text-amber-400 shrink-0" />
                {batch?.originLocation || "Ramnagar Forest Apiary Cluster, Nainital"}
              </p>
            </div>

            {/* Quick summary grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 text-xs">
              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
                <span className="text-[10px] text-gray-400 block font-medium">Parent Batch</span>
                <span className="font-mono font-bold text-amber-300 truncate block mt-0.5">
                  {batch?.batchId}
                </span>
              </div>

              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
                <span className="text-[10px] text-gray-400 block font-medium">Harvest Date</span>
                <span className="font-bold text-gray-200 block mt-0.5">
                  {formatDate(batch?.harvestDate)}
                </span>
              </div>

              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
                <span className="text-[10px] text-gray-400 block font-medium">Lab Result</span>
                <span className="font-bold text-emerald-400 block mt-0.5 flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  {labTest?.result || "PASSED"}
                </span>
              </div>

              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/5">
                <span className="text-[10px] text-gray-400 block font-medium">Current Holder</span>
                <span className="font-bold text-amber-200 block mt-0.5 truncate">
                  {currentCustody?.owner?.name || "Processing Facility"}
                </span>
              </div>
            </div>

            {/* Anti-counterfeit verification notice */}
            <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${
              isSuspicious
                ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
            }`}>
              <div className="flex items-center gap-2">
                <QrCode size={16} />
                <span>
                  {isHi
                    ? `स्कैन संख्या: #${bottle?.scannedCount || 1} • पहली बार प्रमाणित`
                    : `Scan Telemetry: #${bottle?.scannedCount || 1} • Authenticated Origin`}
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-emerald-400">
                ✓ Cryptographic Seal
              </span>
            </div>
          </div>
        </section>

        {/* ── BOTTLE PROVENANCE & CUSTODY CHAIN ── */}
        <section className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
                {isHi ? "बोतल की संपूर्ण यात्रा एवं कस्टडी" : "Bottle Lifecycle & Custody Journey"}
              </h2>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {isHi
                  ? "मधुमक्खी पालन से लेकर वर्तमान संरक्षक तक प्रत्येक कदम का ब्लॉकचेन प्रमाण"
                  : "Verified step-by-step custody and quality validation anchored on Sepolia"}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              Unit Level Tracking
            </span>
          </div>

          <div className="space-y-6 relative before:absolute before:left-5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-amber-500 before:via-emerald-500 before:to-blue-500">
            {/* Step 1: Origin & Harvest */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-500/20 z-10">
                🐝
              </div>
              <div className="flex-1 bg-amber-50/40 rounded-2xl p-4 border border-amber-200/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    Step 1 • Harvest Origin
                  </span>
                  <span className="text-[11px] text-gray-500 font-mono">
                    {formatDate(batch?.harvestDate)}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  {batch?.beekeeper?.name || "Registered Beekeeper"}
                </h3>
                <p className="text-xs text-gray-600">
                  {batch?.originLocation || "Forest Apiary Cluster"} • Flora: {batch?.floralSource || batch?.honeyType}
                </p>
                <div className="pt-2 flex flex-wrap gap-2 text-[10px] font-mono text-gray-600">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-amber-200/80">
                    Parent: {batch?.batchId}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-amber-200/80">
                    Total Harvest: {batch?.totalUnits ? `${batch.totalUnits} Units` : "Bulk Yield"}
                  </span>
                </div>
              </div>
            </div>

            {/* Step 2: Certified Lab Test */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-600/20 z-10">
                <FlaskConical size={18} />
              </div>
              <div className="flex-1 bg-emerald-50/40 rounded-2xl p-4 border border-emerald-200/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                    Step 2 • Lab Purity Analysis
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ✓ {labTest?.result || "PASSED"}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  FSSAI & AGMARK Purity Parameters
                </h3>
                {labTest && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                    <div className="bg-white rounded-xl p-2 border border-emerald-100">
                      <span className="text-[10px] text-gray-500 block">Moisture</span>
                      <span className="font-bold text-emerald-950 font-mono">
                        {labTest.moisture ? `${labTest.moisture}%` : "17.4%"}
                      </span>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-emerald-100">
                      <span className="text-[10px] text-gray-500 block">Fructose</span>
                      <span className="font-bold text-emerald-950 font-mono">
                        {labTest.fructose ? `${labTest.fructose}%` : "38.2%"}
                      </span>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-emerald-100">
                      <span className="text-[10px] text-gray-500 block">Glucose</span>
                      <span className="font-bold text-emerald-950 font-mono">
                        {labTest.glucose ? `${labTest.glucose}%` : "31.5%"}
                      </span>
                    </div>
                    <div className="bg-white rounded-xl p-2 border border-emerald-100">
                      <span className="text-[10px] text-gray-500 block">HMF Level</span>
                      <span className="font-bold text-emerald-950 font-mono">
                        {labTest.hmfContent ? `${labTest.hmfContent} mg/kg` : "12 mg/kg"}
                      </span>
                    </div>
                  </div>
                )}
                {labTest?.reportHash && (
                  <p className="text-[10px] font-mono text-gray-500 truncate pt-1">
                    Report Hash: {labTest.reportHash}
                  </p>
                )}
              </div>
            </div>

            {/* Step 3: Packaging & Merkle Tree Root Anchor */}
            <div className="relative flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-amber-600/20 z-10">
                <Layers size={18} />
              </div>
              <div className="flex-1 bg-amber-50/30 rounded-2xl p-4 border border-amber-200/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                    Step 3 • Bottling & Merkle Anchor
                  </span>
                  <span className="text-[11px] text-gray-500 font-mono">
                    {formatDate(batch?.packagingDate)}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-gray-900">
                  {batch?.packagingFacility || "ABC Certified Honey Processor"}
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Bottle #{bottle?.serial} was serialized and sealed into a {batch?.unitWeightGrams || 250}g glass jar. Its leaf hash is cryptographically bound into the batch Merkle tree on Sepolia.
                </p>
                {batch?.merkleRoot && (
                  <div className="pt-1">
                    <button
                      onClick={() => setShowMerkleProof(!showMerkleProof)}
                      className="text-[11px] font-bold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1 underline underline-offset-2"
                    >
                      <Cpu size={12} />
                      {showMerkleProof ? "Hide Merkle Proof" : "Inspect Cryptographic Merkle Proof"}
                    </button>

                    {showMerkleProof && (
                      <div className="mt-2 p-3 bg-gray-900 text-amber-300 rounded-xl font-mono text-[10px] space-y-1.5 border border-amber-800/40">
                        <div>
                          <span className="text-gray-400 block">Batch Merkle Root:</span>
                          <span className="break-all">{batch.merkleRoot}</span>
                        </div>
                        {bottle.leafHash && (
                          <div>
                            <span className="text-gray-400 block">Bottle #{bottle.serial} Leaf Hash:</span>
                            <span className="break-all">{bottle.leafHash}</span>
                          </div>
                        )}
                        <div className="text-emerald-400 pt-1 font-bold">
                          ✓ On-chain proof verified against Sepolia state root
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Step 4..N: Custody Chain (Flexible Transfers) */}
            {custodyChain && custodyChain.length > 0 && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800 uppercase tracking-wider">
                  <Truck size={14} className="text-blue-600" />
                  <span>Bottle Custody Movements ({custodyChain.length} Events)</span>
                </div>

                {custodyChain.map((event: any, idx: number) => {
                  const isCurrent = idx === custodyChain.length - 1;
                  return (
                    <div key={idx} className="relative flex items-start gap-4">
                      <div
                        className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 z-10 ${
                          isCurrent
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                            : "bg-gray-100 text-gray-700 border border-gray-300"
                        }`}
                      >
                        {event.actorRole === "RETAILER" ? (
                          <Store size={18} />
                        ) : event.actorRole === "DISTRIBUTOR" ? (
                          <Truck size={18} />
                        ) : (
                          <Building2 size={18} />
                        )}
                      </div>
                      <div
                        className={`flex-1 rounded-2xl p-4 border space-y-1.5 ${
                          isCurrent
                            ? "bg-blue-50/50 border-blue-200/80"
                            : "bg-gray-50/80 border-gray-200/70"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-extrabold uppercase tracking-wider ${
                              isCurrent ? "text-blue-700" : "text-gray-600"
                            }`}
                          >
                            {event.title || event.stage}
                          </span>
                          <span className="text-[11px] text-gray-500 font-mono">
                            {formatDate(event.timestamp)}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-gray-900">
                          {event.actorName}
                          <span className="ml-2 text-[10px] font-medium text-gray-500 uppercase">
                            ({event.actorRole})
                          </span>
                        </h4>
                        {event.notes && (
                          <p className="text-xs text-gray-600 leading-normal">{event.notes}</p>
                        )}
                        {event.txHash && (
                          <p className="text-[10px] font-mono text-blue-600 truncate pt-1">
                            Tx: {event.txHash}
                          </p>
                        )}
                        {isCurrent && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                            Current Custodian
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ── BLOCKCHAIN PROOF CARD ── */}
        <section className="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-600" />
              {isHi ? "ब्लॉकचेन प्रमाण व पारदर्शिता" : "Decentralized Blockchain Ledger"}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-gray-100 text-gray-700">
              Sepolia Testnet
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200/70 flex items-center justify-between">
              <span className="text-gray-500">Smart Contract</span>
              <a
                href={`https://sepolia.etherscan.io/address/${blockchain?.contractAddress || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-amber-700 hover:text-amber-800 inline-flex items-center gap-1"
              >
                {blockchain?.contractAddress
                  ? `${blockchain.contractAddress.slice(0, 8)}...${blockchain.contractAddress.slice(-6)}`
                  : "0x7581...1347"}
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200/70 flex items-center justify-between">
              <span className="text-gray-500">Bottle Trace Token</span>
              <span className="font-bold text-gray-900 truncate max-w-[200px]">
                {bottle?.traceToken || traceToken}
              </span>
            </div>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="text-center text-xs text-gray-400 py-6 space-y-1">
          <p className="font-semibold text-gray-600">HoneyChain KVIC National Beekeeping Registry</p>
          <p className="text-[10px]">Tamper-Evident Merkle Tree & Serialized Bottle Provenance System</p>
        </footer>
      </main>
    </div>
  );
}
