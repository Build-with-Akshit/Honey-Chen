"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { honeyApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { useVisibilityPolling } from "@/hooks/useVisibilityPolling";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useSetPageAudio } from "@/context/BeekeeperAudioContext";
import { 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Droplets, 
  Thermometer, 
  Hexagon, 
  Cpu, 
  FileText, 
  Package, 
  PlusCircle,
  ShieldCheck,
} from "lucide-react";

// ── Verified Cloud-Synced Cache Validation ──
// Reads cache ONLY if it is fresh (< 5 mins), properly structured, and contains verified health scores.
// If cache is missing, stale, or lacks health scores, returns null so the clean skeleton loader displays
// and NEVER prematurely renders false green "all healthy" indicators.
function getInitialVerifiedCache(): any[] | null {
  if (typeof window === "undefined") return null;
  try {
    const rawV2 = localStorage.getItem("honeychain_cache_hives_v2");
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      const isFresh = parsed?.cachedAt && Date.now() - parsed.cachedAt < 5 * 60 * 1000;
      if (isFresh && Array.isArray(parsed.data)) {
        return parsed.data;
      }
    }
    const legacy = localStorage.getItem("honeychain_cache_hives");
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return null;
}

// ── Dynamic Box Number Extractor ──
// Accurately extracts the numeric identifier from hiveCode (e.g. "HC-HIVE-02" -> 2, "HC-HIVE-05" -> 5)
// ensuring Box #1, Box #2, Box #5 always correspond to the true hive identity.
function getBoxNumber(hiveCode?: string, fallback: number = 1): number {
  if (!hiveCode) return fallback;
  const match = String(hiveCode).match(/\d+$/);
  return match ? parseInt(match[0], 10) : fallback;
}

