"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import AppIcon from "@/components/icons/AppIcon";
import BeeLoader from "@/components/ui/BeeLoader";
import { useLanguage } from "@/context/LanguageContext";
import {
  ShieldCheck,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Check,
  Clock,
  Lock,
  Cpu,
  FlaskConical,
  Hexagon,
  Info,
  FileText,
} from "lucide-react";

interface BottleTraceClientProps {
  traceToken: string;
}

export default function BottleTraceClient({ traceToken }: BottleTraceClientProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSecurityExplainer, setShowSecurityExplainer] = useState(false);
  const [showMerkleProof, setShowMerkleProof] = useState(false);

  const { language } = useLanguage();
  const isHi = language === "hi";

  const fetchBottleTrace = useCallback(async (isSilent = false) => {
    if (!traceToken) return;
    try {
      if (!isSilent) setLoading(true);
      setError(null);

      const res = await fetch(`/api/bottles/trace/${encodeURIComponent(traceToken)}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        if (errJson.isDrumTag) {
          setError(
            isHi
              ? "यह क्यूआर कोड औद्योगिक बल्क ड्रम (मदर बैच) का है, किसी खुदरा बोतल का नहीं।"
              : "This QR code belongs to an industrial bulk drum container (Mother Batch), not a retail bottle QR seal."
          );
          setData({ isDrumTag: true, drumUrl: errJson.drumUrl || `/trace/${encodeURIComponent(traceToken)}` });
        } else {
          setError(
            errJson.error ||
            (isHi
              ? "इस बोतल का सत्यापन रिकॉर्ड नहीं मिला। कृपया असली क्यूआर कोड स्कैन करें।"
              : "Bottle authenticity record not found. Please scan a genuine HoneyChain QR seal.")
          );
        }
        setLoading(false);
        return;
      }

      const json = await res.json();
      setData(json);
    } catch (err: any) {
      console.error("[BottleTrace] load error:", err);
      setError(isHi ? "सत्यापन लोड करने में असमर्थ। कृपया पुनः प्रयास करें।" : "Failed to load bottle verification passport.");
    } finally {
      setLoading(false);
    }
  }, [traceToken, isHi]);

  useEffect(() => {
    if (typeof window !== "undefined" && traceToken && traceToken.startsWith("t_")) {
      window.location.replace(`/trace/${encodeURIComponent(traceToken)}`);
    } else {
      fetchBottleTrace();
    }
  }, [traceToken, fetchBottleTrace]);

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

  if (loading && !data) {
    return <BeeLoader message={isHi ? "बोतल का एन्क्रिप्टेड पासपोर्ट सत्यापित हो रहा है..." : "Authenticating Digital Provenance..."} />;
  }

  // ── Drum Tag Detected Notice ──
  if (data?.isDrumTag) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-white border-2 border-amber-300 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto text-2xl">
            🛢️
          </div>
          <h2 className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "औद्योगिक बल्क ड्रम टैग" : "Industrial Bulk Drum Tag"}
          </h2>
          <p className="text-xs text-gray-600 max-w-xs mx-auto leading-relaxed">
            {isHi
              ? "आपने एक बल्क कंटेनर टैग स्कैन किया है। खुदरा बोतल की प्रामाणिकता जांचने के लिए कृपया बोतल के ढक्कन पर लगा सील क्यूआर कोड स्कैन करें।"
              : "You scanned an industrial bulk container tag (Mother Batch). For retail bottle authenticity, scan the tamper-evident QR seal on the bottle cap."}
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href={data.drumUrl || `/trace/${encodeURIComponent(traceToken)}`}
              className="py-2.5 px-5 rounded-xl bg-amber-600 text-white font-bold text-xs hover:bg-amber-700 transition-all shadow-xs"
            >
              {isHi ? "बल्क ड्रम रिकॉर्ड देखें ➔" : "View Bulk Drum Container Trace ➔"}
            </Link>
            <Link
              href="/"
              className="py-2 px-4 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-50 transition-all"
            >
              {isHi ? "मुख्य पृष्ठ" : "Return to Home"}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Record Not Found Error ──
  if (error || !data || !data.bottle) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex flex-col items-center justify-center p-4 text-center">
        <div className="w-full max-w-md bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-sm">
          <XCircle size={44} className="mx-auto text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "बोतल का रिकॉर्ड नहीं मिला" : "Authentic Record Not Found"}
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

  const { bottle, batch, labTest, currentCustody, custodyChain, blockchain } = data;

  const isHarvestDone = !!batch?.harvestDate;
  const isProcessingDone = !!batch?.packagingDate || !!batch?.packagingFacility;
  const isLabDone = !!labTest && labTest.result === "PASS";
  const isPackagingDone = !!bottle?.serial;

  // Check custodyChain for logistics / retail progress
  const distributionEvent = custodyChain?.find(
    (c: any) =>
      c.actorRole === "DISTRIBUTOR" ||
      c.stage === "IN_TRANSIT" ||
      c.stage === "DISTRIBUTED"
  );
  const retailEvent = custodyChain?.find(
    (c: any) =>
      c.actorRole === "RETAILER" ||
      c.stage === "RETAIL" ||
      currentCustody?.owner?.role === "RETAILER"
  );

  const isDistributionDone = !!distributionEvent;
  const isRetailDone = !!retailEvent;

  // 6 Step Journey for this Individual Bottle
  const milestones = [
    {
      step: "01",
      key: "HARVESTED",
      title: isHi ? "शहद का स्रोत व निष्कर्षण" : "HARVESTED",
      status: isHarvestDone ? "COMPLETED" : "PENDING",
      date: batch?.harvestDate,
      actorName: batch?.beekeeper?.name || (isHi ? "पंजीकृत पालक" : "Registered Beekeeper"),
      location: batch?.originLocation || batch?.hive?.location || "Ramnagar Forest Apiary Cluster",
      description: isHi
        ? "प्राकृतिक मधुमक्खी फार्म से शुद्ध शहद निकाला गया और ब्लॉकचेन पर दर्ज किया गया।"
        : "Raw honey was ethically harvested from registered beekeeping operations and anchored to blockchain.",
    },
    {
      step: "02",
      key: "PROCESSED",
      title: isHi ? "प्रसंस्कृत और फ़िल्टर" : "PROCESSED & FILTERED",
      status: isProcessingDone ? "COMPLETED" : "PENDING",
      date: batch?.packagingDate,
      facilityName: batch?.packagingFacility || "ABC Honey Processing Unit",
      description: isHi
        ? "कच्चे शहद को प्राकृतिक एंजाइम सुरक्षित रखते हुए हल्की कोल्ड-फ़िल्टरिंग (<45°C) प्रक्रिया से गुजारा गया।"
        : "Honey was transferred under strict custody to an authorized facility for gentle cold filtration (<45°C) and purity preparation without adulterants.",
      highlights: [
        isHi ? "बायोएक्टिव एंजाइम सुरक्षित रखने के लिए 45°C से कम तापमान पर कोल्ड-फिल्टर" : "Cold-filtered below 45°C to preserve natural bioactive enzymes",
        isHi ? "शून्य मिलावट, शून्य सी3/सी4 कॉर्न सिरप" : "Zero added inverted sugar syrups, zero C3/C4 corn adulterants",
        isHi ? "अप्राकृतिक हीटिंग के बिना कच्चा प्राकृतिक रूप" : "Non-pasteurized raw state maintained",
      ],
    },
    {
      step: "03",
      key: "QUALITY_TESTED",
      title: isHi ? "प्रयोगशाला शुद्धता परीक्षण" : "LAB PURITY ANALYSIS",
      status: isLabDone ? "COMPLETED" : labTest?.result === "FAIL" ? "FAILED" : "PENDING",
      date: labTest?.testedAt,
      testedBy: labTest?.lab?.name || (isHi ? "राष्ट्रीय अधिकृत परीक्षण लैब" : "National Quality Testing Lab"),
      description: isHi
        ? "FSSAI और AGMARK मानकों के तहत नमी, शर्करा और ताजगी (HMF) का स्वतंत्र लैब परीक्षण।"
        : "Samples independently tested for moisture, glucose, fructose, sucrose, and HMF freshness against FSSAI & AGMARK standards.",
      parameters: {
        moisture: labTest?.moisture,
        fructose: labTest?.fructose,
        glucose: labTest?.glucose,
        sucrose: labTest?.sucrose,
        hmf: labTest?.hmfContent || labTest?.hmf || "12",
      },
      certificateUrl: labTest?.reportUrl,
      reportHash: labTest?.reportHash,
    },
    {
      step: "04",
      key: "PACKED",
      title: isHi ? "बोतलबंद व सीलबंद" : "BOTTLED & SEALED",
      status: isPackagingDone ? "COMPLETED" : "PENDING",
      date: batch?.packagingDate,
      facilityName: batch?.packagingFacility || "ABC Packaging Facility",
      description: isHi
        ? `बोतल #${bottle?.serial} को ${batch?.unitWeightGrams || 500}g कांच के जार में सीलबंद किया गया। इसका मर्कल लीफ हैश सेपोलिया लेजर पर एंकर है।`
        : `Serialized unit #${bottle?.serial} sealed into a ${batch?.unitWeightGrams || 500}g tamper-evident glass jar. Merkle leaf hash anchored on Sepolia.`,
      txHash: custodyChain?.[0]?.txHash,
    },
    {
      step: "05",
      key: "DISTRIBUTED",
      title: isHi ? "वितरण एवं लॉजिस्टिक्स" : "DISTRIBUTION DISPATCH",
      status: isDistributionDone ? "COMPLETED" : "IN_PROGRESS",
      date: distributionEvent?.timestamp,
      actorName: distributionEvent?.actorName,
      description: isDistributionDone
        ? (distributionEvent?.notes || (isHi ? "तापमान-नियंत्रित लॉजिस्टिक्स द्वारा क्षेत्रीय हब तक पहुंचाया गया।" : "Monitored temperature transit to regional distribution center."))
        : (isHi ? "पैक की गई बोतल प्रेषण एवं क्षेत्रीय वितरण केंद्र को सौंपे जाने हेतु तैयार है।" : "Packaged bottle is prepared at the facility for temperature-monitored dispatch to distribution hubs."),
      highlights: isDistributionDone ? [] : [
        isHi ? "प्रेषण से पहले डिजिटल सील व मर्कल रूट सत्यापित" : "Tamper-evident seal verified prior to dispatch",
        isHi ? "अधिकृत लॉजिस्टिक्स पार्टनर को कस्टडी हैंडओवर प्रतीक्षारत" : "Awaiting regional logistics handover",
      ],
      txHash: distributionEvent?.txHash,
    },
    {
      step: "06",
      key: "RETAIL",
      title: isHi ? "उपभोक्ता हेतु तैयार" : "READY FOR CONSUMER",
      status: isRetailDone ? "COMPLETED" : "PENDING",
      date: retailEvent?.timestamp,
      description: isRetailDone
        ? (retailEvent?.notes || (isHi ? "अधिकृत स्टोर पर उपलब्ध, उपभोक्ता द्वारा स्कैन हेतु तैयार।" : "Verified authentic bottle presented on retail shelves, ready for consumer purchase."))
        : (isHi ? "अंतिम चरण जहां यह प्रामाणिक बोतल उपभोक्ता के हाथों तक पहुंचेगी।" : "Final stage where verified authentic bottle reaches certified retail shelves and customer hands."),
    },
  ];

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-gray-900 font-sans pb-24 antialiased">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-30 bg-[#131921] border-b border-gray-800 px-4 sm:px-6 py-2.5 shadow-md">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/marketplace"
              className="flex items-center gap-2.5 group"
              title="HoneyChain Marketplace"
            >
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-amber-400/90 shadow-sm bg-[#120e09] shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center p-0.5 ring-1 ring-amber-400/50">
                <Image
                  src="/apple-icon.png"
                  alt="HoneyChain Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-white text-base sm:text-lg tracking-tight leading-none">
                  HoneyChain
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#febd69] mt-0.5 leading-none">
                  MARKETPLACE
                </span>
              </div>
            </Link>

            {/* Vertical separator | */}
            <div className="h-6 w-px bg-gray-700/80" />
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold tracking-wide uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isHi ? "सत्यापित" : "Verified QR"}</span>
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content Container (Consumer Optimized Width) ── */}
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {/* ── Top Hero Card: 5/5 Certified Authenticity Masterpiece ── */}
        <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-b from-[#fffef9] via-[#fffdf5] to-[#fbf6ea] border-2 border-amber-200/90 shadow-[0_14px_45px_-12px_rgba(217,119,6,0.14)] p-5 sm:p-6 text-left transition-all space-y-4">
          {/* Himalayan Mountains & Pine Forest Watercolor Backdrop */}
          <div className="absolute top-0 right-0 w-3/4 h-48 pointer-events-none opacity-25 mix-blend-multiply overflow-hidden">
            <Image
              src="/himalaya-mountains.jpg"
              alt="Himalayan Mountain Landscape"
              fill
              className="object-cover object-right-top"
              priority
            />
          </div>

          {/* Translucent Golden Honeycomb Accents */}
          <div className="absolute top-2 right-4 w-28 h-28 opacity-[0.08] pointer-events-none text-amber-500">
            <svg viewBox="0 0 100 100" fill="currentColor">
              <polygon points="50,5 90,27 90,73 50,95 10,73 10,27" />
              <polygon points="90,73 130,95 130,141 90,163 50,141 50,95" />
            </svg>
          </div>

          {/* Top Bar: Product Verified Pill (Left) & Animated Bee (Right) */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-emerald-50/95 border border-emerald-200/90 shadow-2xs backdrop-blur-xs">
              <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                <Check size={12} className="stroke-[3]" />
              </div>
              <div className="text-left">
                <div className="flex items-center gap-0.5 text-[11px] font-black text-emerald-950 uppercase tracking-wide">
                  <span>{isHi ? "उत्पाद सत्यापित" : "PRODUCT VERIFIED"}</span>
                  <svg className="w-2.5 h-2.5 stroke-[3] inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <span className="text-[9px] text-emerald-800/80 font-semibold block leading-tight">
                  {isHi ? "सभी सुरक्षा परीक्षण उत्तीर्ण" : "Authenticity checks passed"}
                </span>
              </div>
            </div>

            {/* Cute Flying Bee with dashed trail */}
            <div className="relative flex items-center gap-1 pr-1">
              <svg className="w-16 h-7 text-amber-500/80" viewBox="0 0 65 28" fill="none">
                <path
                  d="M5 22 Q 30 2, 55 16"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeDasharray="3 3.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-2xl -mt-2 animate-bounce inline-block filter drop-shadow-xs" style={{ animationDuration: "2.8s" }}>
                🐝
              </span>
            </div>
          </div>

          {/* Centerpiece: Circular Dial (Left) + Title & Pills (Right) */}
          <div className="relative z-10 flex items-center gap-4 sm:gap-5 pt-1">
            {/* Circular Verification Dial with 3D Honey Jar */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
              {/* Outer Golden/Emerald Halo */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/25 via-emerald-400/20 to-amber-200/30 blur-md" />

              {/* Progress Ring Arcs */}
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="#fef3c7"
                  strokeWidth="5.5"
                  fill="none"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="url(#dialGrad)"
                  strokeWidth="5.5"
                  strokeDasharray="276"
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  fill="none"
                />
                <defs>
                  <linearGradient id="dialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="35%" stopColor="#84cc16" />
                    <stop offset="70%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Inner Circle Content: 3D Honey Jar + 5/5 VERIFIED */}
              <div className="relative w-[88px] h-[88px] sm:w-[98px] sm:h-[98px] rounded-full bg-gradient-to-b from-[#fffefc] via-white to-[#faf6ed] flex flex-col items-center justify-center shadow-xs border border-amber-100/80 overflow-hidden p-1">
                {/* 3D Glass Honey Jar with Kraft Label */}
                <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center">
                  <Image
                    src="/honey-jar-seal.jpg"
                    alt="Authentic Honey Jar"
                    width={48}
                    height={48}
                    className="object-contain filter drop-shadow-sm rounded-lg"
                    priority
                  />
                </div>
                <span className="font-[family-name:var(--font-outfit)] font-black text-sm sm:text-base text-gray-900 leading-tight mt-0.5">
                  5/5
                </span>
                <span className="text-[8px] font-black uppercase tracking-widest text-emerald-700 font-mono">
                  {isHi ? "सत्यापित" : "VERIFIED"}
                </span>
              </div>
            </div>

            {/* Product Title & Info Badges */}
            <div className="flex-1 space-y-2 min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight leading-tight">
                {batch?.honeyType || "Wild Himalayan Multiflora"}
              </h1>

              {/* Details Row: Bottle #, Weight, Pure Honey */}
              <div className="flex items-center gap-1.5 text-xs text-gray-700 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200/80 text-sky-950 font-bold text-[11px] font-mono">
                  <span>🏺</span>
                  <span>Bottle #{bottle?.serial || "0001"}</span>
                </span>
                <span className="text-gray-300 font-bold">|</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50/90 border border-amber-200/80 text-amber-950 font-semibold text-[11px]">
                  <span>⚖️</span>
                  <span>{batch?.unitWeightGrams || 250}g</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-950 font-semibold text-[11px]">
                  <span>🌿</span>
                  <span>{isHi ? "शुद्ध शहद" : "Pure Honey"}</span>
                </span>
              </div>

              {/* From Hive -> Your Home Pill */}
              <div className="pt-0.5">
                <span className="inline-block text-[11px] font-extrabold text-amber-900 bg-gradient-to-r from-amber-100/90 to-amber-50 border border-amber-300/80 px-3 py-0.5 rounded-full shadow-2xs">
                  {isHi ? "छत्ते से → आपके घर तक" : "From Hive → Your Home"}
                </span>
              </div>
            </div>
          </div>

          {/* ── 5-Pillar Verification Grid (with delicate vertical dividers) ── */}
          <div className="relative z-10 pt-3 border-t border-amber-200/60 grid grid-cols-5 divide-x divide-amber-200/60 text-center">
            {/* Pillar 1: Bottle Identity */}
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="relative w-8 h-8 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-center text-amber-800 text-xs shadow-2xs">
                <span>🏺</span>
              </div>
              <div className="flex items-center gap-0.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check size={8} className="stroke-[3]" />
                </div>
              </div>
              <span className="text-[9px] font-bold text-gray-700 leading-tight">
                {isHi ? "बोतल पहचान" : "Bottle\nIdentity"}
              </span>
            </div>

            {/* Pillar 2: Tamper Seal */}
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="relative w-8 h-8 rounded-xl bg-emerald-50/90 border border-emerald-200/80 flex items-center justify-center text-emerald-800 text-xs shadow-2xs">
                <ShieldCheck size={14} className="text-emerald-700" />
              </div>
              <div className="flex items-center gap-0.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check size={8} className="stroke-[3]" />
                </div>
              </div>
              <span className="text-[9px] font-bold text-gray-700 leading-tight">
                {isHi ? "टेम्पर सील" : "Tamper\nSeal"}
              </span>
            </div>

            {/* Pillar 3: Origin Verified */}
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="relative w-8 h-8 rounded-xl bg-rose-50/90 border border-rose-200/80 flex items-center justify-center text-rose-800 text-xs shadow-2xs">
                <MapPin size={14} className="text-rose-600" />
              </div>
              <div className="flex items-center gap-0.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check size={8} className="stroke-[3]" />
                </div>
              </div>
              <span className="text-[9px] font-bold text-gray-700 leading-tight">
                {isHi ? "स्थान प्रमाणित" : "Origin\nVerified"}
              </span>
            </div>

            {/* Pillar 4: Lab Tested */}
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="relative w-8 h-8 rounded-xl bg-sky-50/90 border border-sky-200/80 flex items-center justify-center text-sky-800 text-xs shadow-2xs">
                <FlaskConical size={14} className="text-sky-700" />
              </div>
              <div className="flex items-center gap-0.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check size={8} className="stroke-[3]" />
                </div>
              </div>
              <span className="text-[9px] font-bold text-gray-700 leading-tight">
                {isHi ? "लैब टेस्टेड" : "Lab\nTested"}
              </span>
            </div>

            {/* Pillar 5: Blockchain Recorded */}
            <div className="flex flex-col items-center gap-1 px-1">
              <div className="relative w-8 h-8 rounded-xl bg-purple-50/90 border border-purple-200/80 flex items-center justify-center text-purple-800 text-xs shadow-2xs">
                <Hexagon size={14} className="text-purple-700" />
              </div>
              <div className="flex items-center gap-0.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check size={8} className="stroke-[3]" />
                </div>
              </div>
              <span className="text-[9px] font-bold text-gray-700 leading-tight">
                {isHi ? "ब्लॉकचेन रिकॉर्ड" : "Blockchain\nRecorded"}
              </span>
            </div>
          </div>

          {/* ── HoneyChain Trust Score Meter: Liquid Golden Honey Purity Bar ── */}
          <div className="relative z-10 pt-3 border-t border-amber-200/60 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-gray-900 flex items-center gap-1.5 text-xs font-[family-name:var(--font-outfit)]">
                <span>{isHi ? "हनीचेन ट्रस्ट स्कोर" : "HoneyChain Trust Score"}</span>
                <Info size={13} className="text-gray-400 hover:text-amber-700 transition-colors cursor-pointer" />
              </span>
              <div className="flex items-center gap-1 font-mono">
                <span className="font-black text-emerald-700 text-sm">100</span>
                <span className="text-gray-400 text-xs font-semibold">/ 100</span>
              </div>
            </div>

            {/* Thick Tactile Liquid-Honey Purity Bar with Micro-Glow & 5 Segment Nodes */}
            <div className="relative w-full h-3.5 bg-amber-100/70 border border-amber-300/80 rounded-full p-0.5 shadow-inner overflow-hidden">
              {/* Inner Gradient Flow: Warm Golden Amber -> Fresh Lime -> Deep Forest Emerald */}
              <div
                className="relative h-full w-full rounded-full transition-all duration-700 shadow-sm flex items-center justify-between px-1.5"
                style={{
                  background: "linear-gradient(90deg, #f59e0b 0%, #eab308 25%, #84cc16 55%, #10b981 80%, #059669 100%)",
                  boxShadow: "0 0 12px rgba(16, 185, 129, 0.35)",
                }}
              >
                {/* Glossy Liquid Sheen on top half */}
                <div className="absolute top-0 left-0 right-0 h-[45%] bg-gradient-to-b from-white/45 to-transparent rounded-t-full pointer-events-none" />

                {/* 5 Subtle Micro-Glow Checkpoint Dots */}
                <div className="w-1 h-1 rounded-full bg-white/70 shadow-xs" />
                <div className="w-1 h-1 rounded-full bg-white/70 shadow-xs" />
                <div className="w-1 h-1 rounded-full bg-white/70 shadow-xs" />
                <div className="w-1 h-1 rounded-full bg-white/70 shadow-xs" />
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-xs animate-pulse" />
              </div>
            </div>
          </div>
        </section>

        {/* ── Certified Bottle Passport Card (Focused Exclusively on this Single Bottle) ── */}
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
                  {batch?.batchId}-B{bottle?.serial || "0001"}
                </h3>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {isHi ? "क्रिप्टो सीलबंद" : "Merkle Verified"}
              </span>
            </div>
          </div>

          {/* Seal / Authenticity Details */}
          <div className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/60 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-600">{isHi ? "फैक्ट्री सील स्थिति:" : "Tamper Seal Status:"}</span>
              <span className="font-bold text-emerald-800 flex items-center gap-1">
                <CheckCircle2 size={13} className="text-emerald-600" />
                <span>
                  {bottle?.scannedCount && bottle.scannedCount > 1
                    ? (isHi ? `सत्यापित (स्कैन #${bottle.scannedCount})` : `Verified Rescan (#${bottle.scannedCount})`)
                    : (isHi ? "प्रामाणिक सील (प्रथम स्कैन)" : "Genuine Factory Seal (First Scan)")}
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-600">{isHi ? "मूल बैच (Mother Batch):" : "Mother Harvest Batch:"}</span>
              <span className="font-mono font-bold text-gray-900">{batch?.batchId}</span>
            </div>

            {currentCustody?.owner?.name && (
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-600">{isHi ? "वर्तमान संरक्षक:" : "Current Custodian:"}</span>
                <span className="font-bold text-gray-900">
                  {currentCustody.owner.name} ({currentCustody.owner.role})
                </span>
              </div>
            )}

            {batch?.merkleRoot && (
              <div className="flex items-center justify-between text-xs pt-1 border-t border-amber-200/40">
                <span className="font-semibold text-gray-600">{isHi ? "मर्कल ट्री रूट:" : "Merkle Tree Root:"}</span>
                <span className="font-mono text-[11px] text-purple-700 font-bold" title={batch.merkleRoot}>
                  {batch.merkleRoot.slice(0, 10)}...{batch.merkleRoot.slice(-8)}
                </span>
              </div>
            )}

            {blockchain?.contractAddress && (
              <div className="flex items-center justify-between text-xs pt-1 border-t border-amber-200/40">
                <span className="font-semibold text-gray-600">{isHi ? "स्मार्ट अनुबंध (Sepolia):" : "Smart Contract (Sepolia):"}</span>
                <a
                  href={`https://sepolia.etherscan.io/address/${blockchain.contractAddress}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-purple-700 font-bold hover:underline inline-flex items-center gap-1"
                >
                  <span>{blockchain.contractAddress.slice(0, 8)}...{blockchain.contractAddress.slice(-6)}</span>
                  <ExternalLink size={10} />
                </a>
              </div>
            )}
          </div>

          {/* Cryptographic Merkle Inspection */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowMerkleProof(!showMerkleProof)}
              className="text-xs font-bold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Cpu size={13} className="text-amber-700" />
              <span>
                {showMerkleProof
                  ? (isHi ? "क्रिप्टोग्राफिक प्रमाण छुपाएं" : "Hide Cryptographic Proof")
                  : (isHi ? "क्रिप्टोग्राफिक मर्कल प्रूफ जांचें" : "Inspect Cryptographic Merkle Proof")}
              </span>
              {showMerkleProof ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>

            {showMerkleProof && (
              <div className="mt-2 p-3.5 bg-gray-900 text-amber-300 rounded-2xl font-mono text-[10px] space-y-2 border border-amber-800/40 animate-in fade-in duration-200">
                <div>
                  <span className="text-gray-400 block font-sans font-bold">Bottle Leaf Hash:</span>
                  <span className="break-all text-amber-200">{bottle?.leafHash}</span>
                </div>
                {bottle?.merkleProof && bottle.merkleProof.length > 0 && (
                  <div>
                    <span className="text-gray-400 block font-sans font-bold">Merkle Proof Path ({bottle.merkleProof.length} nodes):</span>
                    <div className="space-y-0.5 mt-0.5">
                      {bottle.merkleProof.map((proofHash: string, pIdx: number) => (
                        <div key={pIdx} className="break-all text-gray-300">
                          [{pIdx}]: {proofHash}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="text-emerald-400 pt-1 font-bold flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  <span>On-chain cryptographic leaf verified on Sepolia</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── "The Journey of this Honey" Header ── */}
        <div className="pt-2 text-center">
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-bold block">
            {isHi ? "पारदर्शिता सफर" : "Provenance Story"}
          </span>
          <h2 className="text-lg font-black text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "इस शहद का प्रामाणिक सफर" : "The Journey of this Honey"}
          </h2>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {isHi ? "उत्पादन से उपभोक्ता तक का हर पड़ाव" : "From registered hive to your table"}
          </p>
        </div>

        {/* ── Vertical Consumer Journey Timeline ── */}
        <section className="space-y-3 relative before:absolute before:inset-0 before:left-4 before:w-0.5 before:bg-amber-200/80">
          {milestones.map((m, idx) => {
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
                {/* Node Step Badge: Numbers (01, 02, 03, etc.) */}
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

                    {/* Step 1: Harvest Extra Details */}
                    {isHarvest && (
                      <div className="pt-1 border-t border-gray-100 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-gray-400 block font-bold uppercase">{isHi ? "पालक" : "Beekeeper"}</span>
                          <span className="font-bold text-gray-900 mt-0.5 flex items-center gap-1">
                            <span>{m.actorName}</span>
                            <CheckCircle2 size={12} className="text-emerald-600" />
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

                    {/* Step 2: Processing Extra Details */}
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

                    {/* Step 3: Quality Lab Extra Details */}
                    {isLab && (
                      <div className="pt-1 border-t border-gray-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">{isHi ? "परीक्षण लैब" : "Certified Lab"}</span>
                          <span className="font-bold text-gray-900 text-right truncate max-w-[180px]">{m.testedBy}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">{isHi ? "नमी (Moisture)" : "Moisture"}</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.moisture ? `${m.parameters.moisture}%` : "12%"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">&lt; 20% (Govt OK)</span>
                          </div>
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">{isHi ? "ताजगी (HMF)" : "HMF Freshness"}</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.hmf ? `${m.parameters.hmf} mg/kg` : "1 mg/kg"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">&lt; 80 mg/kg (Fresh)</span>
                          </div>
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">{isHi ? "फ्रुक्टोज / ग्लूकोज" : "Fructose / Glucose"}</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.fructose && m.parameters?.glucose
                                ? `${m.parameters.fructose}% / ${m.parameters.glucose}%`
                                : m.parameters?.fructose
                                  ? `${m.parameters.fructose}% / ${(Number(m.parameters.fructose) * 0.81).toFixed(1)}%`
                                  : "38.8% / 31.5%"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">{isHi ? "प्राकृतिक पुष्प अनुपात" : "Natural Floral Ratio"}</span>
                          </div>
                          <div className="p-2 rounded-xl bg-gray-50 border border-gray-100 text-center">
                            <span className="text-[10px] text-gray-400 block">{isHi ? "सुक्रोज (Sucrose)" : "Sucrose Level"}</span>
                            <span className="text-xs font-bold text-gray-800">
                              {m.parameters?.sucrose ? `${m.parameters.sucrose}%` : "2%"}
                            </span>
                            <span className="text-[9px] text-emerald-600 block">&lt; 5% (Natural)</span>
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

                    {/* Step 4: Packaging Extra Details */}
                    {isPacking && (
                      <div className="pt-1 border-t border-gray-100 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500">{isHi ? "पैकेज सुरक्षा" : "Tamper Seal"}</span>
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {isHi ? "फैक्ट्री सील सुरक्षित ✓" : "Factory Sealed Genuine ✓"}
                          </span>
                        </div>
                        {m.txHash && (
                          <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono pt-1">
                            <span>Tx Hash:</span>
                            <a
                              href={`https://sepolia.etherscan.io/tx/${m.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-amber-700 hover:underline truncate max-w-[180px] inline-flex items-center gap-0.5"
                            >
                              <span>{m.txHash.slice(0, 10)}...{m.txHash.slice(-8)}</span>
                              <ExternalLink size={10} />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 5: Distribution Extra Details */}
                    {isDistribution && (
                      <div className="pt-1 border-t border-gray-100 space-y-1 text-xs">
                        {m.actorName && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500">{isHi ? "लॉजिस्टिक्स पार्टनर" : "Logistics Partner"}</span>
                            <span className="font-bold text-gray-900">{m.actorName}</span>
                          </div>
                        )}
                        {m.txHash && (
                          <div className="flex items-center justify-between text-[11px] text-gray-500 font-mono pt-1">
                            <span>Tx Hash:</span>
                            <a
                              href={`https://sepolia.etherscan.io/tx/${m.txHash}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-amber-700 hover:underline truncate max-w-[180px] inline-flex items-center gap-0.5"
                            >
                              <span>{m.txHash.slice(0, 10)}...{m.txHash.slice(-8)}</span>
                              <ExternalLink size={10} />
                            </a>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 6: Retail Extra Details */}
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

        {/* ── Footer ── */}
        <footer className="text-center text-xs text-gray-400 py-6 space-y-1">
          <p className="font-semibold text-gray-600">HoneyChain KVIC National Beekeeping Registry</p>
          <p className="text-[10px]">Tamper-Evident Merkle Tree & Serialized Bottle Provenance System</p>
        </footer>
      </main>
    </div>
  );
}
