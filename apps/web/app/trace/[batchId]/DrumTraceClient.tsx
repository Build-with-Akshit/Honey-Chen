"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import AppIcon from "@/components/icons/AppIcon";
import { speakSpeechText } from "@/lib/speech";
import { useLanguage } from "@/context/LanguageContext";
import BeeLoader from "@/components/ui/BeeLoader";
import {
  ExternalLink,
  ChevronDown,
  ChevronUp,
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
  Truck,
  Copy,
  Building2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface DrumTraceClientProps {
  token: string;
}

export default function DrumTraceClient({ token }: DrumTraceClientProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showChildUnits, setShowChildUnits] = useState(false);
  const [showBlockchainDetails, setShowBlockchainDetails] = useState(false);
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

  // 0ms instant display from session cache
  useEffect(() => {
    if (typeof window !== "undefined" && token) {
      const cacheKey = `honeychain_drum_trace_${token}`;
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && (parsed.batchId || parsed.drumMilestones)) {
            setData(parsed);
            setLoading(false);
          }
        } catch {}
      }
    }
  }, [token]);

  const fetchDrumProvenance = useCallback(
    async (isBackground = false, forceRefresh = false) => {
      if (!token) return;
      try {
        if (!isBackground) setLoading(true);
        setError(null);

        const url = `/api/trace/${encodeURIComponent(token)}${forceRefresh ? "?refresh=true" : ""}`;
        const res = await fetch(url);

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setError(
            errData.error ||
            (isHi
              ? "औद्योगिक ड्रम टैग का रिकॉर्ड नहीं मिला।"
              : "Industrial bulk drum record not found on registry.")
          );
          setLoading(false);
          return;
        }

        const json = await res.json();
        setData(json);

        if (typeof window !== "undefined" && token) {
          const cacheKey = `honeychain_drum_trace_${token}`;
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(json));
          } catch {}
        }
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
    [token, isHi]
  );

  useEffect(() => {
    fetchDrumProvenance(Boolean(data));
  }, [fetchDrumProvenance]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDrumProvenance(false, true);
    setIsRefreshing(false);
  };

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return d.toLocaleDateString(isHi ? "hi-IN" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return String(dateStr);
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

  const isPackaged = Boolean(
    data?.isPackaged || data?.batchStatus === "PACKED" || (data?.bottles && data.bottles.length > 0)
  );
  const grossWeightKg = data?.quantityKg ? Number(data.quantityKg) : null;
  const isQualityTested = Boolean(data?.quality?.tested);
  const isQualityPassed = Boolean(isQualityTested && data?.quality?.status === "PASS");
  const isQualityFailed = Boolean(isQualityTested && data?.quality?.status === "FAIL");

  // Accurate Transfer & Lab Test States
  const isTransferAccepted = Boolean(
    data?.isTransferAccepted ||
    data?.transferStatus === "ACCEPTED" ||
    ["PROCESSING", "QUALITY_TESTED", "PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(
      data?.batchStatus?.toUpperCase() || ""
    )
  );

  const isTransferInitiated = Boolean(
    !isTransferAccepted &&
    (data?.isTransferInitiated ||
      data?.transferStatus === "INITIATED" ||
      data?.transferStatus === "PENDING" ||
      data?.batchStatus === "PENDING_TRANSFER")
  );

  const isTestRequested = Boolean(
    !isQualityTested &&
    (data?.quality?.requested ||
      data?.quality?.status === "PENDING" ||
      data?.batchStatus === "TEST_REQUESTED" ||
      data?.batchStatus === "TESTING")
  );

  // Audio Voice Narration (MUST be called before any early returns to satisfy React Rules of Hooks)
  const handleSpeak = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!data) return;

    const honeyName = data.honeyType || "Wild Himalayan Multiflora";
    const weight = grossWeightKg ? `${grossWeightKg} kg` : "Bulk";
    const drumId = data.batchId;

    let script = "";
    if (isPackaged) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: बोतलबंद पूर्ण। सभी बोतलें पैक हो चुकी हैं। ड्रम कार्य समाप्त।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Fully packaged into retail bottles. Drum lifecycle completed.`;
    } else if (isQualityFailed) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: गुणवत्ता अस्वीकृत। यह लॉट मानकों पर खरा नहीं उतरा। इसे पैक न करें।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Quality rejected. Batch failed laboratory purity limits. Do not pack.`;
    } else if (isQualityPassed) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: गुणवत्ता स्वीकृत। अगला कदम: प्रसंस्करण एवं बॉटलिंग में भेजें।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Quality approved. Next step: Move to processing and retail bottling run.`;
    } else if (isTestRequested) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: गुणवत्ता परीक्षण प्रगति पर। अगला कदम: प्रयोगशाला रिपोर्ट की प्रतीक्षा करें।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Quality testing in progress. Next step: Wait for laboratory report.`;
    } else if (isTransferAccepted) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: प्रसंस्करण केंद्र पर प्राप्त। अगला कदम: परीक्षण हेतु नमूना प्रयोगशाला भेजें।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Received at processing facility. Next step: Extract sample and dispatch for laboratory testing.`;
    } else if (isTransferInitiated) {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: हस्तांतरण शुरू किया गया। प्रसंस्करण केंद्र द्वारा स्वीकृति प्रतीक्षित है।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Custody transfer initiated. Awaiting acceptance by processing center.`;
    } else {
      script = isHi
        ? `हनीचेन ड्रम ${drumId}। ${weight} ${honeyName}। स्थिति: फार्म पर सील। अगला कदम: प्रसंस्करण केंद्र को कस्टडी हस्तांतरण शुरू करें।`
        : `HoneyChain drum ${drumId}. ${weight} ${honeyName}. Status: Harvested and sealed at apiary. Next step: Beekeeper to initiate custody transfer to processing center.`;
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
  }, [
    speaking,
    isHi,
    data,
    grossWeightKg,
    isPackaged,
    isQualityFailed,
    isQualityPassed,
    isTestRequested,
    isTransferAccepted,
    isTransferInitiated,
    stopSpeech,
  ]);

  if (loading && !data) {
    return (
      <BeeLoader
        message={
          isHi
            ? "औद्योगिक ड्रम का डेटा लोड हो रहा है..."
            : "Loading Industrial Bulk Drum Record..."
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

  const childBottles = data.bottles || [];
  const totalUnits = data.totalBottlesCount || childBottles.length || 0;
  const unitWeightGrams =
    data.unitWeightGrams ||
    (grossWeightKg && totalUnits > 0 ? Math.round((grossWeightKg * 1000) / totalUnits) : 500);

  // Clean deduplicated origin location
  const cleanOriginLocation = (() => {
    if (!data.originLocation) return "Ramnagar, Nainital";
    const loc = data.originLocation.trim();
    const cluster = data.beekeeper?.cluster?.trim();
    if (!cluster) return loc;
    if (loc.toLowerCase().includes(cluster.toLowerCase())) return loc;
    return `${loc} • ${cluster}`;
  })();

  // Determine Factory Worker Operational Status and Next Step Action
  let statusTheme = {
    badgeText: isHi ? "🌾 फार्म पर सील (हस्तांतरण शेष)" : "🌾 SEALED AT APIARY",
    statusTitle: isHi ? "कच्चा ड्रम फार्म पर सुरक्षित" : "Raw Honey Drum Sealed at Apiary",
    statusDesc: isHi
      ? "कच्चा शहद मधुमक्खी फार्म पर शुद्धता से निकाला गया एवं आधिकारिक ड्रम में सील है। कस्टडी हस्तांतरण प्रतीक्षित।"
      : "Raw honey was ethically extracted and sealed in this bulk drum at the apiary. Awaiting custody transfer dispatch.",
    nextStepAction: isHi
      ? "प्रसंस्करण केंद्र को कस्टडी हस्तांतरण शुरू करें • सील सुरक्षित रखें"
      : "Initiate custody transfer to authorized KVIC processing center • Maintain sealed tamper tag",
    cardBg: "bg-amber-50/70",
    borderColor: "border-amber-300",
    pillBg: "bg-amber-100 text-amber-950 border-amber-300",
    titleColor: "text-amber-950",
    descColor: "text-amber-900/90",
    iconBg: "bg-amber-600 text-white",
    icon: <Lock size={20} />,
  };

  if (isPackaged) {
    statusTheme = {
      badgeText: isHi ? "📦 बोतलबंद पूर्ण (ड्रम चक्र समाप्त)" : "📦 PACKAGING COMPLETED",
      statusTitle: isHi ? "ड्रम से खुदरा बोतलें तैयार" : "Packaged into Retail Bottles",
      statusDesc: isHi
        ? `इस ड्रम का सारा शहद ${totalUnits} खुदरा बोतलों में पैक हो चुका है। ड्रम टैग पूर्ण हुआ।`
        : `All raw honey from this drum was partitioned into ${totalUnits} retail jars. Drum tag fulfilled.`,
      nextStepAction: isHi
        ? "ड्रम का कार्य पूरा हुआ • खाली कंटेनर को धुलाई व स्वच्छता हेतु भेजें"
        : "Drum fulfilled • Route empty container to cleaning & sanitation",
      cardBg: "bg-emerald-50/70",
      borderColor: "border-emerald-300",
      pillBg: "bg-emerald-100 text-emerald-950 border-emerald-300",
      titleColor: "text-emerald-950",
      descColor: "text-emerald-900/90",
      iconBg: "bg-emerald-600 text-white",
      icon: <CheckCircle2 size={20} />,
    };
  } else if (isQualityFailed) {
    statusTheme = {
      badgeText: isHi ? "🔴 गुणवत्ता अस्वीकृत (फेल)" : "🔴 QUALITY REJECTED",
      statusTitle: isHi ? "प्रयोगशाला मानक पूरे नहीं हुए" : "Lab Quality Standards Failed",
      statusDesc: isHi
        ? "यह लॉट खाद्य सुरक्षा मानकों पर खरा नहीं उतरा।"
        : "Batch did not meet required purity/moisture acceptance criteria.",
      nextStepAction: isHi
        ? "पैक न करें • ड्रम को तुरंत क्वारंटाइन एवं जांच में रखें"
        : "DO NOT PACK • Immediately quarantine drum for inspection",
      cardBg: "bg-rose-50/70",
      borderColor: "border-rose-300",
      pillBg: "bg-rose-100 text-rose-950 border-rose-300",
      titleColor: "text-rose-950",
      descColor: "text-rose-900/90",
      iconBg: "bg-rose-600 text-white",
      icon: <XCircle size={20} />,
    };
  } else if (isQualityPassed) {
    statusTheme = {
      badgeText: isHi ? "🟢 गुणवत्ता स्वीकृत (पास)" : "🟢 QUALITY APPROVED",
      statusTitle: isHi ? "लैब परीक्षण पास • उपयोग हेतु सुरक्षित" : "Lab Quality Certified & Approved",
      statusDesc: isHi
        ? "राष्ट्रीय प्रयोगशाला में नमी व शुद्धता मानक 100% खरे पाए गए।"
        : "Spectrometry verified 100% pure raw honey within national limits.",
      nextStepAction: isHi
        ? "प्रसंस्करण एवं कोल्ड-फिल्ट्रेशन हेतु आगे बढ़ाएं"
        : "Proceed with settling, filtration, and retail bottling run",
      cardBg: "bg-emerald-50/70",
      borderColor: "border-emerald-300",
      pillBg: "bg-emerald-100 text-emerald-950 border-emerald-300",
      titleColor: "text-emerald-950",
      descColor: "text-emerald-900/90",
      iconBg: "bg-emerald-600 text-white",
      icon: <Check size={20} />,
    };
  } else if (isTestRequested) {
    statusTheme = {
      badgeText: isHi ? "🟡 गुणवत्ता परीक्षण लंबित" : "🟡 QUALITY TESTING",
      statusTitle: isHi ? "प्रयोगशाला प्रमाणीकरण प्रतीक्षित" : "Laboratory Certification Pending",
      statusDesc: isHi
        ? "नमूना सीबीआरटीआई / खाद्य प्रयोगशाला में परीक्षण के अधीन है।"
        : "Sample is currently undergoing certified spectrometry testing.",
      nextStepAction: isHi
        ? "लैब रिपोर्ट का इंतजार करें • स्वीकृति मिलने तक पैक न करें"
        : "Wait for laboratory approval • Do not process or pack until approved",
      cardBg: "bg-amber-50/70",
      borderColor: "border-amber-300",
      pillBg: "bg-amber-100 text-amber-950 border-amber-300",
      titleColor: "text-amber-950",
      descColor: "text-amber-900/90",
      iconBg: "bg-amber-500 text-white",
      icon: <Clock size={20} />,
    };
  } else if (isTransferAccepted) {
    statusTheme = {
      badgeText: isHi ? "🏭 केंद्र पर प्राप्त" : "🏭 RECEIVED AT FACILITY",
      statusTitle: isHi ? "प्रसंस्करण केंद्र पर कस्टडी स्वीकृत" : "Custody Accepted at Processing Facility",
      statusDesc: isHi
        ? "ड्रम अधिकृत प्रसंस्करण केंद्र पर प्राप्त। प्रयोगशाला परीक्षण हेतु नमूना संग्रह अपेक्षित।"
        : "Bulk drum received and verified at facility. Sample collection and lab dispatch required before processing.",
      nextStepAction: isHi
        ? "गुणवत्ता परीक्षण हेतु मान्यता प्राप्त लैब को नमूना भेजें"
        : "Extract honey sample and dispatch to certified lab for testing",
      cardBg: "bg-sky-50/80",
      borderColor: "border-sky-300",
      pillBg: "bg-sky-100 text-sky-950 border-sky-300",
      titleColor: "text-sky-950",
      descColor: "text-sky-900/90",
      iconBg: "bg-sky-600 text-white",
      icon: <Building2 size={20} />,
    };
  } else if (isTransferInitiated) {
    statusTheme = {
      badgeText: isHi ? "🚚 पारगमन में (स्वीकृति प्रतीक्षित)" : "🚚 TRANSFER INITIATED",
      statusTitle: isHi ? "कस्टडी हस्तांतरण प्रगति पर" : "Custody Transfer Pending",
      statusDesc: isHi
        ? "पालक द्वारा कस्टडी हस्तांतरण शुरू किया गया। ड्रम अधिकृत प्रसंस्करण केंद्र के मार्ग में है।"
        : "Custody transfer initiated by beekeeper. Drum is en route to authorized processing center.",
      nextStepAction: isHi
        ? "प्रसंस्करण केंद्र द्वारा ड्रम सील सत्यापन एवं कस्टडी स्वीकृति आवश्यक"
        : "Processing facility must inspect drum tamper seal and accept custody",
      cardBg: "bg-amber-50/70",
      borderColor: "border-amber-300",
      pillBg: "bg-amber-100 text-amber-950 border-amber-300",
      titleColor: "text-amber-950",
      descColor: "text-amber-900/90",
      iconBg: "bg-amber-500 text-white",
      icon: <Truck size={20} />,
    };
  }

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-gray-900 font-sans pb-20 antialiased selection:bg-amber-100">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-amber-200/80 px-4 py-2.5 shadow-2xs">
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
              className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${speaking ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-amber-100 text-amber-900 hover:bg-amber-200"
                }`}
              title={isHi ? "ऑडियो सुनें" : "Listen to Status"}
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
      <main className="max-w-md mx-auto px-4 pt-3.5 space-y-3.5">
        {/* ── 1. DRUM SUMMARY (Simple, Direct, Operational) ── */}
        <section className="rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-amber-50/80 via-white to-white p-5 text-center shadow-xs space-y-2">
          <span className="inline-block text-[11px] font-black uppercase tracking-wider text-amber-900 bg-amber-100/90 px-3 py-0.5 rounded-full border border-amber-300">
            🛢️ {isHi ? "औद्योगिक ड्रम" : "Industrial Bulk Drum"}
          </span>

          <div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight">
              {data.honeyType || "Wild Himalayan Multiflora"}
            </h1>
            <p className="text-xs text-gray-500 font-medium mt-0.5">{cleanOriginLocation}</p>
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap pt-1">
            {/* Drum Batch ID */}
            <button
              type="button"
              onClick={() => handleCopy(data.batchId, "batch")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 border border-gray-200 text-xs font-mono font-bold text-gray-800 transition-colors cursor-pointer"
              title="Copy Drum ID"
            >
              <span>{data.batchId}</span>
              {copiedBatchId ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
            </button>

            {/* Honey Weight */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/90 border border-amber-300 text-amber-950 font-bold text-xs">
              <Scale size={13} className="text-amber-700" />
              <span>{grossWeightKg ? `${grossWeightKg} kg honey` : "Bulk Lot"}</span>
            </div>
          </div>
        </section>

        {/* ── 2. CURRENT STATUS & NEXT STEP (The Most Important Section for Workers) ── */}
        <section className={`rounded-3xl border-2 p-5 shadow-xs space-y-3.5 ${statusTheme.cardBg} ${statusTheme.borderColor}`}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border inline-block ${statusTheme.pillBg}`}>
                {statusTheme.badgeText}
              </span>
              <h2 className={`text-base font-black font-[family-name:var(--font-outfit)] leading-snug ${statusTheme.titleColor}`}>
                {statusTheme.statusTitle}
              </h2>
              <p className={`text-xs leading-relaxed ${statusTheme.descColor}`}>
                {statusTheme.statusDesc}
              </p>
            </div>
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs ${statusTheme.iconBg}`}>
              {statusTheme.icon}
            </div>
          </div>

          {/* Actionable Next Step Box */}
          <div className="p-3.5 bg-white/95 rounded-2xl border border-gray-200/80 shadow-2xs space-y-1">
            <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-gray-500">
              <ArrowRight size={12} className="text-amber-600" />
              <span>{isHi ? "अगला कदम (NEXT STEP)" : "NEXT STEP"}</span>
            </div>
            <p className="text-xs font-bold text-gray-900 leading-snug">
              {statusTheme.nextStepAction}
            </p>
          </div>
        </section>

        {/* ── 3. HARVEST DETAILS (Compact, 4 Simple Fields, No Duplicated Weight) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h2 className="font-bold text-sm text-gray-900 font-[family-name:var(--font-outfit)]">
              {isHi ? "निष्कर्षण विवरण" : "Harvest Details"}
            </h2>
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
                <span>{data.beekeeper?.name || "Ritesh Kumar"}</span>
                {data.beekeeper?.isVerified && (
                  <CheckCircle2 size={12} className="text-emerald-600 shrink-0" />
                )}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "निष्कर्षण तिथि" : "Harvested"}
              </span>
              <span className="font-bold text-gray-800 font-mono mt-0.5 block">
                {formatDate(data.harvestDate)}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "स्थान" : "Location"}
              </span>
              <span className="font-semibold text-gray-700 truncate block mt-0.5">
                {cleanOriginLocation}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-gray-400 font-bold uppercase block">
                {isHi ? "छत्ता नोड" : "Hive"}
              </span>
              <span className="font-mono font-bold text-amber-900 mt-0.5 block">
                {data.hiveCodes?.[0] || "HC-HIVE-01"}
              </span>
            </div>
          </div>
        </section>

        {/* ── 4. DRUM JOURNEY (Compact Vertical Timeline, No Bloat) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3.5 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <h2 className="font-bold text-sm text-gray-900 font-[family-name:var(--font-outfit)]">
              {isHi ? "ड्रम सफ़र" : "Drum Journey"}
            </h2>
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider">
              Timeline
            </span>
          </div>

          <div className="space-y-3 text-xs relative pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
            {/* Step 1: Harvested */}
            <div className="relative">
              <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                ✓
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-bold text-gray-900">{isHi ? "निष्कर्षण व सील" : "Harvested & Tagged"}</span>
                <span className="text-[10px] font-mono text-gray-400">{formatDate(data.harvestDate)}</span>
              </div>
              <p className="text-[11px] text-gray-500">{cleanOriginLocation}</p>
            </div>

            {/* Step 2: Custody Transfer & Facility Intake */}
            <div className="relative">
              {isTransferAccepted ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ✓
                </div>
              ) : isTransferInitiated ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-amber-500 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ●
                </div>
              ) : (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gray-200 text-gray-400 font-bold text-[9px] flex items-center justify-center ring-4 ring-white">
                  ○
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${isTransferAccepted ? "text-gray-900" : isTransferInitiated ? "text-gray-900" : "text-gray-500"}`}>
                  {isTransferAccepted
                    ? (isHi ? "केंद्र पर प्राप्त (स्वीकृत)" : "Received at Facility")
                    : isTransferInitiated
                      ? (isHi ? "हस्तांतरण प्रगति पर" : "Transfer Initiated")
                      : (isHi ? "प्रसंस्करण केंद्र पर आवक" : "Processing Facility Intake")}
                </span>
                <span className={`text-[10px] ${isTransferAccepted ? "font-mono text-gray-400" : isTransferInitiated ? "font-bold text-amber-700" : "text-gray-400"}`}>
                  {isTransferAccepted
                    ? formatDate(data.transferAcceptedAt || data.custodyTransfer?.acceptedDate) || (isHi ? "स्वीकृत" : "Accepted")
                    : isTransferInitiated
                      ? (isHi ? "स्वीकृति प्रतीक्षित" : "Pending Acceptance")
                      : (isHi ? "शुरू नहीं हुआ" : "Not Started")}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                {isTransferAccepted
                  ? (data.facilityName || (isHi ? "अधिकृत प्रसंस्करण केंद्र" : "Authorized Processing Centre"))
                  : isTransferInitiated
                    ? (isHi ? "ड्रम पारगमन में है • केंद्र स्वीकृति प्रतीक्षित" : "En route • Awaiting facility intake")
                    : (isHi ? "फार्म पर सील • प्रेषण की प्रतीक्षा" : "Awaiting custody transfer dispatch from apiary")}
              </p>
            </div>

            {/* Step 3: Quality Testing */}
            <div className="relative">
              {isQualityPassed ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ✓
                </div>
              ) : isQualityFailed ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-rose-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ✕
                </div>
              ) : isTestRequested ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-amber-500 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ●
                </div>
              ) : (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gray-200 text-gray-400 font-bold text-[9px] flex items-center justify-center ring-4 ring-white">
                  ○
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${isQualityTested ? "text-gray-900" : isTestRequested ? "text-gray-900" : "text-gray-500"}`}>
                  {isHi ? "गुणवत्ता परीक्षण" : "Quality Testing"}
                </span>
                <span className={`text-[10px] font-bold ${isQualityPassed ? "text-emerald-700" : isQualityFailed ? "text-rose-700" : isTestRequested ? "text-amber-700" : "text-gray-400 font-normal"}`}>
                  {isQualityPassed
                    ? (isHi ? "पास" : "Passed")
                    : isQualityFailed
                      ? (isHi ? "फेल" : "Failed")
                      : isTestRequested
                        ? (isHi ? "लंबित" : "Pending")
                        : (isHi ? "भेजा नहीं गया" : "Not Sent")}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                {isQualityPassed
                  ? (data.quality?.labName || "CBRTI Laboratory")
                  : isQualityFailed
                    ? (isHi ? "मानक पूरे नहीं हुए" : "Standards Failed")
                    : isTestRequested
                      ? (isHi ? "नमूना परीक्षण के अधीन • रिपोर्ट प्रतीक्षित" : "Sample undergoing spectrometry testing")
                      : (isHi ? "केंद्र पर आवक के पश्चात नमूना भेजा जाएगा" : "Sample will be dispatched after facility intake")}
              </p>
            </div>

            {/* Step 4: Processing & Filtration */}
            <div className="relative">
              {isPackaged ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ✓
                </div>
              ) : isQualityPassed ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-amber-500 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ●
                </div>
              ) : (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gray-200 text-gray-400 font-bold text-[9px] flex items-center justify-center ring-4 ring-white">
                  ○
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${isPackaged ? "text-gray-900" : isQualityPassed ? "text-gray-900" : "text-gray-500"}`}>
                  {isHi ? "प्रसंस्करण व फिल्ट्रेशन" : "Processing"}
                </span>
                <span className="text-[10px] text-gray-400">
                  {isPackaged
                    ? (isHi ? "पूर्ण" : "Completed")
                    : isQualityPassed
                      ? (isHi ? "कतारबद्ध" : "Queued")
                      : (isHi ? "अनुमोदन प्रतीक्षित" : "Waiting approval")}
                </span>
              </div>
            </div>

            {/* Step 5: Packaging */}
            <div className="relative">
              {isPackaged ? (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white font-black text-[9px] flex items-center justify-center ring-4 ring-white">
                  ✓
                </div>
              ) : (
                <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gray-200 text-gray-400 font-bold text-[9px] flex items-center justify-center ring-4 ring-white">
                  ○
                </div>
              )}
              <div className="flex items-baseline justify-between gap-2">
                <span className={`font-bold ${isPackaged ? "text-gray-900" : "text-gray-500"}`}>
                  {isHi ? "खुदरा पैकेजिंग" : "Packaging"}
                </span>
                <span className="text-[10px] text-gray-400">
                  {isPackaged ? (isHi ? "बोतलबंद पूर्ण" : "Packaged") : (isHi ? "शुरू नहीं हुआ" : "Not started")}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── 5. QUALITY CHECK (Accurate Status & Parameter Cards) ── */}
        <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <div className="flex items-center gap-1.5">
              <FlaskConical size={15} className="text-purple-600" />
              <h2 className="font-bold text-sm text-gray-900 font-[family-name:var(--font-outfit)]">
                {isHi ? "गुणवत्ता जांच" : "Quality Check"}
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isQualityPassed
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : isQualityFailed
                    ? "bg-rose-50 text-rose-800 border-rose-200"
                    : isTestRequested
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-gray-100 text-gray-600 border-gray-200"
                }`}
            >
              {isQualityPassed
                ? (isHi ? "✓ स्वीकृत (पास)" : "✓ Approved")
                : isQualityFailed
                  ? (isHi ? "✕ अस्वीकृत (फेल)" : "✕ Failed")
                  : isTestRequested
                    ? (isHi ? "लंबित" : "Pending")
                    : (isHi ? "भेजा नहीं गया" : "Not Dispatched")}
            </span>
          </div>

          {/* Parameters Row */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold text-gray-500 block uppercase">
                {isHi ? "नमी" : "Moisture"}
              </span>
              <span className="text-sm font-black text-gray-900 font-mono mt-0.5 block">
                {isQualityTested && data.quality?.moisture != null ? `${data.quality.moisture}%` : "—"}
              </span>
              <span className="text-[9px] text-gray-400 block">&lt; 20% limit</span>
            </div>

            <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold text-gray-500 block uppercase">
                {isHi ? "एचएमएफ" : "HMF"}
              </span>
              <span className="text-sm font-black text-gray-900 font-mono mt-0.5 block">
                {isQualityTested && data.quality?.hmf != null ? `${data.quality.hmf} mg` : "—"}
              </span>
              <span className="text-[9px] text-gray-400 block">&lt; 80 mg limit</span>
            </div>

            <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
              <span className="text-[10px] font-bold text-gray-500 block uppercase">
                {isHi ? "शुगर प्रोफाइल" : "Sugar Ratio"}
              </span>
              <span className="text-sm font-black text-gray-900 font-mono mt-0.5 block">
                {isQualityTested && data.quality?.fructoseGlucoseRatio != null ? data.quality.fructoseGlucoseRatio : "—"}
              </span>
              <span className="text-[9px] text-gray-400 block">&gt; 1.0 floral</span>
            </div>
          </div>

          {/* Certificate Link if Available */}
          {data.quality?.certificateUrl && (
            <a
              href={data.quality.certificateUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer mt-1"
            >
              <FileText size={13} />
              <span>{isHi ? "लैब प्रमाणपत्र देखें" : "View Lab Certificate"}</span>
              <ExternalLink size={11} />
            </a>
          )}
        </section>

        {/* ── 6. PACKAGING SECTION (Conditional: Only Meaningful Details) ── */}
        {isPackaged ? (
          <section className="bg-white rounded-3xl border border-gray-200 p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <div className="flex items-center gap-1.5">
                <Package size={15} className="text-emerald-700" />
                <h2 className="font-bold text-sm text-gray-900 font-[family-name:var(--font-outfit)]">
                  {isHi ? "पैकेजिंग परिणाम" : "Packaging Output"}
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                {totalUnits} {isHi ? "बोतलें" : "Units"}
              </span>
            </div>

            <p className="text-xs text-gray-700 leading-snug">
              {isHi
                ? `इस ड्रम का शहद ${totalUnits} प्रमाणित खुदरा बोतलों (${unitWeightGrams}g कांच के जार) में पैक किया गया।`
                : `This drum was partitioned into ${totalUnits} certified retail bottles (${unitWeightGrams}g jars).`}
            </p>

            {/* View child units toggle */}
            {childBottles.length > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowChildUnits(!showChildUnits)}
                  className="w-full flex items-center justify-between text-xs font-bold text-gray-800 py-2 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-1.5">
                    <Layers size={13} className="text-emerald-700" />
                    <span>
                      {isHi
                        ? `उत्पादित बोतलें देखें (${childBottles.length})`
                        : `View Packaged Bottles (${childBottles.length})`}
                    </span>
                  </span>
                  {showChildUnits ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>

                {showChildUnits && (
                  <div className="mt-2.5 grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                    {childBottles.map((b: any) => (
                      <div
                        key={b.serial}
                        className="p-2.5 bg-white rounded-xl border border-gray-200 text-[11px] space-y-1 shadow-2xs"
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-gray-900">Jar #{b.serial}</span>
                          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            {unitWeightGrams}g
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-gray-500">
                          <span>{b.status || "MINTED"}</span>
                          <span className="text-amber-700 font-semibold flex items-center gap-0.5">
                            <Lock size={9} />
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
          <section className="bg-gray-50/70 rounded-2xl border border-dashed border-gray-200 p-3.5 text-center text-xs text-gray-500">
            <span className="font-bold text-gray-700 block">
              {isHi ? "पैकेजिंग: शुरू नहीं हुआ" : "Packaging: Not started"}
            </span>
            <span className="text-[11px]">
              {isHi ? "गुणवत्ता परीक्षण अनुमोदन के बाद शुरू होगा" : "Awaiting quality certification approval"}
            </span>
          </section>
        )}

        {/* ── 7. BLOCKCHAIN PROOF (Tiny, Discrete, Non-Intrusive) ── */}
        <section className="pt-2 text-center">
          <button
            type="button"
            onClick={() => setShowBlockchainDetails(!showBlockchainDetails)}
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors font-medium cursor-pointer"
          >
            <ShieldCheck size={14} className="text-blue-600" />
            <span>{isHi ? "✓ ब्लॉकचेन पर सुरक्षित रिकॉर्ड" : "✓ Trace record secured on blockchain"}</span>
            <span className="text-blue-700 font-semibold underline ml-0.5">
              {showBlockchainDetails ? (isHi ? "छुपाएं" : "Hide") : (isHi ? "विवरण देखें →" : "View verification →")}
            </span>
          </button>

          {showBlockchainDetails && (
            <div className="mt-3 p-4 bg-white rounded-2xl border border-gray-200 text-left text-xs space-y-2 shadow-xs animate-in fade-in duration-150">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 font-medium">Network</span>
                <span className="font-semibold text-gray-900">Ethereum Sepolia (11155111)</span>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-1.5">
                <span className="text-gray-500 font-medium">Smart Contract</span>
                <a
                  href={`https://sepolia.etherscan.io/address/${data.contractAddress || "0x75813395f359dBA34bc952658Ef54F5E897a1347"}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-blue-700 hover:underline flex items-center gap-1"
                >
                  <span>
                    {(data.contractAddress || "0x75813395f359dBA34bc952658Ef54F5E897a1347").slice(0, 6)}...
                    {(data.contractAddress || "0x75813395f359dBA34bc952658Ef54F5E897a1347").slice(-4)}
                  </span>
                  <ExternalLink size={10} />
                </a>
              </div>

              {data.blockchainTx && (
                <div className="flex items-center justify-between border-t border-gray-100 pt-1.5">
                  <span className="text-gray-500 font-medium">Transaction</span>
                  <a
                    href={`https://sepolia.etherscan.io/tx/${data.blockchainTx}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-[11px] text-blue-700 hover:underline flex items-center gap-1 font-bold"
                  >
                    <span>
                      {data.blockchainTx.slice(0, 6)}...{data.blockchainTx.slice(-4)}
                    </span>
                    <ExternalLink size={10} />
                  </a>
                </div>
              )}

              {data.metadataHash && (
                <div className="border-t border-gray-100 pt-1.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium text-[11px]">Keccak-256 Record Hash</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(data.metadataHash, "hash")}
                      className="text-[10px] text-amber-800 hover:text-amber-950 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedHash ? (
                        <>
                          <Check size={10} className="text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={10} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-mono text-[10px] text-gray-600 break-all bg-gray-50 p-2 rounded-xl border border-gray-200">
                    {data.metadataHash}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
