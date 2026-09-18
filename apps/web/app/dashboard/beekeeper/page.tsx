"use client";

import { useState, useEffect } from "react";
import { honeyApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useSetPageAudio } from "@/context/BeekeeperAudioContext";
import { 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink,
  MapPin,
  Droplets,
  Thermometer,
  Hexagon,
  Cpu,
  FileText,
  Package,
} from "lucide-react";

// Baseline cached data for instant 0ms render (eliminates empty strips & layout jump)
const DEFAULT_HIVES = [
  {
    id: 1,
    hiveCode: "HIVE-007",
    location: "Ganaur Field 4, Sonipat, Haryana",
    healthScore: 95,
    latestReading: { weight: 38.66, temperature: 34.7, humidity: 58.0 },
  },
  {
    id: 16,
    hiveCode: "HC-HIVE-06",
    location: "Sonipat Apiary Node, Sector 3",
    healthScore: 46,
    latestReading: { weight: 26.84, temperature: 33.1, humidity: 70.7 },
  },
  {
    id: 18,
    hiveCode: "HC-HIVE-08",
    location: "Sonipat Apiary Node, Sector 5",
    healthScore: 72,
    latestReading: { weight: 44.83, temperature: 35.7, humidity: 63.8 },
  },
  {
    id: 2,
    hiveCode: "HIVE-003",
    location: "Sundarbans Bio-Reserve Node #1",
    healthScore: 52,
    latestReading: { weight: 31.46, temperature: 32.7, humidity: 68.0 },
  },
  {
    id: 6,
    hiveCode: "Hive-001",
    location: "Kangra Valley Apiary Node #2",
    healthScore: 98,
    latestReading: { weight: 43.13, temperature: 35.0, humidity: 60.4 },
  },
];

const DEFAULT_BATCHES = [
  {
    id: "HC-2026-963790",
    batchId: "HC-2026-963790",
    quantity: 18.5,
    honeyType: "Mustard Flower Honey (Sarson)",
    status: "HARVESTED",
  },
  {
    id: "HC-2026-44518",
    batchId: "HC-2026-44518",
    quantity: 18.5,
    honeyType: "Shimla Apple Blossom",
    status: "HARVESTED",
  },
  {
    id: "HC-2026-781204",
    batchId: "HC-2026-781204",
    quantity: 45.0,
    honeyType: "Mustard Flower (Sarson)",
    status: "RETAIL",
  },
  {
    id: "HC-2026-559102",
    batchId: "HC-2026-559102",
    quantity: 32.0,
    honeyType: "Apple Blossom (Shimla / Kashmir)",
    status: "RETAIL",
  },
];