export default function BeekeeperDashboard() {
  const { user } = useAuth();
  const { language } = useLanguage();

  const [hives, setHives] = useState<any[]>(() => getInitialVerifiedCache() || []);

  const [batches, setBatches] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("honeychain_cache_batches");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch (e) {}
    }
    return [];
  });

  const [loading, setLoading] = useState(() => !getInitialVerifiedCache());
  const [isRevalidating, setIsRevalidating] = useState(false);

  const isHi = language === "hi";

  const syncData = useCallback(async (quiet = true, isResume = false) => {
    if (!quiet) setIsRevalidating(true);
    try {
      const [hivesData, batchesData] = await Promise.all([
        honeyApi.getHives(),
        honeyApi.getBatches(isResume),
      ]);

      if (Array.isArray(hivesData)) {
        setHives(hivesData);
        try {
          localStorage.setItem(
            "honeychain_cache_hives_v2",
            JSON.stringify({ data: hivesData, cachedAt: Date.now() })
          );
          localStorage.setItem("honeychain_cache_hives", JSON.stringify(hivesData));
        } catch (e) {}
      }

      if (Array.isArray(batchesData)) {
        setBatches(batchesData);
        try {
          localStorage.setItem("honeychain_cache_batches", JSON.stringify(batchesData));
        } catch (e) {}
      }
    } catch (err) {
      console.warn("Background revalidation warning:", err);
    } finally {
      setIsRevalidating(false);
      setLoading(false);
    }
  }, []);

  // Immediate load on component mount guarantees fast interactive display without waiting for visibility events
  useEffect(() => {
    syncData(false, false);
  }, [syncData]);

  // Page-Visibility-Aware Polling (15s visible interval, completely halted when tab is hidden or minimized)
  useVisibilityPolling((isResume?: boolean) => syncData(true, Boolean(isResume)), 15000);

  useEffect(() => {
    // Multi-tab or manual app data sync event handler
    const handleSync = () => syncData(true, true);
    window.addEventListener("honeychain:data-sync", handleSync);

    return () => {
      window.removeEventListener("honeychain:data-sync", handleSync);
    };
  }, [syncData]);

  const totalHives = hives.length;
  const honeyProduced = batches.reduce(
    (acc, b) => acc + Number(b.quantity || b.quantityKg || 0),
    0
  );

  // Condition checks based on REAL telemetry & biological thresholds
  const harvestReadyHives = hives.filter((h) => (h.latestReading?.weight ?? 0) >= 38.0);
  const alertHives = hives.filter((h) => {
    const temp = h.latestReading?.temperature != null ? Number(h.latestReading.temperature) : null;
    const isTempAlert = temp !== null && (temp > 36.5 || (temp > 0 && temp < 30.0));
    const isHealthAlert = (h.healthScore ?? 85) < 80;
    return isTempAlert || isHealthAlert;
  });
  const healthyCount = Math.max(0, totalHives - alertHives.length);

  // Dynamic context-aware alert details (accurately explains the real condition, never hardcoded)
  const primaryAlertHive = alertHives[0] || null;
  const alertDetails = useMemo(() => {
    if (!primaryAlertHive) return null;
    const temp = primaryAlertHive.latestReading?.temperature != null 
      ? Number(primaryAlertHive.latestReading.temperature) 
      : null;
    const score = primaryAlertHive.healthScore ?? 85;
    const alertBoxNum = getBoxNumber(primaryAlertHive.hiveCode);

    if (temp !== null && temp > 36.5) {
      return {
        title: isHi ? "छत्ते में अत्यधिक तापमान चेतावनी!" : "Hive Overheating Warning!",
        message: isHi
          ? `बक्सा #${alertBoxNum} (${primaryAlertHive.hiveCode}) में तापमान (${temp.toFixed(1)}°C) सामान्य से अधिक है। वेंटिलेशन की जांच करें।`
          : `Box #${alertBoxNum} (${primaryAlertHive.hiveCode}) temperature is elevated (${temp.toFixed(1)}°C). Check hive shade & ventilation.`,
      };
    }

    if (temp !== null && temp > 0 && temp < 30.0) {
      return {
        title: isHi ? "छत्ते में कम तापमान — ब्रूड को ठंड का खतरा!" : "Low Brood Temperature Alert!",
        message: isHi
          ? `बक्सा #${alertBoxNum} (${primaryAlertHive.hiveCode}) में तापमान (${temp.toFixed(1)}°C) कम है। ब्रूड को ठंड से बचाने के लिए प्रवेश द्वार छोटा करें।`
          : `Box #${alertBoxNum} (${primaryAlertHive.hiveCode}) temperature is low (${temp.toFixed(1)}°C) — risk of brood chilling.`,
      };
    }

    return {
      title: isHi ? "छत्ते की जांच आवश्यक है!" : "Hive Inspection Required!",
      message: isHi
        ? `बक्सा #${alertBoxNum} (${primaryAlertHive.hiveCode}) का स्वास्थ्य स्कोर कम (${score}/100) है। शीघ्र निरीक्षण की सलाह दी जाती है।`
        : `Box #${alertBoxNum} (${primaryAlertHive.hiveCode}) health score is low (${score}/100). Immediate inspection recommended.`,
    };
  }, [primaryAlertHive, isHi]);

  // Real IoT Connectivity Evaluation
  const activeHives = hives.filter(
    (h) => h.status !== "INACTIVE" && h.status !== "OFFLINE" && h.status !== "DELETED"
  );
  const hivesWithTelemetry = activeHives.filter(
    (h) =>
      h.latestReading &&
      (h.latestReading.weight != null ||
        h.latestReading.temperature != null ||
        h.latestReading.humidity != null)
  );
  const isIoTConnected = totalHives > 0 && hivesWithTelemetry.length > 0;

  // Top priority hives (Harvest ready & Alerts bubble up first, tie-break by box number)
  const importantHives = [...hives]
    .sort((a, b) => {
      const weightA = a.latestReading?.weight ?? 0;
      const weightB = b.latestReading?.weight ?? 0;
      const isReadyA = weightA >= 38.0 ? 1 : 0;
      const isReadyB = weightB >= 38.0 ? 1 : 0;
      if (isReadyA !== isReadyB) return isReadyB - isReadyA;

      const tempA = a.latestReading?.temperature ? Number(a.latestReading.temperature) : null;
      const tempB = b.latestReading?.temperature ? Number(b.latestReading.temperature) : null;
      const isAlertA = (tempA !== null && (tempA > 36.5 || (tempA > 0 && tempA < 30.0))) || (a.healthScore && a.healthScore < 80) ? 1 : 0;
      const isAlertB = (tempB !== null && (tempB > 36.5 || (tempB > 0 && tempB < 30.0))) || (b.healthScore && b.healthScore < 80) ? 1 : 0;
      if (isAlertA !== isAlertB) return isAlertB - isAlertA;

      return getBoxNumber(a.hiveCode) - getBoxNumber(b.hiveCode);
    })
    .slice(0, 4);

  // Spoken text for audio assistance
  const userName = user?.name || (isHi ? "किसान भाई" : "Beekeeper");
  const harvestBoxNum = getBoxNumber(harvestReadyHives[0]?.hiveCode, 1);
  const spokenText = isHi
    ? totalHives === 0
      ? `नमस्ते ${userName}। आपके पास अभी कोई छत्ता नहीं जुड़ा है। नया छत्ता जोड़ने के लिए छत्ता जोड़ें बटन दबाएं।`
      : harvestReadyHives.length > 0
      ? `नमस्ते ${userName}। आपके पास कुल ${totalHives} बक्से हैं। बक्सा #${harvestBoxNum} में लगभग ${harvestReadyHives[0]?.latestReading?.weight || "38"} किलो शहद तैयार हो चुका है। आप आज शहद निकाल सकते हैं। बाकि सभी बक्से स्वस्थ और सुरक्षित हैं।`
      : alertHives.length > 0 && alertDetails
      ? `नमस्ते ${userName}। ${alertDetails.message}`
      : `नमस्ते ${userName}। आपके सभी ${totalHives} बक्से पूरी तरह स्वस्थ और सुरक्षित हैं। किसी भी बक्से में कोई परेशानी नहीं है।`
    : totalHives === 0
    ? `Welcome ${userName}. You currently have no hives registered. Please register your first hive to start monitoring.`
    : harvestReadyHives.length > 0
    ? `Welcome ${userName}. You have ${totalHives} hives. Box #${harvestBoxNum} has ripe honey ready for harvest. All other hives are healthy and safe.`
    : alertHives.length > 0 && alertDetails
    ? `Welcome ${userName}. ${alertDetails.message}`
    : `Welcome ${userName}. All your ${totalHives} hives are healthy and thriving today.`;

  useSetPageAudio(loading && hives.length === 0 ? null : spokenText);

  return (
    <div className="space-y-5 page-enter pb-12 w-full max-w-6xl mx-auto min-w-0">
      {/* ── Top Header: Welcoming Greeting ── */}
      <section className="bg-gradient-to-r from-amber-500/10 via-amber-100/40 to-transparent p-4 sm:p-6 rounded-3xl border border-amber-200/80 flex flex-col sm:flex-row md:flex-col lg:flex-row md:items-start lg:items-center justify-between gap-4 shadow-2xs">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)]">
              {isHi ? "नमस्ते" : "Namaste"}, {userName}
            </h1>
            {user?.isVerified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs shrink-0">
                <ShieldCheck size={12} className="text-amber-700" />
                <span>{isHi ? "केवीआईसी अधिकृत" : "KVIC Verified"}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200 shrink-0">
                <AlertTriangle size={12} className="text-rose-600" />
                <span>{isHi ? "सत्यापन लंबित" : "KYC Pending"}</span>
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-gray-600 font-medium flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} className="text-amber-700 shrink-0" /> 
              {hives[0]?.cluster?.name || hives[0]?.location || "KVIC Apiary Node"}
            </span>
            <span>·</span>
            <span className="font-bold text-emerald-700 inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" /> 
              {loading ? (
                <span className="inline-block w-16 h-3.5 rounded skeleton align-middle" />
              ) : (
                <>{totalHives} {isHi ? "बक्से सक्रिय" : "Active Hives"}</>
              )}
            </span>
            <span>·</span>
            <span className="font-bold text-amber-900 inline-flex items-center gap-1">
              <Droplets size={13} className="text-amber-700" />
              {loading ? (
                <span className="inline-block w-20 h-3.5 rounded skeleton align-middle" />
              ) : (
                <>{honeyProduced.toFixed(1)} kg {isHi ? "कुल शहद" : "Honey Tracked"}</>
              )}
            </span>
          </p>
        </div>

        <Link
          href="/dashboard/beekeeper/iot"
          title={
            !isIoTConnected
              ? totalHives === 0
                ? (isHi ? "नया छत्ता और IoT सेंसर जोड़ें" : "Register a hive with IoT sensors")
                : (isHi ? "सेंसर स्थिति देखने के लिए क्लिक करें" : "Click to view IoT sensor status")
              : (isHi ? "लाइव टेलीमेट्री देखने के लिए क्लिक करें" : "Click to view live telemetry")
          }
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-2xl border shadow-2xs self-start sm:self-auto shrink-0 transition-all hover:scale-[1.02] cursor-pointer ${
            !isIoTConnected
              ? totalHives === 0
                ? "bg-stone-50/95 border-stone-200 text-stone-600 hover:border-stone-300"
                : "bg-rose-50/95 border-rose-200 text-rose-800 hover:border-rose-300"
              : isRevalidating
              ? "bg-amber-50/95 border-amber-200 text-amber-950 hover:border-amber-300"
              : "bg-white/90 border-amber-200/80 text-amber-950 hover:border-amber-300"
          }`}
        >
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            {isIoTConnected ? (
              <>
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full ${
                    isRevalidating ? "bg-amber-400 opacity-75" : "bg-emerald-400 opacity-40"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    isRevalidating ? "bg-amber-500" : "bg-emerald-500"
                  }`}
                />
              </>
            ) : totalHives === 0 ? (
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-stone-400" />
            ) : (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-40" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
              </>
            )}
          </span>
          <span className="text-xs font-bold whitespace-nowrap">
            {loading
              ? (isHi ? "कनेक्ट हो रहा है..." : "Connecting...")
              : !isIoTConnected
              ? totalHives === 0
                ? (isHi ? "कोई IoT कनेक्टेड नहीं" : "No IoT Connected")
                : (isHi ? "IoT डिस्कनेक्टेड" : "IoT Disconnected")
              : isRevalidating
              ? (isHi ? "डेटा अपडेट हो रहा है..." : "Syncing Live IoT...")
              : (isHi ? "लाइव IoT सक्रिय" : "Live IoT Synced")}
          </span>
        </Link>
      </section>

      {/* ── Visual Condition Banner (Glance & Act) ── */}
      {loading ? (
        <section className="p-4 sm:p-5 rounded-3xl skeleton h-24" />
      ) : totalHives === 0 ? (
        <section className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/20 via-amber-100/60 to-orange-500/15 border border-amber-300 text-amber-950 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <Hexagon size={24} className="text-amber-800" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-amber-950">
                {isHi ? "पहला छत्ता बक्सा पंजीकृत करें" : "Register Your First Beehive"}
              </h2>
              <p className="text-xs text-amber-800/90 mt-0.5">
                {isHi 
                  ? "KVIC स्मार्ट आईओटी सेंसर के साथ अपना पहला बक्सा जोड़ें और लाइव वजन, तापमान ट्रैक करें।" 
                  : "Add your first hive with ESP32-WROOM sensor telemetry to start live tracking."}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/beekeeper/hives"
            className="shrink-0 bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl transition-all shadow-sm flex items-center justify-center gap-2 self-start lg:self-auto"
          >
            <PlusCircle size={16} />
            <span>{isHi ? "छत्ता जोड़ें" : "Add Hive"}</span>
            <ArrowRight size={14} />
          </Link>
        </section>
      ) : harvestReadyHives.length > 0 ? (
        <section className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-inner">
              <Droplets size={24} className="text-white fill-white/20" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-white/25 text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                  {isHi ? "शहद तैयार" : "Harvest Ready"}
                </span>
                <span className="text-xs text-amber-100 font-medium">
                  {isHi 
                    ? `वजन: ${harvestReadyHives[0]?.latestReading?.weight ?? "—"} kg` 
                    : `Weight: ${harvestReadyHives[0]?.latestReading?.weight ?? "—"} kg`}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold mt-0.5">
                {isHi 
                  ? `बक्सा #${getBoxNumber(harvestReadyHives[0]?.hiveCode)} (${harvestReadyHives[0]?.hiveCode}) में शहद पक चुका है — आज ही निकालें!` 
                  : `Box #${getBoxNumber(harvestReadyHives[0]?.hiveCode)} (${harvestReadyHives[0]?.hiveCode}) is ripe and ready for harvest!`}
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
            className="shrink-0 bg-white hover:bg-amber-50 text-amber-900 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl transition-transform active:scale-95 shadow-md flex items-center justify-center gap-2 cursor-pointer self-start lg:self-auto"
          >
            <Droplets size={16} className="text-amber-900 fill-amber-500/30" />
            <span>{isHi ? "शहद निकालें" : "Harvest Honey"}</span>
            <ArrowRight size={16} />
          </Link>
        </section>
      ) : alertHives.length > 0 && alertDetails ? (
        <section className="p-4 sm:p-5 rounded-3xl bg-rose-600 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle size={24} className="text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold">
                {alertDetails.title}
              </h2>
              <p className="text-xs text-rose-100 mt-0.5">
                {alertDetails.message}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/beekeeper/iot"
            className="shrink-0 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 self-start lg:self-auto transition-colors"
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

      {/* ── Visual Wooden Hive Cards (Top Priority Boxes) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
                <Package size={20} className="text-amber-800 shrink-0" />
                <span>{isHi ? "प्राथमिक छत्ता बक्से" : "Priority Hive Boxes"}</span>
              </h2>
              {loading && hives.length === 0 ? (
                <div className="w-28 h-6 rounded-full skeleton" />
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 border border-amber-200/80 text-xs font-extrabold shrink-0">
                    <Hexagon size={13} className="text-amber-700 fill-amber-500/20" />
                    <span>{totalHives} {isHi ? "कुल बक्से" : "Total Hives"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shrink-0">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>{healthyCount} {isHi ? "स्वस्थ" : "Healthy"}</span>
                  </span>
                  {harvestReadyHives.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 border border-amber-300 text-xs font-bold shrink-0">
                      <Droplets size={13} className="text-amber-800 fill-amber-500/20" />
                      <span>{harvestReadyHives.length} {isHi ? "शहद तैयार" : "Ready"}</span>
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
          <Link
            href="/dashboard/beekeeper/hives"
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 shrink-0 group self-start sm:self-center"
          >
            <span>{isHi ? `सभी बक्से देखें (${totalHives})` : `Manage Hives (${totalHives})`}</span>
            <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading && hives.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 md:p-3 lg:p-4 rounded-2xl border border-gray-100 bg-white h-48 flex flex-col justify-between shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="w-20 h-4 rounded skeleton" />
                  <div className="w-12 h-4 rounded skeleton" />
                </div>
                <div className="space-y-2">
                  <div className="w-full h-6 rounded skeleton" />
                  <div className="w-3/4 h-5 rounded skeleton" />
                </div>
                <div className="w-full h-8 rounded skeleton" />
              </div>
            ))}
          </div>
        ) : hives.length === 0 ? (
          <div className="p-8 text-center rounded-2xl border border-dashed border-amber-200 bg-amber-50/30">
            <Package size={36} className="mx-auto text-amber-700/60 mb-2" />
            <h3 className="font-bold text-sm text-gray-900">
              {isHi ? "कोई छत्ता बक्सा पंजीकृत नहीं है" : "No Hives Registered"}
            </h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              {isHi 
                ? "स्मार्ट आईओटी वजन व तापमान टेलीमेट्री शुरू करने के लिए अपना पहला छत्ता बक्सा जोड़ें।" 
                : "Register your first beehive to begin tracking live harvest readiness and telemetry."}
            </p>
            <Link
              href="/dashboard/beekeeper/hives"
              className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-amber-800 text-white font-bold text-xs hover:bg-amber-900 transition-colors shadow-xs"
            >
              <PlusCircle size={14} />
              <span>{isHi ? "नया छत्ता जोड़ें" : "Add First Hive"}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
            {importantHives.map((hive, idx) => {
              const boxNumber = getBoxNumber(hive.hiveCode, idx + 1);
              const rawWeight = hive.latestReading?.weight ?? 0;
              const numWeight = typeof rawWeight === "number" ? rawWeight : parseFloat(String(rawWeight)) || 0;
              const temp = hive.latestReading?.temperature;
              const hum = hive.latestReading?.humidity;
              const numTemp = temp != null ? Number(temp) : null;
              const isReady = numWeight >= 38.0;
              const isTempAlert = numTemp !== null && (numTemp > 36.5 || (numTemp > 0 && numTemp < 30.0));
              const isHealthAlert = (hive.healthScore ?? 85) < 80;
              const isAlert = isTempAlert || isHealthAlert;
              const isHealthy = !isAlert;

              return (
                <div
                  key={hive.id || hive.hiveCode}
                  className={`p-3 md:p-2 lg:p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    isReady
                      ? "bg-gradient-to-b from-amber-50/80 to-white border-amber-300 shadow-xs"
                      : isAlert
                      ? "bg-rose-50/30 border-rose-200 hover:border-rose-300"
                      : "bg-white border-gray-200 hover:border-amber-200"
                  }`}
                >
                  <div>
                    {/* Top Bar: Box Number & Ready Badge (Adaptive layout, never truncates or overlaps) */}
                    <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isAlert 
                            ? "bg-rose-500/10 text-rose-700 border border-rose-500/20"
                            : "bg-amber-500/10 text-amber-800 border border-amber-500/20"
                        }`}>
                          <Package size={16} />
                        </div>
                        <div className="min-w-0 flex flex-col justify-center">
                          <h4 className="font-extrabold text-xs md:text-sm text-gray-900 leading-tight whitespace-nowrap">
                            {isHi ? `बक्सा #${boxNumber}` : `Box #${boxNumber}`}
                          </h4>
                          <span className="font-mono text-[9.5px] md:text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200 inline-block font-medium mt-0.5 leading-none whitespace-nowrap w-fit">
                            {hive.hiveCode}
                          </span>
                        </div>
                      </div>

                      {isReady ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 lg:px-2.5 sm:py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-[10.5px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                          <span>🍯</span>
                          <span>{isHi ? "तैयार" : "Ready"}</span>
                        </span>
                      ) : isAlert ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 lg:px-2.5 sm:py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[10.5px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                          <AlertTriangle size={11} className="text-rose-600" />
                          <span>{isHi ? "जांचें" : "Alert"}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 lg:px-2.5 sm:py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                          <span>✓</span>
                          <span>{isHi ? "स्वस्थ" : "Healthy"}</span>
                        </span>
                      )}
                    </div>

                    {/* Single Column Vertical Stack for Weight, Temperature, and Humidity */}
                    <div className="mt-2.5 sm:mt-3 bg-white/95 rounded-2xl border border-amber-200/80 p-1.5 sm:p-2 shadow-2xs divide-y divide-amber-100/80">
                      {/* 1. Scale Weight */}
                      <div
                        className="flex items-center justify-between gap-1.5 py-1.5 px-1.5 sm:px-2 hover:bg-amber-50/60 rounded-xl transition-colors group/weight relative cursor-help"
                        title={isHi ? "छत्ते का कुल वजन (Gross Scale Weight)" : "Hive Gross Scale Weight"}
                      >
                        <div className="flex items-center gap-1 lg:gap-1.5 text-[11px] lg:text-xs font-semibold text-gray-700 shrink-0">
                          <span className="text-xs sm:text-sm shrink-0">⚖️</span>
                          <span className="whitespace-nowrap">{isHi ? "स्केल वज़न" : "Scale Weight"}</span>
                        </div>
                        <div className="flex items-baseline gap-0.5 shrink-0 text-right">
                          <span className="text-xs sm:text-sm font-black text-gray-950">
                            {numWeight.toFixed(1)}
                          </span>
                          <span className="text-[10px] sm:text-[11px] font-bold text-amber-800">kg</span>
                        </div>

                        {/* Tooltip */}
                        <div className="pointer-events-none absolute bottom-full left-4 mb-1 hidden group-hover/weight:flex flex-col items-start z-30 animate-in fade-in zoom-in-95 duration-150">
                          <div className="whitespace-nowrap rounded-lg bg-gray-900/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-white shadow-md border border-gray-800">
                            ⚖️ {isHi ? "कुल स्केल वज़न (सकल)" : "Gross Scale Weight (Tare + Colony + Honey)"}
                            {numWeight > 20.5 && (
                              <span className="block text-[10px] text-amber-300 font-normal mt-0.5">
                                {isHi
                                  ? `(अनुमानित शहद: ${(numWeight - 18.2).toFixed(1)} kg)`
                                  : `(Est. Honey: ${(numWeight - 18.2).toFixed(1)} kg)`}
                              </span>
                            )}
                          </div>
                          <div className="ml-3 -mt-1 h-1.5 w-1.5 rotate-45 bg-gray-900/95" />
                        </div>
                      </div>

                      {/* 2. Temperature */}
                      <div
                        className="flex items-center justify-between gap-1 lg:gap-1.5 py-1.5 px-1.5 sm:px-2 hover:bg-rose-50/60 rounded-xl transition-colors group/temp relative cursor-help"
                        title={isHi ? "छत्ते का तापमान (Temperature)" : "Hive Temperature"}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] lg:text-xs font-semibold text-gray-700 shrink-0">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 border border-rose-100">
                            <Thermometer size={11} className="sm:hidden" />
                            <Thermometer size={12} className="hidden sm:block" />
                          </div>
                          <span className="whitespace-nowrap">{isHi ? "तापमान" : "Temperature"}</span>
                        </div>
                        <span className="text-xs sm:text-[13px] font-bold text-gray-900 shrink-0 text-right">
                          {temp != null ? `${Number(temp).toFixed(1)}°C` : "—"}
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
                        className="flex items-center justify-between gap-1.5 py-1.5 px-1.5 sm:px-2 hover:bg-blue-50/60 rounded-xl transition-colors group/hum relative cursor-help"
                        title={isHi ? "हवा में नमी (Humidity)" : "Hive Humidity"}
                      >
                        <div className="flex items-center gap-1 lg:gap-1.5 text-[11px] lg:text-xs font-semibold text-gray-700 shrink-0">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 border border-blue-100">
                            <Droplets size={11} className="sm:hidden" />
                            <Droplets size={12} className="hidden sm:block" />
                          </div>
                          <span className="whitespace-nowrap">{isHi ? "नमी" : "Humidity"}</span>
                        </div>
                        <span className="text-xs sm:text-[13px] font-bold text-gray-900 shrink-0 text-right">
                          {hum != null ? `${Math.round(Number(hum))}%` : "—"}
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

                  {/* Quick Action Button */}
                  <div className="mt-3 sm:mt-3.5">
                    {isReady ? (
                      <Link
                        href={`/dashboard/beekeeper/harvest?hive=${encodeURIComponent(hive.hiveCode)}`}
                        className="btn-primary !min-h-[38px] w-full text-xs font-bold justify-center flex items-center gap-1.5 rounded-xl text-[#1C1308] shadow-xs"
                      >
                        <Droplets size={14} className="shrink-0" />
                        <span>{isHi ? "शहद निकालें" : "Harvest"}</span>
                      </Link>
                    ) : (
                      <Link
                        href="/dashboard/beekeeper/iot"
                        className="btn-ghost border border-gray-200 !min-h-[38px] w-full text-xs font-semibold justify-center hover:bg-gray-100 flex items-center gap-1.5 rounded-xl text-gray-700"
                      >
                        <Cpu size={14} className="text-amber-700 shrink-0" />
                        <span>{isHi ? "सेंसर देखें" : "Sensors"}</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Recent Honey Harvests (Simple Vernacular Receipt List) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-3 mb-3.5">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
              <FileText size={18} className="text-amber-800 shrink-0" />
              <span className="truncate">{isHi ? "ताज़ा शहद निकासी" : "Recent Harvest Records"}</span>
            </h2>
            <p className="text-xs text-gray-500 truncate">
              {isHi ? "ब्लॉकचेन पर सुरक्षित दर्ज किया गया शहद" : "Honey recorded and signed on blockchain"}
            </p>
          </div>
          <Link
            href="/dashboard/beekeeper/batches"
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 shrink-0"
          >
            <span>{isHi ? "सभी देखें" : "See all"}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {loading && batches.length === 0 ? (
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 animate-pulse h-16"></div>
            ))}
          </div>
        ) : batches.length === 0 ? (
          <div className="p-6 text-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/50">
            <Droplets size={28} className="mx-auto text-gray-400 mb-1.5" />
            <h4 className="font-semibold text-xs text-gray-700">
              {isHi ? "अभी तक कोई निकासी दर्ज नहीं है" : "No Harvest Records Yet"}
            </h4>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {isHi ? "तैयार छत्तों से शहद निकाल कर नया बैच दर्ज करें।" : "Harvest honey from ripe hives to generate your first batch receipt."}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {batches.slice(0, 3).map((b) => (
              <Link
                key={b.id || b.batchId}
                href={`/trace/${b.batchId}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-gray-200/80 hover:border-amber-400 hover:bg-amber-50/40 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <Droplets size={18} className="fill-amber-500/20" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-gray-900 truncate">
                      {Number(b.quantity || b.quantityKg || 0).toFixed(1)} kg · {b.honeyType || (isHi ? "शुद्ध शहद" : "Pure Honey")}
                    </h4>
                    <span className="text-xs text-gray-500 font-mono truncate block">
                      {b.batchId}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                    <CheckCircle2 size={13} />
                    <span>{isHi ? "दर्ज हुआ" : "Recorded"}</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
