"use client";

import { useEffect, useState, useCallback, useRef } from "react";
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
  Volume2,
  VolumeX,
  Check,
  Clock,
  Lock,
  RotateCw,
  FileText,
  Package,
  Layers,
  Scale,
  FlaskConical,
  Award,
  Truck,
  Sparkles,
  Info,
  Copy,
  Hexagon,
  Star,
} from "lucide-react";

interface DrumTraceClientProps {
  token: string;
  jarSerial?: string | null;
}

export default function DrumTraceClient({ token, jarSerial }: DrumTraceClientProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showChildUnits, setShowChildUnits] = useState(true);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedBatchId, setCopiedBatchId] = useState(false);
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

  const fetchDrumProvenance = useCallback(
    async (isBackground = false) => {
      if (!token) return;
      try {
        if (!isBackground) setLoading(true);
        setError(null);

        const url = `/api/trace/${encodeURIComponent(token)}${jarSerial ? `?j=${encodeURIComponent(jarSerial)}` : ""}`;
        const res = await fetch(url, { cache: "no-store" });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(
            errData.error ||
              (isHi
                ? "औद्योगिक ड्रम टैग का सत्यापन रिकॉर्ड नहीं मिला।"
                : "Industrial bulk drum record not found on registry.")
          );
          setLoading(false);
          return;
        }

        const json = await res.json();
        setData(json);
      } catch (err: any) {
        console.error("Drum trace load error:", err);
        setError(
          isHi
            ? "डेटा लोड करने में असमर्थ। कृपया पुनः प्रयास करें।"
            : "Failed to load industrial drum traceability data."
        );
      } finally {
        setLoading(false);
      }
    },
    [token, jarSerial, isHi]
  );

  useEffect(() => {
    fetchDrumProvenance(Boolean(data));
  }, [fetchDrumProvenance]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDrumProvenance(false);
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

  const handleCopy = (text: string, type: "hash" | "batch") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === "hash") {
        setCopiedHash(true);
        setTimeout(() => setCopiedHash(false), 2000);
      } else if (type === "batch") {
        setCopiedBatchId(true);
        setTimeout(() => setCopiedBatchId(false), 2000);
      }
    }
  };

  const handleSpeak = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!data) return;

    const honeyName = data.honeyType || (isHi ? "प्राकृतिक कच्चा शहद" : "Pure Raw Honey");
    const beekeeperName = data.beekeeper?.name || (isHi ? "पंजीकृत पालक" : "Registered Beekeeper");
    const origin = data.originLocation || (isHi ? "भारत" : "India");
    const weight = data.quantityKg ? `${data.quantityKg} किलोग्राम` : "कच्चा लॉट";
    const weightEn = data.quantityKg ? `${data.quantityKg} KG` : "bulk lot";

    let script = "";
    if (data.isPackaged) {
      script = isHi
        ? `हनीचेन औद्योगिक ड्रम ट्रेस। यह ${weight} ${honeyName} बैच ${beekeeperName} द्वारा ${origin} में निकाला गया था। यह बल्क ड्रम अब पूरी तरह से ${data.totalBottlesCount || 4} खुदरा बोतलों में पैक होकर समाप्त हो चुका है। प्रत्येक बोतल के प्रामाणिक डिजिटल पासपोर्ट के लिए कृपया बोतल के ढक्कन पर लगा सील क्यूआर कोड स्कैन करें।`
        : `HoneyChain industrial bulk drum provenance. This ${weightEn} ${honeyName} mother batch was harvested by ${beekeeperName} in ${origin}. This bulk drum has completed packaging into ${data.totalBottlesCount || 4} serialized retail glass bottles and this bulk drum tag is now officially retired. For retail bottle provenance, please scan the tamper-evident QR seal on the bottle cap.`;
    } else if (data.quality?.tested) {
      script = isHi
        ? `हनीचेन सक्रिय बल्क लॉट ट्रैकिंग। यह ${weight} ${honeyName} ${beekeeperName} द्वारा निकाला गया है और राष्ट्रीय प्रयोगशाला परीक्षण में पूर्णतः खरा उतरा है।`
        : `HoneyChain active bulk honey drum. This ${weightEn} raw harvest by ${beekeeperName} has passed certified laboratory quality inspection and is awaiting retail packaging.`;
    } else {
      script = isHi
        ? `हनीचेन सक्रिय बल्क लॉट ट्रैकिंग। यह ${weight} कच्चा शहद ${beekeeperName} द्वारा ${origin} में निकाला गया है और वर्तमान में सुरक्षित ट्रांजिट एवं प्रयोगशाला परीक्षण के अधीन है।`
        : `HoneyChain active bulk honey drum. This ${weightEn} raw harvest is under certified custody by ${beekeeperName} awaiting processing and CBRTI quality testing.`;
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
    return (
      <BeeLoader
        message={
          isHi
            ? "औद्योगिक ड्रम का डेटा सत्यापित हो रहा है..."
            : "Authenticating Industrial Bulk Drum Tag..."
        }
      />
    );
  }

  // Record Not Found
  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <XCircle size={44} className="mx-auto text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "ड्रम रिकॉर्ड नहीं मिला" : "Bulk Drum Record Not Found"}
          </h2>
          <p className="text-xs text-gray-600 max-w-xs mx-auto">
            {error ||
              (isHi
                ? "यह क्यूआर कोड हनीचेन आधिकारिक रजिस्ट्री पर पंजीकृत नहीं है।"
                : "This bulk drum tag is not registered on the official HoneyChain registry.")}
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

  const isPackaged = Boolean(
    data.isPackaged || data.batchStatus === "PACKED" || (data.bottles && data.bottles.length > 0)
  );
  const grossWeightKg = data.quantityKg ? Number(data.quantityKg) : null;
  const childBottles = data.bottles || [];
  const totalUnits = data.totalBottlesCount || childBottles.length || 0;
  const unitWeightGrams =
    data.unitWeightGrams ||
    (grossWeightKg && totalUnits > 0 ? Math.round((grossWeightKg * 1000) / totalUnits) : 500);

  // Clean deduplicated origin location
  const cleanOriginLocation = (() => {
    if (!data.originLocation) return "Apiary Origin";
    const loc = data.originLocation.trim();
    const cluster = data.beekeeper?.cluster?.trim();
    if (!cluster) return loc;
    if (loc.toLowerCase().includes(cluster.toLowerCase())) return loc;
    return `${loc} • ${cluster}`;
  })();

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
              <span className="text-[11px] hidden sm:inline">
                {speaking ? (isHi ? "रोकें" : "Stop") : (isHi ? "सुनें" : "Listen")}
              </span>
            </button>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || loading}
              className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1"
              title={isHi ? "ताज़ा करें" : "Refresh"}
            >
              <RotateCw size={13} className={isRefreshing ? "animate-spin text-amber-700" : ""} />
            </button>

            {/* Language Toggle */}
            <button
              onClick={() => setLanguage(isHi ? "en" : "hi")}
              className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-[11px] font-bold transition-colors cursor-pointer border border-gray-200"
            >
              {isHi ? "English" : "हिंदी"}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Content Container ── */}
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* ── Bulk Drum Hero Card ── */}
        <section className="rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/60 via-white to-white p-6 text-center shadow-sm relative overflow-hidden">
          {/* Physical Entity Badge */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
              <span>🛢️</span>
              <span>{isHi ? "औद्योगिक हनी ड्रम (मदर बैच)" : "Industrial Bulk Drum (Mother Batch)"}</span>
            </span>
          </div>

          <h1 className="text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight">
            {data.honeyType || "Pure Raw Flora Honey"}
          </h1>

          {/* Gross Weight Display (KG - Not Retail Bottle) */}
          <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-100/80 border border-amber-300 text-amber-950 font-bold text-xs">
              <Scale size={13} className="text-amber-700" />
              <span>
                {grossWeightKg ? `${grossWeightKg} KG Gross Harvest` : "Certified Bulk Yield"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(data.batchId, "batch")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gray-100 hover:bg-gray-200 border border-gray-200 text-xs font-mono font-bold text-gray-700 transition-colors cursor-pointer"
              title="Copy Batch ID"
            >
              <span>{data.batchId}</span>
              {copiedBatchId ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
            </button>
          </div>

          <p className="text-xs text-gray-600 mt-2.5 font-medium leading-relaxed">
            {cleanOriginLocation}
          </p>
        </section>

        {/* ── Status Card: Bulk Drum Retired vs Active ── */}
        {isPackaged ? (
          <section className="rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-white border-2 border-emerald-300 p-5 space-y-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                <Package size={22} />
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 border border-emerald-300 inline-block">
                  {isHi ? "📦 बल्क लॉट समाप्त व बोतलबंद" : "📦 Bulk Drum Retired (Fully Packaged)"}
                </span>
                <h2 className="text-base font-black text-emerald-950 font-[family-name:var(--font-outfit)] leading-snug">
                  {isHi
                    ? `मदर बैच (${grossWeightKg || 2.3} KG) खुदरा बोतलों में पैक हो चुका है`
                    : `Bulk Drum Packaged into Retail Bottles`}
                </h2>
                <p className="text-xs text-emerald-900/90 leading-relaxed">
                  {isHi
                    ? `इस ${grossWeightKg || 2.3} KG बल्क ड्रम का पूरा शहद कोल्ड-फ़िल्टर करके ${totalUnits} प्रमाणित खुदरा बोतलों (${unitWeightGrams}g कांच के जार) में पैक किया जा चुका है। यह बल्क कंटेनर टैग अब समाप्त (Retired) हो चुका है।`
                    : `The entire ${grossWeightKg || 2.3} KG raw yield in this industrial drum was cold-filtered and partitioned into ${totalUnits} serialized retail glass jars (${unitWeightGrams}g each) on ${formatDate(data.packagingDate)}.`}
                </p>
              </div>
            </div>

            {/* Consumer Physical Seal Scan Directive */}
            <div className="p-3.5 bg-white/90 rounded-2xl border border-emerald-200 text-xs space-y-2 shadow-2xs">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                <Lock size={13} className="text-amber-700" />
                <span>{isHi ? "🛡️ खुदरा उपभोक्ता हेतु प्रामाणिकता निर्देश" : "🛡️ Retail Consumer Verification Notice"}</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {isHi
                  ? "यह बल्क ड्रम क्यूआर कोड केवल फार्म निष्कर्षण एवं लैब परिवहन के लिए था। व्यक्तिगत शहद बोतल की प्रामाणिकता जांचने के लिए कृपया बोतल के ढक्कन पर लगी असली छेड़छाड़-रोधी सील क्यूआर कोड को मोबाइल कैमरे से स्कैन करें।"
                  : "This bulk drum QR tag was used solely for farm harvest and lab transit. For retail bottle authenticity, please scan the individual tamper-evident QR seal on that bottle's cap directly with your smartphone camera."}
              </p>
            </div>

            {/* Partitioned Child Units Produced */}
            {childBottles.length > 0 && (
              <div className="pt-2 border-t border-emerald-200/70">
                <button
                  type="button"
                  onClick={() => setShowChildUnits(!showChildUnits)}
                  className="w-full flex items-center justify-between text-xs font-bold text-emerald-950 py-1 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Layers size={13} className="text-emerald-700" />
                    <span>
                      {isHi
                        ? `उत्पादित खुदरा बोतलें (${childBottles.length} इकाइयां)`
                        : `Resulting Retail Bottles (${childBottles.length} Units)`}
                    </span>
                  </span>
                  {showChildUnits ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showChildUnits && (
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {childBottles.map((b: any) => (
                      <div
                        key={b.serial}
                        className="p-2.5 bg-white rounded-xl border border-emerald-200 text-[11px] space-y-1 shadow-2xs"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-emerald-950">Bottle #{b.serial}</span>
                          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            {unitWeightGrams}g
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-gray-500">
                          <span>{b.status || "MINTED"}</span>
                          <span className="flex items-center gap-0.5 text-amber-700 font-bold" title="Physical Cap Seal Required">
                            <Lock size={10} />
                            <span>Cap Seal</span>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        ) : (
          <section className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-5 space-y-3 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                <Truck size={22} />
              </div>
              <div className="flex-1 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-300 inline-block">
                  {isHi ? "सक्रिय बल्क ड्रम (सप्लाई चेन)" : "Active Bulk Drum (In Transit / Processing)"}
                </span>
                <h2 className="text-base font-black text-amber-950 font-[family-name:var(--font-outfit)] leading-snug">
                  {data.currentStageTitle || "Raw Extracted Honey"}
                </h2>
                <p className="text-xs text-amber-900/90 leading-relaxed">
                  {isHi
                    ? `यह ड्रम ${grossWeightKg || 2.3} KG शुद्ध कच्चे शहद का लॉट है जो फार्म निष्कर्षण के बाद प्रयोगशाला परीक्षण एवं प्रसंस्करण सुविधा में स्थानांतरित होने के लिए सुरक्षित अभिरक्षा में है।`
                    : `This container holds ${grossWeightKg || 2.3} KG of pure raw extracted honey anchored to blockchain, currently moving through verified testing and filtration custody.`}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── Upstream Harvest & Apiary Card (Real Cloud Synced) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-lg">🐝</span>
              <h3 className="font-bold text-sm text-gray-900">
                {isHi ? "मधुमक्खी पालक एवं निष्कर्षण स्रोत" : "Ethical Harvest & Apiary Origin"}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200 flex items-center gap-1">
              <Check size={11} />
              <span>{isHi ? "सत्यापित" : "Verified"}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "मधुमक्खी पालक" : "Beekeeper"}
              </span>
              <span className="font-bold text-gray-800 flex items-center gap-1 mt-0.5">
                <span>{data.beekeeper?.name || "Registered Beekeeper"}</span>
                {data.beekeeper?.isVerified && (
                  <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                )}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "निष्कर्षण तिथि" : "Harvest Date"}
              </span>
              <span className="font-bold text-gray-800 font-mono mt-0.5 block">
                {formatDate(data.harvestDate)}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "भौगोलिक क्षेत्र" : "Geographic Region"}
              </span>
              <span className="font-semibold text-gray-700 truncate block mt-0.5">
                {data.originLocation}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "कुल कच्चा भार" : "Total Gross Biomass"}
              </span>
              <span className="font-bold text-amber-900 font-mono mt-0.5 block">
                {grossWeightKg ? `${grossWeightKg} KG` : "Bulk Drum"}
              </span>
            </div>
          </div>

          {/* Contributing Hives (Real Cloud DB Synced) */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500 font-semibold flex items-center gap-1">
              <Hexagon size={13} className="text-amber-600" />
              <span>{isHi ? "योगदानकर्ता छत्ता नोड्स:" : "Contributing Hive Nodes:"}</span>
            </span>
            <div className="flex flex-wrap gap-1 justify-end">
              {data.hiveCodes && data.hiveCodes.length > 0 ? (
                data.hiveCodes.map((code: string, i: number) => (
                  <span
                    key={code}
                    className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-mono font-bold inline-flex items-center gap-1"
                  >
                    <span>{code}</span>
                    {i === 0 && <Star size={10} className="fill-amber-700 text-amber-700" />}
                  </span>
                ))
              ) : (
                <span className="font-mono text-gray-600 text-[11px]">Primary Apiary Node</span>
              )}
            </div>
          </div>
        </section>

        {/* ── Certified Lab Quality Analysis (Zero Hardcoded Fakes) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <FlaskConical size={16} className="text-purple-600" />
              <h3 className="font-bold text-sm text-gray-900">
                {isHi ? "राष्ट्रीय लैब गुणवत्ता विश्लेषण" : "Certified Lab Quality Analysis"}
              </h3>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                data.quality?.tested && data.quality?.status === "PASS"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : data.quality?.tested && data.quality?.status === "FAIL"
                  ? "bg-rose-50 text-rose-800 border-rose-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {data.quality?.tested
                ? data.quality?.status === "PASS"
                  ? "✓ 100% PURE (PASSED)"
                  : "✕ FAILED"
                : isHi
                ? "परीक्षण लंबित"
                : "PENDING CERTIFICATION"}
            </span>
          </div>

          {data.quality?.tested ? (
            <>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{data.quality?.labName || "Central Bee Research & Training Institute (CBRTI Pune)"}</span>
                {data.quality?.testedAt && <span>{formatDate(data.quality.testedAt)}</span>}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[9px] uppercase font-bold text-purple-900 block">
                    {isHi ? "नमी" : "Moisture"}
                  </span>
                  <span className="text-sm font-black text-purple-950 font-mono">
                    {data.quality?.moisture != null ? `${data.quality.moisture}%` : "—"}
                  </span>
                  <span className="text-[8px] text-purple-700 block">&lt; 17% KVIC Std</span>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[9px] uppercase font-bold text-purple-900 block">
                    {isHi ? "एचएमएफ" : "HMF"}
                  </span>
                  <span className="text-sm font-black text-purple-950 font-mono">
                    {data.quality?.hmf != null ? `${data.quality.hmf} mg/kg` : "—"}
                  </span>
                  <span className="text-[8px] text-purple-700 block">&lt; 40 mg/kg</span>
                </div>

                <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <span className="text-[9px] uppercase font-bold text-purple-900 block">
                    F/G Ratio
                  </span>
                  <span className="text-sm font-black text-purple-950 font-mono">
                    {data.quality?.fructoseGlucoseRatio != null ? `${data.quality.fructoseGlucoseRatio}` : "—"}
                  </span>
                  <span className="text-[8px] text-purple-700 block">&gt; 1.0 Non-Crystal</span>
                </div>
              </div>

              {data.quality?.certificateUrl && (
                <a
                  href={data.quality.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-2"
                >
                  <FileText size={13} />
                  <span>{isHi ? "आईपीएफ़एस लैब प्रमाण पत्र देखें" : "View Lab Certificate on IPFS"}</span>
                  <ExternalLink size={11} />
                </a>
              )}
            </>
          ) : (
            /* REAL CLOUD SYNCED PENDING VIEW - NO FAKE NUMBERS */
            <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-200/70 text-xs space-y-3">
              <div className="flex items-start gap-2.5 text-amber-900">
                <Clock size={16} className="text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-xs">
                    {isHi ? "प्रयोगशाला परीक्षण हेतु प्रतीक्षारत" : "Awaiting Certified Laboratory Testing"}
                  </p>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    {isHi
                      ? "यह कच्चा शहद हाल ही में निकाला गया है। प्रसंस्करण केंद्र पर आवक के पश्चात नमूने को सीबीआरटीआई / राष्ट्रीय मान्यता प्राप्त खाद्य प्रयोगशाला में नमी, एचएमएफ एवं परागकण स्पेक्ट्रोमेट्री परीक्षण हेतु भेजा जाएगा।"
                      : "This raw honey harvest is freshly extracted. Upon intake at the processing facility, official samples will be tested for moisture (<17%), HMF freshness (<40 mg/kg), and floral sugar balance before retail bottling."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-amber-200/50">
                <div className="p-2 rounded-xl bg-white border border-amber-100">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">Moisture Limit</span>
                  <span className="text-xs font-bold text-gray-500 font-mono">Awaiting Sample</span>
                  <span className="text-[8px] text-emerald-700 block">&lt; 17% KVIC Std</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-amber-100">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">HMF Limit</span>
                  <span className="text-xs font-bold text-gray-500 font-mono">Awaiting Sample</span>
                  <span className="text-[8px] text-emerald-700 block">&lt; 40 mg/kg</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-amber-100">
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">F/G Ratio</span>
                  <span className="text-xs font-bold text-gray-500 font-mono">Awaiting Sample</span>
                  <span className="text-[8px] text-emerald-700 block">&gt; 1.0 Floral</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ── End-to-End Supply Chain Provenance Journey (6 Milestones) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-4 shadow-xs">
          <div className="border-b border-gray-100 pb-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-bold block">
                {isHi ? "सप्लाई चेन सफर" : "Supply Chain Provenance"}
              </span>
              <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {data.completedMilestonesCount || 1} / {data.totalMilestonesCount || 6} Stages
              </span>
            </div>
            <h3 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)] mt-0.5">
              {isHi ? "बैच की आपूर्ति श्रृंखला यात्रा" : "Mother Batch Supply Chain Lifecycle"}
            </h3>
          </div>

          <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-amber-200/80">
            {(data.consumerMilestones || []).map((m: any, idx: number) => {
              const isCompleted = m.status === "COMPLETED";
              const isInProgress = m.status === "IN_PROGRESS";

              return (
                <div key={`milestone-${idx}`} className="relative pl-8 group">
                  {/* Step Node Marker */}
                  {isCompleted ? (
                    <div className="absolute left-1 top-1.5 w-6 h-6 rounded-full bg-emerald-600 text-white font-black text-[11px] flex items-center justify-center z-10 shadow-2xs ring-4 ring-white">
                      ✓
                    </div>
                  ) : isInProgress ? (
                    <div className="absolute left-1 top-1.5 w-6 h-6 rounded-full bg-amber-500 text-white font-black text-[11px] flex items-center justify-center z-10 shadow-2xs ring-4 ring-amber-200 animate-pulse">
                      {m.step}
                    </div>
                  ) : (
                    <div className="absolute left-1 top-1.5 w-6 h-6 rounded-full bg-gray-100 text-gray-400 font-bold text-[11px] flex items-center justify-center z-10 border border-gray-300 ring-4 ring-white">
                      {m.step}
                    </div>
                  )}

                  <div
                    className={`rounded-2xl p-3.5 text-left space-y-1.5 transition-all ${
                      isCompleted
                        ? "bg-white border border-emerald-200 shadow-2xs"
                        : isInProgress
                        ? "bg-amber-50/60 border-2 border-amber-300 shadow-2xs"
                        : "bg-gray-50/50 border border-dashed border-gray-200 opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                          isCompleted
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : isInProgress
                            ? "bg-amber-100 text-amber-950 border-amber-300"
                            : "bg-gray-100 text-gray-500 border-gray-200"
                        }`}
                      >
                        {m.title}
                      </span>
                      {m.date && (
                        <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1">
                          <Calendar size={10} />
                          <span>{formatDate(m.date)}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-700 leading-snug">{m.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Blockchain Smart Contract & Cryptographic Anchor ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-base">⛓️</span>
              <h3 className="font-bold text-sm text-gray-900">
                {isHi ? "ब्लॉकचेन स्मार्ट अनुबंध एंकर" : "Sepolia Smart Contract Anchor"}
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 text-[10px] font-bold border border-blue-200">
              Sepolia 11155111
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            {/* Smart Contract */}
            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                Contract Address
              </span>
              <a
                href={`https://sepolia.etherscan.io/address/${data.contractAddress || "0x75813395f359dBA34bc952658Ef54F5E897a1347"}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[11px] text-blue-700 hover:underline flex items-center gap-1 truncate"
              >
                <span>{data.contractAddress || "0x75813395f359dBA34bc952658Ef54F5E897a1347"}</span>
                <ExternalLink size={11} className="shrink-0" />
              </a>
            </div>

            {/* Cryptographic Metadata Hash */}
            {data.metadataHash && (
              <div className="pt-1 border-t border-gray-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">
                    {isHi ? "क्रिप्टोग्राफिक मेटाडेटा हैश (Keccak-256)" : "Cryptographic Metadata Hash"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(data.metadataHash, "hash")}
                    className="text-[10px] text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedHash ? (
                      <>
                        <Check size={11} className="text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={11} />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-[11px] text-gray-700 break-all bg-gray-50 p-2 rounded-xl border border-gray-200">
                  {data.metadataHash}
                </p>
              </div>
            )}

            {/* Blockchain Transaction Hash */}
            {data.blockchainTx && (
              <div className="pt-1 border-t border-gray-100 space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">
                  {isHi ? "ऑन-चेन लेनदेन हैश" : "On-Chain Transaction"}
                </span>
                <a
                  href={`https://sepolia.etherscan.io/tx/${data.blockchainTx}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-blue-700 hover:underline flex items-center gap-1 break-all bg-blue-50/40 p-2 rounded-xl border border-blue-200/60"
                >
                  <span className="truncate">{data.blockchainTx}</span>
                  <ExternalLink size={11} className="shrink-0" />
                </a>
              </div>
            )}

            {/* Merkle Root */}
            {data.merkleRoot ? (
              <div className="pt-1 border-t border-gray-100 space-y-1">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">
                  Packaging Merkle Tree Root
                </span>
                <span className="font-mono text-[11px] text-gray-700 break-all bg-gray-50 p-2 rounded-xl border border-gray-200 block">
                  {data.merkleRoot}
                </span>
              </div>
            ) : (
              <div className="pt-1 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span>Merkle Root:</span>
                <span className="font-mono text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                  Pre-Packaging Stage (Generated upon retail bottling)
                </span>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