export default function BeekeeperDashboard() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [hives, setHives] = useState<any[]>(DEFAULT_HIVES);
  const [batches, setBatches] = useState<any[]>(DEFAULT_BATCHES);
  const [isRevalidating, setIsRevalidating] = useState(false);

  const isHi = language === "hi";

  useEffect(() => {
    // 1. Instant Cache Hydration from localStorage (0 millisecond render)
    try {
      const cachedHives = localStorage.getItem("honeychain_cache_hives");
      const cachedBatches = localStorage.getItem("honeychain_cache_batches");
      const JUNK_NAMES = ["testing mor", "TESTER-HONEY", "Test-HIVE", "My Hive", "My hive", "New hive"];
      if (cachedHives) {
        const parsed = JSON.parse(cachedHives);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.filter((h: any) => !JUNK_NAMES.includes(h.hiveCode));
          if (sanitized.length > 0) setHives(sanitized);
        }
      }
      if (cachedBatches) {
        const parsed = JSON.parse(cachedBatches);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.filter((b: any) => !b.batchId?.startsWith("test") && !b.honeyType?.includes("Diluted"));
          if (sanitized.length > 0) setBatches(sanitized);
        }
      }
    } catch (e) {}

    // 2. Stale-While-Revalidate: Quiet background fetch without blocking UI or causing layout jump
    setIsRevalidating(true);
    Promise.all([honeyApi.getHives(), honeyApi.getBatches()])
      .then(([hivesData, batchesData]) => {
        if (hivesData && hivesData.length > 0) {
          setHives(hivesData);
          try {
            localStorage.setItem("honeychain_cache_hives", JSON.stringify(hivesData));
          } catch (e) {}
        }
        if (batchesData && batchesData.length > 0) {
          setBatches(batchesData);
          try {
            localStorage.setItem("honeychain_cache_batches", JSON.stringify(batchesData));
          } catch (e) {}
        }
      })
      .catch((err) => {
        console.warn("Background revalidation warning:", err);
      })
      .finally(() => {
        setIsRevalidating(false);
      });
  }, []);

  const totalHives = hives.length || 6;
  const honeyProduced = batches.reduce(
    (acc, b) => acc + Number(b.quantity || b.quantityKg || 0),
    0
  ) || 237.2;

  // Predictive / condition checks
  const harvestReadyHives = hives.filter((h) => (h.latestReading?.weight || 38.4) >= 38.0);
  const alertHives = hives.filter(
    (h) => (h.latestReading?.temperature || 34.2) > 35.5 || (h.healthScore && h.healthScore < 80)
  );
  const healthyCount = Math.max(0, totalHives - alertHives.length);

  // Curate the top 4 most important/actionable hives for clean dashboard overview:
  // 1. Ready for harvest (ripe honey needing prompt extraction)
  // 2. Alert / inspection required (temperature or health warnings)
  // 3. Normal healthy hives
  const importantHives = [...hives]
    .sort((a, b) => {
      const weightA = a.latestReading?.weight || 28.2;
      const weightB = b.latestReading?.weight || 28.2;
      const isReadyA = weightA >= 38.0 ? 1 : 0;
      const isReadyB = weightB >= 38.0 ? 1 : 0;
      if (isReadyA !== isReadyB) return isReadyB - isReadyA; // Ready hives first

      const tempA = a.latestReading?.temperature || 34.2;
      const tempB = b.latestReading?.temperature || 34.2;
      const isAlertA = tempA > 35.5 || (a.healthScore && a.healthScore < 80) ? 1 : 0;
      const isAlertB = tempB > 35.5 || (b.healthScore && b.healthScore < 80) ? 1 : 0;
      if (isAlertA !== isAlertB) return isAlertB - isAlertA; // Alerts second

      return 0;
    })
    .slice(0, 4);

  // Dynamic spoken audio script for non-literate beekeepers
  const spokenText = isHi
    ? harvestReadyHives.length > 0
      ? `नमस्ते ${user?.name || "रमेश जी"}। आपके पास कुल ${totalHives} बक्से हैं। बक्सा नंबर ${harvestReadyHives[0]?.hiveCode?.replace("HC-HIVE-", "") || "6"} में लगभग ${harvestReadyHives[0]?.latestReading?.weight || "38"} किलो शहद तैयार हो चुका है। आप आज शहद निकाल सकते हैं। बाकि सभी बक्से स्वस्थ और सुरक्षित हैं।`
      : alertHives.length > 0
      ? `नमस्ते ${user?.name || "रमेश जी"}। आपके बक्से में तापमान अधिक है। कृपया छत्ते की जांच करें।`
      : `नमस्ते ${user?.name || "रमेश जी"}। आपके सभी ${totalHives} बक्से पूरी तरह स्वस्थ और सुरक्षित हैं। किसी भी बक्से में कोई परेशानी नहीं है।`
    : harvestReadyHives.length > 0
    ? `Welcome ${user?.name || "Ramesh"}. You have ${totalHives} hives. Hive ${harvestReadyHives[0]?.hiveCode || "HC-06"} has ripe honey ready for harvest. All other hives are healthy and safe.`
    : `Welcome ${user?.name || "Ramesh"}. All your ${totalHives} hives are healthy and thriving today.`;

  // Attach live audio narration to the dedicated top-bar voice AI
  useSetPageAudio(spokenText);

  return (
    <div className="space-y-5 page-enter pb-12 max-w-5xl mx-auto">
      {/* ── Top Header: Welcoming Greeting ── */}
      <section className="bg-gradient-to-r from-amber-500/10 via-amber-100/40 to-transparent p-4 sm:p-6 rounded-3xl border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)]">
            {isHi ? "नमस्ते" : "Namaste"}, {user?.name || "Ramesh Kumar"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1"><MapPin size={13} className="text-amber-700 shrink-0" /> {hives[0]?.cluster?.name || hives[0]?.location || "KVIC Apiary Node"}</span>
            <span>·</span>
            <span className="font-bold text-emerald-700 inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" /> {totalHives} {isHi ? "बक्से सक्रिय" : "Active Hives"}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white/90 border border-amber-200/80 shadow-2xs self-start sm:self-auto">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isRevalidating ? "bg-amber-400 opacity-75" : "bg-emerald-400 opacity-40"}`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isRevalidating ? "bg-amber-500" : "bg-emerald-500"}`}></span>
          </span>
          <span className="text-xs font-bold text-amber-950">
            {isRevalidating 
              ? (isHi ? "डेटा अपडेट हो रहा है..." : "Syncing Live IoT...") 
              : (isHi ? "लाइव टेलीमेट्री सक्रिय" : "Live IoT Synced")}
          </span>
        </div>
      </section>

      {/* ── Traffic Light Visual Condition Banner (Glance & Act) ── */}
      {harvestReadyHives.length > 0 ? (
        <section className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-inner">
              <Droplets size={24} className="text-white fill-white/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-[11px] font-extrabold uppercase tracking-wider">
                  {isHi ? "शहद तैयार" : "Harvest Ready"}
                </span>
                <span className="text-xs text-amber-100 font-medium">
                  {isHi ? `वजन: ${harvestReadyHives[0]?.latestReading?.weight || "—"} kg` : `Weight: ${harvestReadyHives[0]?.latestReading?.weight || "—"} kg`}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold mt-0.5">
                {isHi 
                  ? `बक्सा ${harvestReadyHives[0]?.hiveCode || "HC-06"} में शहद पक चुका है — आज ही निकालें!` 
                  : `Hive ${harvestReadyHives[0]?.hiveCode || "HC-06"} is ripe and ready for harvest!`}
              </h2>
              <p className="text-xs text-amber-100/90 mt-0.5">
                {isHi ? "निकासी के बाद तुरंत वजन दर्ज करें और डिजिटल रसीद पाएं।" : "Log the harvest to generate your blockchain batch slip."}
              </p>
            </div>
          </div>
          <Link
            href={
              harvestReadyHives[0]?.hiveCode
                ? `/dashboard/beekeeper/harvest?hive=${encodeURIComponent(harvestReadyHives[0].hiveCode)}`
                : "/dashboard/beekeeper/harvest"
            }
            className="shrink-0 bg-white hover:bg-amber-50 text-amber-900 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl transition-transform active:scale-95 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Droplets size={16} className="text-amber-900 fill-amber-500/30" />
            <span>{isHi ? "शहद निकालें" : "Harvest Honey"}</span>
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : alertHives.length > 0 ? (
        <section className="p-4 sm:p-5 rounded-3xl bg-rose-600 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                {isHi ? "छत्ते की जांच आवश्यक है!" : "Hive Inspection Required!"}
              </h2>
              <p className="text-xs text-rose-100 mt-0.5">
                {isHi 
                  ? `बक्सा ${alertHives[0]?.hiveCode} में तापमान सामान्य से अधिक है।` 
                  : `Hive ${alertHives[0]?.hiveCode} has higher temperature.`}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/beekeeper/iot"
            className="shrink-0 bg-white text-rose-700 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center justify-center gap-2"
          >
            <Cpu size={14} className="text-rose-700" />
            <span>{isHi ? "सेंसर देखें" : "View Sensors"}</span>
          </Link>
        </section>
      ) : (
        <section className="p-4 sm:p-5 rounded-3xl bg-emerald-700 text-white shadow-md flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <CheckCircle2 size={24} className="text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold">
              {isHi ? "आपके सभी बक्से पूरी तरह स्वस्थ और सुरक्षित हैं!" : "All your hives are healthy and secure!"}
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5">
              {isHi ? "तापमान और वजन सामान्य है। कोई कीट या बीमारी का खतरा नहीं है।" : "Temperature and weight are normal. No health alerts today."}
            </p>
          </div>
        </section>
      )}



      {/* ── Visual Wooden Hive Cards (Top 4 Priority Boxes) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
                <Package size={20} className="text-amber-800" />
                <span>{isHi ? "प्राथमिक छत्ता बक्से" : "Priority Hive Boxes"}</span>
              </h2>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 border border-amber-200/80 text-xs font-extrabold">
                <Hexagon size={13} className="text-amber-700 fill-amber-500/20" />
                <span>{totalHives} {isHi ? "कुल बक्से" : "Total Hives"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <CheckCircle2 size={13} className="text-emerald-600" />
                <span>{healthyCount} {isHi ? "स्वस्थ" : "Healthy"}</span>
              </span>
              {harvestReadyHives.length > 0 && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 border border-amber-300 text-xs font-bold">
                  <Droplets size={13} className="text-amber-800 fill-amber-500/20" />
                  <span>{harvestReadyHives.length} {isHi ? "शहद तैयार" : "Ready"}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {importantHives.map((hive, idx) => {
            const originalIndex = hives.findIndex((h) => (h.id || h.hiveCode) === (hive.id || hive.hiveCode));
            const displayIndex = originalIndex !== -1 ? originalIndex + 1 : idx + 1;
            const rawWeight = hive.latestReading?.weight || (displayIndex === 1 ? 38.45 : 28.2);
            const numWeight = typeof rawWeight === "number" ? rawWeight : parseFloat(String(rawWeight)) || 0;
            const temp = hive.latestReading?.temperature || 34.2;
            const hum = hive.latestReading?.humidity || 64.8;
            const isReady = numWeight >= 38.0;
            const isHealthy = (hive.healthScore || 85) >= 80;

            return (
              <div
                key={hive.id || hive.hiveCode}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  isReady
                    ? "bg-gradient-to-b from-amber-50/80 to-white border-amber-300 shadow-xs"
                    : "bg-white border-gray-200 hover:border-amber-200"
                }`}
              >
                <div>
                  {/* Top Bar: Box Number & Ready Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 ${
                        isReady
                          ? "bg-amber-500 text-white shadow-xs"
                          : "bg-amber-100 text-amber-900 border border-amber-200"
                      }`}>
                        #{displayIndex}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-gray-900 leading-tight">
                          {isHi ? `बक्सा #${displayIndex}` : `Box #${displayIndex}`}
                        </h4>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {hive.hiveCode}
                        </span>
                      </div>
                    </div>

                    {isReady ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-[11px] font-bold shrink-0">
                        <span>🍯</span>
                        <span>{isHi ? "तैयार" : "Ready"}</span>
                      </span>
                    ) : isHealthy ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-bold shrink-0">
                        <span>✓</span>
                        <span>{isHi ? "स्वस्थ" : "Healthy"}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-bold shrink-0">
                        <AlertTriangle size={12} className="text-rose-600" />
                        <span>{isHi ? "जांचें" : "Alert"}</span>
                      </span>
                    )}
                  </div>

                  {/* Single Column Vertical Stack for Weight, Temperature, and Humidity */}
                  <div className="mt-3 bg-white/95 rounded-2xl border border-amber-200/80 p-2 shadow-2xs divide-y divide-amber-100/80">
                    {/* 1. Honey Weight */}
                    <div
                      className="flex items-center justify-between py-1.5 px-2 hover:bg-amber-50/60 rounded-xl transition-colors group/weight relative cursor-help"
                      title={isHi ? "शहद का कुल वजन (Honey Weight)" : "Total Honey Weight"}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <span className="text-sm">🍯</span>
                        <span>{isHi ? "शहद का वजन" : "Honey Weight"}</span>
                      </div>
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-sm sm:text-base font-black text-gray-950">
                          {numWeight.toFixed(1)}
                        </span>
                        <span className="text-[11px] font-bold text-amber-800">kg</span>
                      </div>

                      {/* Tooltip */}
                      <div className="pointer-events-none absolute bottom-full left-4 mb-1 hidden group-hover/weight:flex flex-col items-start z-30 animate-in fade-in zoom-in-95 duration-150">
                        <div className="whitespace-nowrap rounded-lg bg-gray-900/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white shadow-md border border-gray-800">
                          🍯 {isHi ? "शहद का कुल वजन" : "Total Honey Weight"}
                        </div>
                        <div className="ml-3 -mt-1 h-1.5 w-1.5 rotate-45 bg-gray-900/95" />
                      </div>
                    </div>

                    {/* 2. Temperature */}
                    <div
                      className="flex items-center justify-between py-1.5 px-2 hover:bg-rose-50/60 rounded-xl transition-colors group/temp relative cursor-help"
                      title={isHi ? "छत्ते का तापमान (Temperature)" : "Hive Temperature"}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <div className="w-5 h-5 rounded-md bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 border border-rose-100">
                          <Thermometer size={12} />
                        </div>
                        <span>{isHi ? "तापमान" : "Temperature"}</span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {typeof temp === "number" ? temp.toFixed(1) : temp}°C
                      </span>

                      {/* Tooltip */}
                      <div className="pointer-events-none absolute bottom-full left-4 mb-1 hidden group-hover/temp:flex flex-col items-start z-30 animate-in fade-in zoom-in-95 duration-150">
                        <div className="whitespace-nowrap rounded-lg bg-gray-900/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white shadow-md border border-gray-800">
                          🌡️ {isHi ? "छत्ते का तापमान (Temperature)" : "Hive Temperature"}
                        </div>
                        <div className="ml-3 -mt-1 h-1.5 w-1.5 rotate-45 bg-gray-900/95" />
                      </div>
                    </div>

                    {/* 3. Humidity */}
                    <div
                      className="flex items-center justify-between py-1.5 px-2 hover:bg-blue-50/60 rounded-xl transition-colors group/hum relative cursor-help"
                      title={isHi ? "हवा में नमी (Humidity)" : "Hive Humidity"}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
                        <div className="w-5 h-5 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 border border-blue-100">
                          <Droplets size={12} />
                        </div>
                        <span>{isHi ? "नमी" : "Humidity"}</span>
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-gray-900">
                        {typeof hum === "number" ? Math.round(hum) : hum}%
                      </span>

                      {/* Tooltip */}
                      <div className="pointer-events-none absolute bottom-full left-4 mb-1 hidden group-hover/hum:flex flex-col items-start z-30 animate-in fade-in zoom-in-95 duration-150">
                        <div className="whitespace-nowrap rounded-lg bg-gray-900/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white shadow-md border border-gray-800">
                          💧 {isHi ? "हवा में नमी (Humidity)" : "Hive Humidity"}
                        </div>
                        <div className="ml-3 -mt-1 h-1.5 w-1.5 rotate-45 bg-gray-900/95" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick 1-Click Action Button */}
                <div className="mt-3.5">
                  {isReady ? (
                    <Link
                      href={`/dashboard/beekeeper/harvest?hive=${encodeURIComponent(hive.hiveCode)}`}
                      className="w-full bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white py-2.5 px-3 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center cursor-pointer"
                    >
                      <Droplets size={14} className="fill-white/30 shrink-0" />
                      <span>{isHi ? "🍯 शहद निकालें" : "Harvest Honey"}</span>
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard/beekeeper/iot"
                      className="w-full bg-gray-100 hover:bg-gray-200 active:scale-[0.98] text-gray-700 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center cursor-pointer"
                    >
                      <Cpu size={14} className="text-amber-700 shrink-0" />
                      <span>{isHi ? "सेंसर देखें" : "View Sensors"}</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Banner linking to full hive inventory */}
        {hives.length > 4 && (
          <div className="mt-4 pt-3.5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <span>
              {isHi
                ? `+${totalHives - 4} अन्य सक्रिय बक्से`
                : `+${totalHives - 4} more hives active`}
            </span>
            <Link
              href="/dashboard/beekeeper/hives"
              className="font-bold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 transition-colors cursor-pointer"
            >
              <Hexagon size={13} className="text-amber-700" />
              <span>{isHi ? `सभी ${totalHives} बक्से प्रबंधित करें` : `View & Manage All ${totalHives} Hives`}</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        )}
      </section>

      {/* ── Recent Honey Harvests (Simple Vernacular Receipt List) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
              <FileText size={18} className="text-amber-800" />
              <span>{isHi ? "ताज़ा शहद निकासी" : "Recent Harvest Records"}</span>
            </h2>
            <p className="text-xs text-gray-500">
              {isHi ? "ब्लॉकचेन पर सुरक्षित दर्ज किया गया शहद" : "Honey recorded and signed on blockchain"}
            </p>
          </div>
          <Link
            href="/dashboard/beekeeper/batches"
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
          >
            <span>{isHi ? "सभी देखें" : "See all"}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="space-y-2">
          {batches.slice(0, 3).map((b) => (
            <Link
              key={b.id || b.batchId}
              href={`/verify/${b.batchId}`}
              className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-200/80 hover:border-amber-400 hover:bg-amber-50/40 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Droplets size={18} className="fill-amber-500/20" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-gray-900">
                    {b.quantity || b.quantityKg || 18.5} kg · {b.honeyType || (isHi ? "शुद्ध शहद" : "Pure Honey")}
                  </h4>
                  <span className="text-xs text-gray-500 font-mono">
                    {b.batchId}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                  <CheckCircle2 size={13} />
                  <span>{isHi ? "दर्ज हुआ" : "Recorded"}</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

    </div>
  );
}
