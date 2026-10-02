"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import AppIcon from "@/components/icons/AppIcon";
import { speakSpeechText } from "@/lib/speech";
import { useLanguage } from "@/context/LanguageContext";
import BeeLoader from "@/components/ui/BeeLoader";
import {
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Volume2,
  VolumeX,
  Check,
  Clock,
  Lock,
  RotateCw,
  FileText,
} from "lucide-react";

interface ConsumerTraceClientProps {
  initialToken: string;
  jarSerial?: string | null;
  isBottleRoute?: boolean;
}

export default function ConsumerTraceClient({
  initialToken,
  jarSerial,
  isBottleRoute = false,
}: ConsumerTraceClientProps) {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [selectedBottleSerial, setSelectedBottleSerial] = useState<string | null>(jarSerial || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [showSecurityExplainer, setShowSecurityExplainer] = useState(false);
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

  // Client safety check: if token doesn't start with t_, auto-replace with token API
  useEffect(() => {
    if (initialToken && !initialToken.startsWith("t_")) {
      fetch(`/api/trace/token?batchId=${encodeURIComponent(initialToken)}${jarSerial ? `&j=${encodeURIComponent(jarSerial)}` : ""}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((tokenData) => {
          if (tokenData?.token) {
            router.replace(isBottleRoute ? `/trace/bottle/${tokenData.token}` : `/trace/${tokenData.token}`);
          }
        })
        .catch(() => {});
    }
  }, [initialToken, jarSerial, router, isBottleRoute]);

  const [isRefreshing, setIsRefreshing] = useState(false);

  // 0ms instant display from session cache
  useEffect(() => {
    if (typeof window !== "undefined" && initialToken) {
      const cacheKey = `honeychain_trace_${initialToken}_${jarSerial || "batch"}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && (parsed.batchId || parsed.verified !== undefined)) {
            setData(parsed);
            setLoading(false);
          }
        } catch {}
      }
    }
  }, [initialToken, jarSerial]);

  const fetchConsumerPassport = useCallback(async (isBackground = false) => {
    if (!initialToken) return;
    try {
      if (!isBackground) setLoading(true);
      setError(null);

      const q = new URLSearchParams();
      if (jarSerial) q.set("j", jarSerial);

      const url = `/api/trace/${encodeURIComponent(initialToken)}${q.toString() ? `?${q.toString()}` : ""}`;
      const res = await fetch(url, { cache: "no-store" });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setError(errData.error || (isHi ? "शहद का सत्यापन रिकॉर्ड नहीं मिला।" : "Authentic honey record not found on registry."));
        setLoading(false);
        return;
      }

      const json = await res.json();
      setData(json);
      if (json.bottleSerial) {
        setSelectedBottleSerial(json.bottleSerial);
      }

      if (typeof window !== "undefined" && initialToken) {
        const cacheKey = `honeychain_trace_${initialToken}_${jarSerial || "batch"}`;
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(json));
        } catch {}
      }
    } catch (err: any) {
      console.error("Trace load error:", err);
      setError(isHi ? "डेटा लोड करने में असमर्थ। कृपया पुनः प्रयास करें।" : "Failed to load authenticity passport.");
    } finally {
      setLoading(false);
    }
  }, [initialToken, jarSerial, isHi]);

  useEffect(() => {
    fetchConsumerPassport(Boolean(data));
  }, [fetchConsumerPassport]);

  const handleRefresh = async () => {
    if (typeof window !== "undefined" && initialToken) {
      const cacheKey = `honeychain_trace_${initialToken}_${jarSerial || "batch"}`;
      try {
        sessionStorage.removeItem(cacheKey);
      } catch {}
    }
    setIsRefreshing(true);
    await fetchConsumerPassport(false);
    setIsRefreshing(false);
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

  const handleSpeak = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!data) return;

    const honeyName = data.honeyType || (isHi ? "प्राकृतिक शहद" : "Pure Honey");
    const beekeeperName = data.beekeeper?.name || (isHi ? "पंजीकृत पालक" : "Registered Beekeeper");
    const origin = data.originLocation || (isHi ? "उत्तराखंड" : "India");

    let script = "";
    if (data.tampered) {
      script = isHi
        ? "चेतावनी! इस शहद के डेटा में छेड़छाड़ पाई गई है। कृपया इसका सेवन न करें।"
        : "Warning! Cryptographic tampering detected in this bottle. Do not consume.";
    } else if (data.recalled) {
      script = isHi
        ? "सावधानी! यह शहद बैच खाद्य सुरक्षा अधिकारियों द्वारा वापस लिया गया है।"
        : "Alert! This honey batch has been officially recalled by food safety authorities.";
    } else if (data.quality?.status === "FAIL") {
      script = isHi
        ? "चेतावनी! यह शहद प्रयोगशाला गुणवत्ता परीक्षण में विफल रहा है।"
        : "Warning! This honey failed certified laboratory testing.";
    } else if (!data.isJourneyComplete) {
      script = isHi
        ? `हनीचेन लाइव सप्लाई चेन ट्रैकिंग। यह ${honeyName} ${beekeeperName} द्वारा ${origin} में निकाला गया है। वर्तमान में यह बैच चरण ${data.completedMilestonesCount || 1} पर है और प्रसंस्करण एवं परीक्षण के लिए प्रतीक्षारत है।`
        : `HoneyChain live supply chain tracking. This ${honeyName} was harvested by ${beekeeperName} in ${origin}. It is currently at stage ${data.completedMilestonesCount || 1} of ${data.totalMilestonesCount || 6}, and is awaiting processing and certified lab testing.`;
    } else {
      script = isHi
        ? `हनीचेन सत्यापन सफल! यह ${honeyName} ${beekeeperName} द्वारा ${origin} में निकाला गया है और राष्ट्रीय प्रयोगशाला परीक्षण में पूर्णतः खरा उतरा है। यह 100% शुद्ध और सुरक्षित है।`
        : `HoneyChain verification successful! This ${honeyName} was harvested by ${beekeeperName} in ${origin}, and has passed all certified laboratory purity tests. It is 100% pure and authentic.`;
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

  if (loading && !data) {
    return <BeeLoader message={isHi ? "एन्क्रिप्टेड पासपोर्ट लोड हो रहा है..." : "Authenticating Digital Provenance..."} />;
  }

  // ── Record Not Found Error ──
  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <XCircle size={44} className="mx-auto text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "शहद का रिकॉर्ड नहीं मिला" : "Authentic Record Not Found"}
          </h2>
          <p className="text-xs text-gray-600 max-w-xs mx-auto">
            {error || (isHi ? "यह क्यूआर कोड हनीचेन आधिकारिक रजिस्ट्री पर पंजीकृत नहीं है।" : "This QR token is not registered on the official HoneyChain registry.")}
          </p>
          <Link
            href="/"
            className="inline-block py-2.5 px-5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition-all mt-2"
          >
            {isHi ? "मुख्य पृष्ठ पर जाएं" : "Return to Home"}
          </Link>
        </div>
      </div>
    );
  }

  const isTampered = !!data.tampered;
  const isRecalled = !!data.recalled;
  const isLabFailed = data.quality?.status === "FAIL";
  const inDanger = isTampered || isRecalled || isLabFailed;
  const hasAnomaly = !inDanger && !!data.anomalyWarning;
  const isVerified = data.verified && !inDanger;


  return (
    <div className="min-h-screen bg-[#fdfbf7] text-gray-900 font-sans pb-24 antialiased">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-amber-200/80 px-4 sm:px-6 py-3">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="p-1.5 rounded-lg bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors"
              title="Home"
            >
              <AppIcon name="back" size={15} />
            </Link>
            <Image src="/apple-icon.png" alt="HoneyChain" width={22} height={22} className="rounded-md" />
            <span className="font-extrabold text-xs tracking-wider uppercase text-amber-900 font-[family-name:var(--font-outfit)]">
              HoneyChain
            </span>
            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
              KVIC
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Voice Assistant */}
            <button
              onClick={handleSpeak}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                speaking ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-amber-100 text-amber-900 hover:bg-amber-200"
              }`}
              title={isHi ? "ऑडियो सुनें" : "Listen to Provenance"}
            >
              {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="text-[11px] hidden sm:inline">{speaking ? (isHi ? "रोकें" : "Stop") : (isHi ? "सुनें" : "Listen")}</span>
            </button>

            {/* Real-time Refresh */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
              title={isHi ? "ताज़ा करें" : "Refresh"}
            >
              <RotateCw size={13} className={isRefreshing ? "animate-spin text-amber-700" : ""} />
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(isHi ? "en" : "hi")}
              className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold transition-colors cursor-pointer border border-gray-200"
            >
              {isHi ? "English" : "हिंदी"}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content Container (Consumer Optimized Width) ── */}
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* ── Danger Directive (if Tampered, Recalled, or Failed) ── */}
        {inDanger && (
          <section className="rounded-3xl bg-rose-50 border-2 border-rose-300 p-5 text-left space-y-3 shadow-md">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <ShieldAlert size={22} />
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 border border-rose-300">
                  {isTampered
                    ? (isHi ? "क्रिप्टोग्राफिक विफलता" : "Tamper Alert")
                    : isLabFailed
                    ? (isHi ? "गुणवत्ता विफल" : "Quality Test Failed")
                    : (isHi ? "वापसी आदेश" : "Product Recalled")}
                </span>
                <h2 className="text-base font-black text-rose-950 font-[family-name:var(--font-outfit)] leading-snug">
                  {isTampered
                    ? (isHi ? "डेटा छेड़छाड़ — सेवन न करें" : "Cryptographic Tamper Alert — Do Not Consume")
                    : isLabFailed
                    ? (isHi ? "प्रयोगशाला परीक्षण विफल — सेवन न करें" : "Lab Inspection Failed — Do Not Consume")
                    : (isHi ? "आधिकारिक रिकॉल आदेश — सेवन न करें" : "Product Recall Directive — Do Not Consume")}
                </h2>
                <p className="text-xs text-rose-900/90 leading-relaxed">
                  {isTampered
                    ? (isHi
                      ? "इस बोतल का डेटा ब्लॉकचेन रिकॉर्ड से मेल नहीं खाता है।"
                      : "This bottle's metadata does not match the blockchain record.")
                    : isLabFailed
                    ? (isHi
                      ? "यह उत्पाद अधिकृत प्रयोगशाला परीक्षण में फेल हो गया है।"
                      : "This product failed certified laboratory testing standards.")
                    : (data.recallReason || (isHi ? "सुरक्षा कारणों से वापस लिया गया।" : "Recalled by safety authorities."))}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── Top Hero Card: Consumer Story Headline ── */}
        <section
          className={`rounded-3xl border-2 p-6 text-center shadow-sm relative overflow-hidden transition-all ${
            inDanger
              ? "border-rose-300 bg-white"
              : hasAnomaly
              ? "border-amber-300 bg-white"
              : data.isJourneyComplete
              ? "border-emerald-300 bg-gradient-to-b from-emerald-50/70 via-white to-white"
              : "border-amber-300 bg-gradient-to-b from-amber-50/50 via-white to-white"
          }`}
        >
          {/* Status Badge Pill */}
          <div className="mb-2">
            {inDanger ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
                <span>{isHi ? "अस्वीकृत / असुरक्षित" : "Safety Flagged"}</span>
              </span>
            ) : hasAnomaly ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                <span>{isHi ? "स्कैन विसंगति चिन्हित" : "Scan Anomaly Notice"}</span>
              </span>
            ) : data.isJourneyComplete ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                <CheckCircle2 size={13} className="text-emerald-700" />
                <span>{isHi ? "प्रमाणित 100% शुद्ध शहद (उपभोक्ता हेतु तैयार)" : "✓ Product Verified (Consumer Ready)"}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span>
                  {isHi
                    ? `लाइव सप्लाई चेन • चरण ${data.completedMilestonesCount || 1}/${data.totalMilestonesCount || 6}`
                    : `Active Supply Chain • Stage ${data.completedMilestonesCount || 1} of ${data.totalMilestonesCount || 6}`}
                </span>
              </span>
            )}
          </div>

          <h1 className="text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight mt-1">
            {data.honeyType}
          </h1>

          {/* Product Yield & Bottle Tag */}
          <div className="flex items-center justify-center gap-1.5 mt-1.5 flex-wrap">
            {data.bottleSerial && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-900 text-[10px] font-mono font-bold">
                Bottle #{data.bottleSerial}
              </span>
            )}
            <span className="text-xs font-semibold text-gray-500">
              {data.quantityKg ? `${data.quantityKg} KG Certified Yield` : "500g Glass Jar"}
            </span>
          </div>

          <p className="text-xs font-bold text-amber-800 mt-2 bg-amber-50 inline-block px-3 py-1 rounded-full border border-amber-200">
            {data.isJourneyComplete
              ? (isHi ? "छत्ते से सीधे आपके घर तक" : "From Hive → Your Home")
              : (isHi
                  ? `वर्तमान स्थिति: ${data.currentStageTitle || "प्रसंस्करण की ओर"}`
                  : `Current Stage: ${data.currentStageTitle || "Awaiting Processing Custody"}`)}
          </p>

          {/* Trust Score Meter */}
          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="font-bold text-gray-700">
              {data.isJourneyComplete
                ? (isHi ? "प्रामाणिकता स्कोर" : "Authenticity Score")
                : (isHi ? "ब्लॉकचेन एंकर स्कोर" : "Blockchain Anchor Score")}
            </span>
            <div className="flex items-center gap-1">
              <span
                className={`font-black font-mono text-sm ${
                  isVerified || (data.trustScore >= 60 && !inDanger)
                    ? "text-emerald-700"
                    : inDanger
                    ? "text-rose-700"
                    : "text-amber-700"
                }`}
              >
                {data.trustScore || (isVerified ? 100 : 70)}
              </span>
              <span className="text-gray-400 font-semibold text-[11px]">/ 100</span>
            </div>
          </div>

          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isVerified || (data.trustScore >= 60 && !inDanger)
                  ? "bg-emerald-500"
                  : inDanger
                  ? "bg-rose-500"
                  : "bg-amber-500"
              }`}
              style={{ width: `${data.trustScore || (isVerified ? 100 : 70)}%` }}
            />
          </div>
        </section>

        {/* ── Cryptographic Bottle Unit Passport (If a bottle is selected or scanned) ── */}
        {(selectedBottleSerial || data.bottleSerial) ? (
          <section className="rounded-3xl border-2 border-amber-300/80 bg-white p-5 shadow-xs text-left space-y-3">
            <div className="flex items-center justify-between border-b border-amber-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center font-bold text-xs border border-amber-200">
                  🍯
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                    {isHi ? "प्रमाणित व्यक्तिगत बोतल पासपोर्ट" : "Certified Bottle Passport"}
                  </span>
                  <h3 className="text-sm font-extrabold text-gray-900 font-mono">
                    {data.batchId}-B{selectedBottleSerial || data.bottleSerial}
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {isHi ? "क्रिप्टो सीलबंद" : "Merkle Verified"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedBottleSerial(null)}
                  className="text-[10px] font-bold text-gray-500 hover:text-amber-800 bg-gray-100 hover:bg-amber-50 px-2 py-0.5 rounded-full transition-colors cursor-pointer"
                  title="View all bottles in this batch"
                >
                  ✕ {isHi ? "सभी बोतलें" : "All Bottles"}
                </button>
              </div>
            </div>

            {/* Seal / Tamper Status */}
            <div className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-600">{isHi ? "फैक्ट्री सील स्थिति:" : "Tamper Seal Status:"}</span>
                <span className="font-bold text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span>
                    {data.jarCheck?.status === "OK" || !data.jarCheck
                      ? (isHi ? "प्रामाणिक सील (प्रथम स्कैन)" : "Genuine Factory Seal (First Scan)")
                      : data.jarCheck?.status === "RESCAN"
                      ? (isHi ? `सत्यापित (स्कैन #${data.jarCheck.scannedCount})` : `Verified Rescan (#${data.jarCheck.scannedCount})`)
                      : (isHi ? "संभावित प्रतिलिपि चेतावनी" : "Duplicate QR Alert")}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-600">{isHi ? "मूल बैच (Mother Batch):" : "Mother Harvest Batch:"}</span>
                <span className="font-mono font-bold text-gray-900">{data.batchId}</span>
              </div>

              {/* Live custodian if available */}
              {(() => {
                const curSerial = selectedBottleSerial || data.bottleSerial;
                const bUnit = data.bottles?.find((b: any) => b.serial === curSerial);
                if (bUnit?.currentOwner?.name) {
                  return (
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-gray-600">{isHi ? "वर्तमान संरक्षक:" : "Current Custodian:"}</span>
                      <span className="font-bold text-gray-900">{bUnit.currentOwner.name} ({bUnit.currentOwner.role})</span>
                    </div>
                  );
                }
                return null;
              })()}

              {data.merkleRoot && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-amber-200/40">
                  <span className="font-semibold text-gray-600">{isHi ? "मर्कल ट्री रूट:" : "Merkle Tree Root:"}</span>
                  <span className="font-mono text-[11px] text-purple-700 font-bold" title={data.merkleRoot}>
                    {data.merkleRoot.slice(0, 10)}...{data.merkleRoot.slice(-8)}
                  </span>
                </div>
              )}

              {data.contractAddress && (
                <div className="flex items-center justify-between text-xs pt-1 border-t border-amber-200/40">
                  <span className="font-semibold text-gray-600">{isHi ? "स्मार्ट अनुबंध (Sepolia):" : "Smart Contract (Sepolia):"}</span>
                  <a
                    href={`https://sepolia.etherscan.io/address/${data.contractAddress}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] text-purple-700 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>{data.contractAddress.slice(0, 8)}...{data.contractAddress.slice(-6)}</span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              )}
            </div>

            {/* Switch Bottle or View All Bottles Toggle */}
            {data.bottles && data.bottles.length > 1 && (
              <div className="pt-1">
                <span className="text-[10px] font-bold text-gray-500 block mb-1.5">
                  {isHi ? "इस बैच की अन्य बोतलें जांचें:" : "Switch to another bottle in this batch:"}
                </span>
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  {data.bottles.map((b: any) => {
                    const isSelected = (selectedBottleSerial || data.bottleSerial) === b.serial;
                    return (
                      <button
                        key={b.serial}
                        type="button"
                        onClick={() => setSelectedBottleSerial(b.serial)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-amber-600 text-white shadow-2xs"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
                        }`}
                      >
                        #{b.serial}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        ) : data.bottles && data.bottles.length > 0 ? (
          /* ── Batch Packaging Overview with Branched Bottles Selector ── */
          <section className="rounded-3xl border-2 border-emerald-200/80 bg-white p-5 shadow-xs text-left space-y-3">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs">
                  🌿
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    {isHi ? "शाखित बोतल इन्वेंटरी" : "Branched Bottle Units (Merkle Tree)"}
                  </span>
                  <h3 className="text-xs font-bold text-gray-900">
                    {isHi
                      ? `यह थोक बैच ${data.bottles.length} व्यक्तिगत बोतलों में पैक किया गया है`
                      : `Packaged into ${data.bottles.length} serialized consumer bottles`}
                  </h3>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {data.bottles.length} Units
              </span>
            </div>

            <p className="text-[11px] text-gray-500">
              {isHi
                ? "प्रत्येक बोतल का अपना विशिष्ट क्रिप्टोग्राफिक पासपोर्ट है। व्यक्तिगत मर्कल लीफ और फैक्ट्री सील देखने के लिए बोतल चुनें:"
                : "Each bottle has its own unique cryptographic passport. Select any bottle to verify its individual Merkle leaf:"}
            </p>

            {/* Bottle Chips Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {data.bottles.map((b: any) => (
                <button
                  key={b.serial}
                  type="button"
                  onClick={() => setSelectedBottleSerial(b.serial)}
                  className="p-2.5 rounded-xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-100/70 hover:border-amber-400 text-left transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-mono font-bold text-amber-950">Bottle #{b.serial}</span>
                    <span className="text-[9px] text-emerald-700 font-bold">✓ Sealed</span>
                  </div>
                  <span className="text-[9px] text-gray-400 mt-1 truncate font-mono">
                    {b.leafHash ? `${b.leafHash.slice(0, 6)}...` : "Merkle Leaf"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {/* ── "The Journey of this Honey" Header ── */}
        <div className="pt-2 text-center">
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-bold block">
            {isHi ? "पारदर्शिता सफर" : "Provenance Story"}
          </span>
          <h2 className="text-lg font-black text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "इस शहद का प्रामाणिक सफर" : "The Journey of this Honey"}
          </h2>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {data.isJourneyComplete
              ? (isHi ? "उत्पादन से उपभोक्ता तक का हर पड़ाव" : "From registered hive to your table")
              : (isHi
                  ? `लाइव ट्रैकिंग: ${data.completedMilestonesCount || 1} चरण सत्यापित • ${(data.totalMilestonesCount || 6) - (data.completedMilestonesCount || 1)} चरण आगामी`
                  : `Live Tracking: ${data.completedMilestonesCount || 1} milestone verified • ${(data.totalMilestonesCount || 6) - (data.completedMilestonesCount || 1)} upcoming`)}
          </p>
        </div>

        {/* ── Vertical Consumer Journey Timeline ── */}
        <section className="space-y-3 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-amber-200/80">
          {(data.consumerMilestones || []).map((m: any, idx: number) => {
            const isCompleted = m.status === "COMPLETED";
            const isInProgress = m.status === "IN_PROGRESS";
            const isPending = m.status === "PENDING" || !m.status;
            const isFailed = m.status === "FAILED";

            const isHarvest = m.key === "HARVESTED";
            const isProcessing = m.key === "PROCESSED";
            const isLab = m.key === "QUALITY_TESTED";
            const isPacking = m.key === "PACKED";
            const isDistribution = m.key === "DISTRIBUTED";
            const isRetail = m.key === "RETAIL";

            return (
              <div key={`milestone-${idx}`} className="relative pl-9 group">
                {/* Node Step Badge */}
                {isCompleted ? (
                  <div className="absolute left-1 top-2 w-7 h-7 rounded-full bg-emerald-600 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-white">
                    {m.step}
                  </div>
                ) : isInProgress ? (
                  <div className="absolute left-1 top-2 w-7 h-7 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-amber-200 animate-pulse">
                    {m.step}
                  </div>
                ) : isFailed ? (
                  <div className="absolute left-1 top-2 w-7 h-7 rounded-full bg-rose-600 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-rose-200">
                    <XCircle size={14} />
                  </div>
                ) : (
                  <div className="absolute left-1 top-2 w-7 h-7 rounded-full bg-gray-100 text-gray-400 font-bold text-xs flex items-center justify-center z-10 border border-gray-300 ring-4 ring-white">
                    {m.step}
                  </div>
                )}

                {/* Completed Milestone Card */}
                {isCompleted && (
                  <div className="bg-white border border-emerald-200/90 rounded-2xl p-4 shadow-xs hover:border-emerald-300 transition-all space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                        <Check size={11} className="stroke-[3]" />
                        <span>{m.title}</span>
                      </span>
                      {m.date && (
                        <span className="text-[10px] font-semibold text-gray-500 flex items-center gap-1">
                          <Calendar size={11} />
                          <span>{formatDate(m.date)}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-700 leading-snug">{m.description}</p>

                    {/* 1. Harvest Extra Details */}
                    {isHarvest && (
                      <div className="pt-1 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-gray-400 block font-bold uppercase">{isHi ? "पालक" : "Beekeeper"}</span>
                          <span className="font-bold text-gray-900 mt-0.5 flex items-center gap-1">
                            <span>{m.actorName}</span>
                            {m.actorVerified && <CheckCircle2 size={12} className="text-emerald-600" />}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 block font-bold uppercase">{isHi ? "स्थान" : "Origin"}</span>
                          <span className="font-semibold text-gray-800 mt-0.5 flex items-center gap-1">
                            <MapPin size={11} className="text-amber-600 shrink-0" />
                            <span className="truncate">{m.location}</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* 2. Processing Extra Details */}
                    {isProcessing && (
                      <div className="pt-1 border-t border-gray-100 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">{isHi ? "प्रसंस्करण इकाई" : "Facility"}</span>
                          <span className="font-bold text-gray-900">{m.facilityName}</span>
                        </div>
                        <div className="space-y-1 pt-1">
                          {(m.highlights || []).map((h: string, hIdx: number) => (
                            <div key={hIdx} className="flex items-center gap-1.5 text-[11px] text-emerald-800">
                              <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 3. Quality Lab Extra Details */}
                    {isLab && (
                      <div className="pt-1 border-t border-gray-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">{isHi ? "परीक्षण लैब" : "Certified Lab"}</span>
                          <span className="font-bold text-gray-900 text-right truncate max-w-[180px]">{m.testedBy}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">Moisture</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.moisture?.value ? `${m.parameters.moisture.value}%` : "—"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">&lt; 20% (Govt OK)</span>
                          </div>
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">HMF Freshness</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.hmf?.value ? `${m.parameters.hmf.value} mg/kg` : "—"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">&lt; 80 mg/kg (Fresh)</span>
                          </div>
                        </div>

                        {m.certificateUrl && (
                          <a
                            href={m.certificateUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full transition-colors shadow-2xs mt-1"
                            title={isHi ? "लैब रिपोर्ट देखें" : "View Lab Report"}
                          >
                            <FileText size={12} className="text-purple-600" />
                            <span>{isHi ? "लैब रिपोर्ट देखें" : "View Lab Report"}</span>
                            <ExternalLink size={11} className="text-purple-500" />
                          </a>
                        )}
                      </div>
                    )}

                    {/* 4. Packaging Extra Details */}
                    {isPacking && (
                      <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-500">{isHi ? "पैकेज सुरक्षा" : "Tamper Seal"}</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {isHi ? "फैक्ट्री सील सुरक्षित ✓" : "Factory Sealed Genuine ✓"}
                        </span>
                      </div>
                    )}

                    {/* 5. Distribution Extra Details */}
                    {isDistribution && (
                      <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-500">{isHi ? "मार्ग" : "Transit"}</span>
                        <span className="font-semibold text-gray-800 truncate max-w-[200px]">
                          {m.fromLocation} → {m.toLocation}
                        </span>
                      </div>
                    )}

                    {/* 6. Retail Extra Details */}
                    {isRetail && (
                      <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="text-gray-500">{isHi ? "बाजार स्थिति" : "Market Status"}</span>
                        <span className="font-bold text-emerald-700">
                          {isHi ? "उपभोक्ता हेतु प्रमाणित ✓" : "Ready for Consumer ✓"}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* In Progress Active Milestone Card */}
                {isInProgress && (
                  <div className="bg-gradient-to-br from-amber-50/80 via-white to-white border-2 border-amber-400 rounded-2xl p-4 shadow-sm hover:border-amber-500 transition-all space-y-2 text-left">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-950 bg-amber-200/80 px-2 py-0.5 rounded border border-amber-300 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-ping" />
                          <span>{m.title}</span>
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/50">
                          {isHi ? "वर्तमान चरण" : "Active Stage"}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-800 flex items-center gap-1 bg-amber-100/70 px-2 py-0.5 rounded">
                        <Clock size={11} className="animate-spin" style={{ animationDuration: "3s" }} />
                        <span>{isHi ? "कार्य प्रगति पर" : "In Progress"}</span>
                      </span>
                    </div>

                    <p className="text-xs text-gray-800 font-medium leading-snug">{m.description}</p>

                    {/* In Progress highlights if available */}
                    {m.highlights && m.highlights.length > 0 && (
                      <div className="pt-1.5 border-t border-amber-100 space-y-1">
                        {m.highlights.map((h: string, hIdx: number) => (
                          <div key={hIdx} className="flex items-center gap-1.5 text-[11px] text-amber-900">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Pending Upcoming Milestone Card */}
                {isPending && (
                  <div className="bg-gray-50/70 border border-dashed border-gray-200 rounded-2xl p-3.5 shadow-none transition-all space-y-1.5 text-left opacity-75">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                        {m.title}
                      </span>
                      <span className="text-[10px] font-semibold text-gray-400 flex items-center gap-1">
                        <Lock size={10} />
                        <span>{isHi ? "आगामी चरण" : "Upcoming Stage"}</span>
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 leading-snug">{m.description}</p>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* ── Record Protected: Simple Blockchain Explainer Section ── */}
        <section className="bg-white rounded-3xl border border-amber-200/80 p-5 text-center space-y-3 shadow-xs">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldCheck size={22} />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)]">
              {isHi ? "अपरिवर्तनीय डिजिटल लेजर द्वारा सुरक्षित" : "Record Protected by HoneyChain"}
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed max-w-xs mx-auto">
              {isHi
                ? "इस शहद की पूरी यात्रा का डिजिटल रिकॉर्ड अपरिवर्तनीय है, जिसे बाद में बदला नहीं जा सकता।"
                : "The vital milestones of this product's journey are secured in a tamper-evident digital record."}
            </p>
          </div>

          <button
            onClick={() => setShowSecurityExplainer(!showSecurityExplainer)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 px-3.5 py-1.5 rounded-xl border border-amber-200 transition-all cursor-pointer"
          >
            <HelpCircle size={13} />
            <span>{isHi ? "यह कैसे काम करता है?" : "How does this work?"}</span>
            {showSecurityExplainer ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          {showSecurityExplainer && (
            <div className="pt-3 border-t border-gray-100 text-left text-xs space-y-2 bg-amber-50/50 p-3.5 rounded-2xl text-gray-700 leading-relaxed animate-in fade-in duration-200">
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-900 shrink-0">1.</span>
                <span>{isHi ? "मधुमक्खी पालक से लैब तक हर चरण डिजिटल रूप से दर्ज होता है।" : "Each milestone is verified and digitally signed by certified stakeholders."}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-900 shrink-0">2.</span>
                <span>{isHi ? "क्रिप्टोग्राफिक सुरक्षा के कारण लैब रिपोर्ट में फेरबदल असंभव है।" : "Cryptographic data hashes prevent alteration of laboratory test results."}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-900 shrink-0">3.</span>
                <span>{isHi ? "विकेंद्रीकृत ब्लॉकचेन पर सबूत सुरक्षित रूप से एंकर किए गए हैं।" : "Important proofs are anchored to the public Ethereum ledger."}</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-900 shrink-0">4.</span>
                <span>{isHi ? "यह सुनिश्चित करता है कि आपके हाथ में मौजूद शहद 100% शुद्ध और असली है।" : "This guarantees that later modification is immediately detectable."}</span>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
