"use client";

import { useState, useEffect, useRef } from "react";
import { honeyApi } from "@/lib/api";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import {
  MapPin,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Radio,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";

// Regional Apiary Cluster Type (Synced with Cloud Database)
interface ApiCluster {
  id: number;
  name: string;
  district: string;
  state: string;
  latitude?: number;
  longitude?: number;
  defaultLat?: number;
  defaultLng?: number;
  totalHives?: number;
  totalBeekeepers?: number;
  agroClimaticZone?: string;
  sectors?: string[];
  floralSources?: string[];
  beeSpecies?: Array<{ value: string; label: string }>;
  frameSpecs?: string[];
}

const HIVE_CODE_REGEX = /^HC-HIVE-\d{2,4}$/;

export default function BeekeeperHivesPage() {
  const { language } = useLanguage();
  const isHi = language === "hi";

  const [hives, setHives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const addModalRef = useRef<HTMLDivElement>(null);
  const hiveCodeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showAddModal) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (addModalRef.current) {
          addModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        if (hiveCodeInputRef.current) {
          hiveCodeInputRef.current.focus();
        }
      }, 80);

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setShowAddModal(false);
        }
      };
      window.addEventListener("keydown", onKeyDown);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", onKeyDown);
      };
    }
  }, [showAddModal]);

  // Clusters State (Live from Supabase / PostgreSQL)
  const [clusters, setClusters] = useState<ApiCluster[]>([]);
  const [clustersLoading, setClustersLoading] = useState(true);

  // Dynamic Apiary Sectors, Flora and Bee Species (Live from PostgreSQL / KVIC Master Cloud Registry)
  const [availableSectors, setAvailableSectors] = useState<string[]>([]);
  const [availableFlora, setAvailableFlora] = useState<string[]>([]);
  const [availableSpecies, setAvailableSpecies] = useState<Array<{ value: string; label: string }>>([]);
  const [availableFrameSpecs, setAvailableFrameSpecs] = useState<string[]>([]);
  const [activeAgroZone, setActiveAgroZone] = useState<string>("");

  // Form State
  const [newHiveCode, setNewHiveCode] = useState("");
  const [selectedClusterId, setSelectedClusterId] = useState<number>(1);
  const [selectedSector, setSelectedSector] = useState<string>("");
  const [isCustomSector, setIsCustomSector] = useState(false);
  const [customSectorName, setCustomSectorName] = useState("");
  const [newFlower, setNewFlower] = useState<string>("");
  const [newColonyType, setNewColonyType] = useState<string>("");
  const [newFrameSpec, setNewFrameSpec] = useState<string>("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // GPS State (Live Hardware / Satellite Fix)
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>("");
  const [isLiveGps, setIsLiveGps] = useState(false);

  // Hive Harvest Readiness Filter (All vs Ready vs Maturing)
  const [filterStatus, setFilterStatus] = useState<"all" | "ready" | "maturing">("all");

  const readyHivesCount = hives.filter((h) => (h.latestReading?.weight ?? 0) >= 38.0).length;
  const maturingHivesCount = Math.max(0, hives.length - readyHivesCount);

  const filteredHives = hives.filter((h) => {
    const isReady = (h.latestReading?.weight ?? 0) >= 38.0;
    if (filterStatus === "ready") return isReady;
    if (filterStatus === "maturing") return !isReady;
    return true;
  });

  const isHiveCodeValid = HIVE_CODE_REGEX.test(newHiveCode.trim().toUpperCase());

  const loadHives = (isBackground = false) => {
    if (!isBackground) setLoading(true);
    honeyApi
      .getHives()
      .then((data) => {
        if (Array.isArray(data)) {
          setHives(data);
          try {
            localStorage.setItem("honeychain_cache_hives", JSON.stringify(data));
          } catch (e) { }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const syncClusterAgroMetadata = (targetClusterId: number, clusterList = clusters) => {
    const cluster = clusterList.find((c) => c.id === Number(targetClusterId)) || (clusterList.length > 0 ? clusterList[0] : null);

    if (cluster) {
      if (cluster.sectors?.length) {
        setAvailableSectors(cluster.sectors);
        setSelectedSector((prev) => (prev && cluster.sectors?.includes(prev) ? prev : cluster.sectors![0]));
      }
      if (cluster.floralSources?.length) {
        setAvailableFlora(cluster.floralSources);
        setNewFlower((prev) => (prev && cluster.floralSources?.includes(prev) ? prev : cluster.floralSources![0]));
      }
      if (cluster.beeSpecies?.length) {
        setAvailableSpecies(cluster.beeSpecies);
        setNewColonyType((prev) => (prev && cluster.beeSpecies?.some((s) => s.value === prev) ? prev : cluster.beeSpecies![0].value));
      }
      if (cluster.frameSpecs?.length) {
        setAvailableFrameSpecs(cluster.frameSpecs);
        setNewFrameSpec((prev) => (prev && cluster.frameSpecs?.includes(prev) ? prev : cluster.frameSpecs![0]));
      }
      if (cluster.agroClimaticZone) {
        setActiveAgroZone(cluster.agroClimaticZone);
      }
    }

    honeyApi
      .getHiveMetadata(targetClusterId)
      .then((res) => {
        if (res?.data) {
          const meta = res.data;
          if (meta.sectors?.length) {
            setAvailableSectors(meta.sectors);
            setSelectedSector((prev) => (prev && meta.sectors.includes(prev) ? prev : meta.sectors[0]));
          }
          if (meta.floralSources?.length) {
            setAvailableFlora(meta.floralSources);
            setNewFlower((prev) => (prev && meta.floralSources.includes(prev) ? prev : meta.floralSources[0]));
          }
          if (meta.beeSpecies?.length) {
            setAvailableSpecies(meta.beeSpecies);
            setNewColonyType((prev) => (prev && meta.beeSpecies.some((s) => s.value === prev) ? prev : meta.beeSpecies[0].value));
          }
          if (meta.frameSpecs?.length) {
            setAvailableFrameSpecs(meta.frameSpecs);
            setNewFrameSpec((prev) => (prev && meta.frameSpecs.includes(prev) ? prev : meta.frameSpecs[0]));
          }
          if (meta.agroClimaticZone) {
            setActiveAgroZone(meta.agroClimaticZone);
          }
        }
      })
      .catch((err) => console.warn("Live metadata sync fallback:", err));
  };

  const loadClusters = () => {
    honeyApi
      .getClusters()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setClusters(data);
          try {
            localStorage.setItem("honeychain_cache_clusters", JSON.stringify(data));
          } catch (e) { }
          syncClusterAgroMetadata(selectedClusterId || data[0].id, data);
        }
      })
      .catch((err) => console.error("Failed to load clusters:", err))
      .finally(() => setClustersLoading(false));
  };

  useEffect(() => {
    // 1. Instant Cache Hydration (0ms render)
    try {
      const cached = localStorage.getItem("honeychain_cache_hives");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setHives(parsed);
          setLoading(false);
        }
      }
      const cachedClusters = localStorage.getItem("honeychain_cache_clusters");
      if (cachedClusters) {
        const parsedClusters = JSON.parse(cachedClusters);
        if (Array.isArray(parsedClusters) && parsedClusters.length > 0) {
          setClusters(parsedClusters);
          setClustersLoading(false);
        }
      }
    } catch (e) { }

    // 2. Fetch immediately from Cloud Database
    loadHives(true);
    loadClusters();

    // 3. Real-time polling & multi-tab/event sync
    const interval = setInterval(() => {
      loadHives(true);
    }, 4000);
    const handleSync = () => {
      loadHives(true);
      loadClusters();
    };
    window.addEventListener("focus", handleSync);
    window.addEventListener("honeychain:data-sync", handleSync);
    document.addEventListener("visibilitychange", handleSync);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("honeychain:data-sync", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
    };
  }, []);

  const requestLiveGps = (activeCluster?: ApiCluster | null) => {
    const currentCluster =
      activeCluster ||
      clusters.find((c) => c.id === Number(selectedClusterId)) ||
      (clusters.length > 0 ? clusters[0] : null);

    const fallbackLat = currentCluster?.latitude ?? currentCluster?.defaultLat ?? 28.9931;
    const fallbackLng = currentCluster?.longitude ?? currentCluster?.defaultLng ?? 77.0151;
    const clusterTitle = currentCluster ? `${currentCluster.name}` : "Cluster Reference";

    setGpsDetecting(true);
    setGpsStatus(
      isHi
        ? "लाइव लोकेशन प्राप्त कर रहे हैं..."
        : "Fetching live location..."
    );

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          const accuracy = Math.round(pos.coords.accuracy || 5);
          setGpsCoords({ lat, lng });
          setIsLiveGps(true);
          setGpsDetecting(false);
          setGpsStatus(
            isHi
              ? `${lat}° N, ${lng}° E (डिवाइस GPS accuracy ± ${accuracy}m)`
              : `${lat}° N, ${lng}° E (Device GPS accuracy ± ${accuracy}m)`
          );
        },
        (err) => {
          console.warn("Live GPS unavailable, using database cluster reference:", err.message);
          setIsLiveGps(false);
          setGpsCoords({ lat: fallbackLat, lng: fallbackLng });
          setGpsDetecting(false);
          setGpsStatus(
            isHi
              ? `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} संदर्भ)`
              : `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} Reference)`
          );
        },
        { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 }
      );
    } else {
      setIsLiveGps(false);
      setGpsCoords({ lat: fallbackLat, lng: fallbackLng });
      setGpsDetecting(false);
      setGpsStatus(
        isHi
          ? `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} संदर्भ)`
          : `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} Reference)`
      );
    }
  };

  const openRegistrationModal = () => {
    const nextSeq = String(hives.length + 1).padStart(2, "0");
    setNewHiveCode(`HC-HIVE-${nextSeq}`);

    // Resolve initial cluster from real database clusters
    const initCluster = clusters.length > 0 ? clusters[0] : null;
    const initClusterId = initCluster ? initCluster.id : 1;
    setSelectedClusterId(initClusterId);
    setIsCustomSector(false);
    setCustomSectorName("");
    setFormError("");

    syncClusterAgroMetadata(initClusterId, clusters);

    const fallbackLat = initCluster?.latitude ?? initCluster?.defaultLat ?? 28.9931;
    const fallbackLng = initCluster?.longitude ?? initCluster?.defaultLng ?? 77.0151;
    const clusterTitle = initCluster ? `${initCluster.name} (${initCluster.district})` : "Cluster Reference";

    setGpsCoords({ lat: fallbackLat, lng: fallbackLng });
    setIsLiveGps(false);
    setGpsStatus(
      isHi
        ? `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} संदर्भ)`
        : `${fallbackLat}° N, ${fallbackLng}° E (${clusterTitle} Reference)`
    );

    setShowAddModal(true);

    // Auto-detect live GPS immediately from user's device/browser
    requestLiveGps(initCluster);
  };

  const handleClusterSelect = (clusterIdNum: number) => {
    setSelectedClusterId(clusterIdNum);
    setIsCustomSector(false);
    setCustomSectorName("");
    syncClusterAgroMetadata(clusterIdNum, clusters);

    // If not locked to live GPS, update the fallback coordinates to match the newly selected cluster from the DB!
    if (!isLiveGps) {
      const selected = clusters.find((c) => c.id === clusterIdNum);
      if (selected) {
        const lat = selected.latitude ?? selected.defaultLat ?? 28.9931;
        const lng = selected.longitude ?? selected.defaultLng ?? 77.0151;
        setGpsCoords({ lat, lng });
        setGpsStatus(
          isHi
            ? `${lat}° N, ${lng}° E (${selected.name} संदर्भ)`
            : `${lat}° N, ${lng}° E (${selected.name} Reference)`
        );
      }
    }
  };

  const handleAddHive = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const cleaned = newHiveCode.trim().toUpperCase();

    if (!HIVE_CODE_REGEX.test(cleaned)) {
      setFormError(
        isHi
          ? "कृपया मान्य KVIC कोड प्रारूप दर्ज करें: HC-HIVE-XX (उदा. HC-HIVE-08)"
          : "Please enter a valid KVIC standard format: HC-HIVE-XX (e.g. HC-HIVE-08)"
      );
      return;
    }

    setSubmitting(true);
    const cluster = clusters.find((c) => c.id === Number(selectedClusterId)) || (clusters.length > 0 ? clusters[0] : null);
    const clusterName = cluster ? `${cluster.name}, ${cluster.district} (${cluster.state})` : "Apiary Field";
    const resolvedSector = isCustomSector && customSectorName.trim()
      ? customSectorName.trim()
      : selectedSector || "Central Apiary Node";
    const fullLocation = `${clusterName} • ${resolvedSector}`;

    const lat = gpsCoords?.lat ?? cluster?.latitude ?? cluster?.defaultLat ?? 28.9931;
    const lng = gpsCoords?.lng ?? cluster?.longitude ?? cluster?.defaultLng ?? 77.0151;

    try {
      await honeyApi.createHive({
        hiveCode: cleaned,
        location: fullLocation,
        clusterId: cluster?.id ?? 1,
        flowerSource: newFlower,
        colonyType: newColonyType,
        latitude: lat,
        longitude: lng,
      });
      setShowAddModal(false);
      setFormError("");
      loadHives();
      if (typeof window !== "undefined") {
        localStorage.setItem("honeychain_active_hive", cleaned);
        window.dispatchEvent(new CustomEvent("honeychain:data-sync"));
        window.dispatchEvent(
          new CustomEvent("honeychain:active-hive-change", { detail: { hiveCode: cleaned } })
        );
      }
    } catch (err: any) {
      setFormError(err.message || "Failed to register hive");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHive = async (id: number, code: string) => {
    if (!confirm(`Are you sure you want to remove ${code} from your apiary?`)) return;
    try {
      await honeyApi.deleteHive(id);
      // Immediately purge from local state & cache
      setHives((prev) => {
        const next = prev.filter((h) => h.id !== id && h.hiveCode !== code);
        try {
          localStorage.setItem("honeychain_cache_hives", JSON.stringify(next));
        } catch (e) { }
        return next;
      });
      loadHives(true);
      if (typeof window !== "undefined") {
        const active = localStorage.getItem("honeychain_active_hive");
        if (active === code) {
          localStorage.removeItem("honeychain_active_hive");
        }
        window.dispatchEvent(new CustomEvent("honeychain:data-sync"));
      }
    } catch (err: any) {
      // If 404 / not found, it is already deleted in the database - clean up local ghost entry
      if (err.message?.includes("404") || err.message?.toLowerCase().includes("not found")) {
        setHives((prev) => {
          const next = prev.filter((h) => h.id !== id && h.hiveCode !== code);
          try {
            localStorage.setItem("honeychain_cache_hives", JSON.stringify(next));
          } catch (e) { }
          return next;
        });
        return;
      }
      alert("Failed to delete hive: " + err.message);
    }
  };

  return (
    <div className="space-y-6 page-enter">
      {/* ─── Top Header Card ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 p-6 md:p-8 rounded-3xl border border-amber-200/80 shadow-sm">
        {/* Subtle decorative glowing ambient orbs */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-12 w-64 h-64 bg-orange-400/15 rounded-full blur-3xl pointer-events-none" />

        {/* Subtle decorative Honeycomb SVG lattice pattern */}
        <svg
          className="absolute right-0 top-0 bottom-0 h-full w-96 text-amber-800/10 pointer-events-none select-none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <pattern id="honeycomb-header-hives" width="48" height="84" patternUnits="userSpaceOnUse" patternTransform="scale(0.85)">
              <path
                d="M24 0 L48 14 L48 42 L24 56 L0 42 L0 14 Z M24 42 L48 56 L48 84 L24 98 L0 84 L0 56 Z"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#honeycomb-header-hives)" />
        </svg>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-black text-amber-950 tracking-tight font-[family-name:var(--font-outfit)]">
                {isHi ? "मेरे स्मार्ट मधुमक्खी छत्ते" : "My Smart Beehives"}
              </h1>
            </div>
            <p className="text-xs font-semibold text-amber-900/80 mt-1.5 max-w-xl">
              {isHi
                ? "ESP32-WROOM डुअल-प्रोब तापमान, नमी और 4-पॉइंट प्रीसिजन लोड सेल टेलीमेट्री से सुसज्जित।"
                : "Equipped with ESP32-WROOM dual-probe temperature and humidity"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/beekeeper/iot"
              className="inline-flex items-center gap-1.5 bg-white/95 hover:bg-white text-gray-800 border border-gray-200 font-bold text-xs py-2 px-3.5 rounded-xl shadow-2xs hover:shadow-xs transition-all cursor-pointer"
            >
              <span>📡</span>
              <span>{isHi ? "लाइव सेंसर मॉनिटर" : "Live Sensor Monitor"}</span>
            </Link>

            <button
              type="button"
              onClick={openRegistrationModal}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-xs hover:shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <span className="text-sm leading-none font-black">+</span>
              <span>{isHi ? "नया छत्ता पंजीकृत करें" : "Register New Hive"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── Smart Hive Registration Modal ───────────────────────────────── */}
      {showAddModal && (
        <div ref={addModalRef} className="p-6 md:p-8 rounded-3xl bg-white border-2 border-amber-300 shadow-xl space-y-5 page-enter">
          <div className="flex items-start justify-between pb-3.5 border-b border-amber-200/80">
            <div>
              <h2 className="font-black text-lg text-amber-950 flex items-center gap-2 font-[family-name:var(--font-outfit)]">
                <span>➕</span> {isHi ? "स्मार्ट बी-बॉक्स पंजीकृत करें" : "Register Smart Bee Box"}
              </h2>
              <p className="text-xs text-amber-800/70 font-medium mt-0.5">
                {isHi
                  ? "सत्यापित KVIC क्लस्टर, वनस्पति स्रोत और IoT टेलीमेट्री नोड से लिंक करें।"
                  : "Link a physical bee box with verified KVIC cluster, botanical floral source, and IoT telemetry node."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="w-8 h-8 rounded-xl text-amber-900/60 hover:text-amber-950 hover:bg-amber-100 flex items-center justify-center text-sm font-bold cursor-pointer transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Form Error Alert Banner */}
          {formError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2.5">
              <AlertTriangle size={16} className="text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleAddHive} className="space-y-4">
            {/* ROW 1: Hive Code (Strict Auto + Manual Override) & IoT Pairing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-extrabold text-amber-950">
                    {isHi ? "छत्ता पहचान कोड (KVIC Code)" : "Hive Identifier Code"}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const nextSeq = String(hives.length + 1).padStart(2, "0");
                      setNewHiveCode(`HC-HIVE-${nextSeq}`);
                    }}
                    className="text-[11px] font-bold text-amber-800 hover:text-amber-950 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw size={11} />
                    <span>{isHi ? "स्वतः बनाएं" : "Auto-Generate"}</span>
                  </button>
                </div>
                <input
                  ref={hiveCodeInputRef}
                  type="text"
                  placeholder="e.g. HC-HIVE-08"
                  value={newHiveCode}
                  onChange={(e) => setNewHiveCode(e.target.value.toUpperCase())}
                  required
                  className={`w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border rounded-xl focus:outline-none font-mono font-bold text-amber-950 tracking-wide transition-colors ${isHiveCodeValid
                    ? "border-emerald-400 focus:border-emerald-500 bg-emerald-50/20"
                    : newHiveCode
                      ? "border-rose-300 focus:border-rose-500 bg-rose-50/20"
                      : "border-amber-300 focus:border-amber-500"
                    }`}
                />
                <div className="mt-1 flex items-center justify-between text-[10px]">
                  {isHiveCodeValid ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                      <span>{isHi ? "मान्य KVIC प्रारूप" : "Valid KVIC Standard Format"}</span>
                    </span>
                  ) : (
                    <span className="text-rose-600 font-medium flex items-center gap-1">
                      <AlertTriangle size={12} className="text-rose-500" />
                      <span>{isHi ? "प्रारूप HC-HIVE-XX होना चाहिए" : "Must strictly follow HC-HIVE-XX"}</span>
                    </span>
                  )}
                  <span className="text-gray-400 font-mono">HC-HIVE-01 to 9999</span>
                </div>
              </div>

              {/* Paired IoT Node Hardware Preview */}
              <div>
                <label className="block text-xs font-extrabold text-amber-950 mb-1.5 flex items-center gap-1.5">
                  <Cpu size={14} className="text-amber-700" />
                  <span>{isHi ? "IoT टेलीमेट्री नोड मैपिंग" : "Paired IoT Telemetry Node"}</span>
                </label>
                <div className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-amber-950 block">
                      ESP32-NODE-{newHiveCode.replace("HC-HIVE-", "") || "01"}
                    </span>
                    <span className="text-[10px] text-gray-500">
                      BME280 (Temp/Hum) + HX711 (Scale)
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                    <Radio size={10} className="text-emerald-600 animate-pulse" />
                    <span>Ready</span>
                  </span>
                </div>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "ESP32 सेंसर टेलीमेट्री स्वचालित रूप से इस बॉक्स से जुड़ जाएगी" : "Hardware sensors auto-stream to this box"}
                </span>
              </div>
            </div>

            {/* ROW 2: Structured Location Dropdowns (Cluster & Site Node) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-extrabold text-amber-950 mb-1.5 flex items-center gap-1.5">
                  <MapPin size={14} className="text-amber-700" />
                  <span>{isHi ? "KVIC अधिकृत क्लस्टर" : "KVIC Apiary Cluster"}</span>
                </label>
                <select
                  value={selectedClusterId}
                  onChange={(e) => handleClusterSelect(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 font-bold text-amber-950 cursor-pointer shadow-2xs"
                >
                  {clusters.length === 0 ? (
                    <option value={1}>{isHi ? "क्लस्टर लोड हो रहे हैं..." : "Loading clusters from cloud..."}</option>
                  ) : (
                    clusters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.district}, {c.state})
                      </option>
                    ))
                  )}
                </select>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "सरकारी मान्यता प्राप्त क्लस्टर क्षेत्र" : "Government recognized KVIC regional cluster"}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-extrabold text-amber-950">
                    {isHi ? "एपियरी फार्म नोड / सेक्टर" : "Apiary Farm Node / Sector"}
                  </label>
                  <span className="text-[10px] text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-300 font-bold flex items-center gap-1">
                    <Sparkles size={10} className="text-emerald-700" />
                    <span>{isHi ? "क्लाउड सिंक" : "Cloud Synced"}</span>
                  </span>
                </div>

                {!isCustomSector ? (
                  <select
                    value={selectedSector}
                    onChange={(e) => {
                      if (e.target.value === "__custom__") {
                        setIsCustomSector(true);
                      } else {
                        setSelectedSector(e.target.value);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 font-bold text-amber-950 cursor-pointer shadow-2xs"
                  >
                    {availableSectors.length === 0 ? (
                      <option value="">{isHi ? "सेक्टर लोड हो रहे हैं..." : "Loading sectors from cloud..."}</option>
                    ) : (
                      availableSectors.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))
                    )}
                    <option value="__custom__">
                      {isHi ? "➕ नया सेक्टर जोड़ें (Custom)..." : "➕ Custom / Add New Sector..."}
                    </option>
                  </select>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={isHi ? "उदा. सेक्टर 4B - वेस्टर्न ऑर्चर्ड" : "e.g. Sector 4B - Western Orchard"}
                      value={customSectorName}
                      onChange={(e) => setCustomSectorName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-emerald-400 focus:border-emerald-500 rounded-xl font-bold text-amber-950 shadow-2xs"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomSector(false);
                        setCustomSectorName("");
                      }}
                      className="text-xs px-2.5 py-2.5 border border-amber-300 bg-white hover:bg-amber-50 rounded-xl text-amber-900 font-bold cursor-pointer shrink-0"
                    >
                      {isHi ? "सूची" : "List"}
                    </button>
                  </div>
                )}
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "क्लस्टर के अंतर्गत लाइव पंजीकृत सेक्टर नोड" : "Live registered node sector within this cluster"}
                </span>
              </div>
            </div>

            {/* ROW 3: GPS Coordinates 1-Click Verification */}
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-amber-950 block">
                    {isHi ? "जीपीएस भू-स्थान प्रमाण (GPS Provenance)" : "Geographical GPS Provenance"}
                  </span>
                  {isLiveGps ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{isHi ? "लाइव GPS लॉक" : "Live Device GPS"}</span>
                    </span>
                  ) : !gpsDetecting ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-100/70 px-2 py-0.5 rounded-full border border-amber-300">
                      <span>{isHi ? "क्लस्टर डिफ़ॉल्ट" : "Cluster Reference"}</span>
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] font-mono text-gray-700 block mt-1 font-semibold">
                  {gpsDetecting ? (
                    <span className="inline-flex items-center gap-1.5 text-amber-900 animate-pulse">
                      <RefreshCw size={12} className="animate-spin text-amber-600" />
                      <span>{gpsStatus}</span>
                    </span>
                  ) : (
                    gpsStatus || `📍 ${gpsCoords?.lat ?? 28.9931}° N, ${gpsCoords?.lng ?? 77.0151}° E`
                  )}
                </span>
              </div>
              <button
                type="button"
                onClick={() => requestLiveGps()}
                disabled={gpsDetecting}
                className="bg-white hover:bg-amber-100 border border-amber-300 text-amber-900 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
              >
                <MapPin size={13} className={`text-amber-700 ${gpsDetecting ? "animate-bounce" : ""}`} />
                <span>
                  {gpsDetecting
                    ? (isHi ? "खोज रहे हैं..." : "Detecting...")
                    : isLiveGps
                      ? (isHi ? "पुनः Location लॉक करें" : "Refresh Live Location")
                      : (isHi ? "लाइव Location लॉक करें" : "Auto-Detect Live Location")}
                </span>
              </button>
            </div>

            {/* ROW 4: Floral Source, Colony Species & Frame Spec (Aligned with regional agro-climatic registry) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-amber-700" />
                    <span>{isHi ? "प्राथमिक वनस्पति स्रोत" : "Primary Floral Source"}</span>
                  </label>
                  {activeAgroZone ? (
                    <span className="text-[9px] text-amber-800 bg-amber-100/80 px-1.5 py-0.5 rounded font-bold" title={activeAgroZone}>
                      {activeAgroZone.length > 18 ? `${activeAgroZone.slice(0, 18)}...` : activeAgroZone}
                    </span>
                  ) : null}
                </div>
                <select
                  value={newFlower}
                  onChange={(e) => setNewFlower(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 font-bold text-amber-950 cursor-pointer shadow-2xs"
                >
                  {availableFlora.length === 0 ? (
                    <option value="">{isHi ? "स्रोत लोड हो रहे हैं..." : "Loading regional flora..."}</option>
                  ) : (
                    availableFlora.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))
                  )}
                </select>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "शहद GI लेबल हेतु प्रमाणित वनस्पति स्रोत" : "Certified regional flora for Honey GI provenance"}
                </span>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-amber-950 mb-1.5">
                  {isHi ? "मधुमक्खी प्रजाति" : "Bee Colony Species"}
                </label>
                <select
                  value={newColonyType}
                  onChange={(e) => setNewColonyType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 font-bold text-amber-950 cursor-pointer shadow-2xs"
                >
                  {availableSpecies.length === 0 ? (
                    <option value="">{isHi ? "प्रजातियां लोड हो रही हैं..." : "Loading species registry..."}</option>
                  ) : (
                    availableSpecies.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))
                  )}
                </select>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "KVIC मानक देशी अथवा उच्च उपज मक्खी" : "KVIC native or commercial high-yield"}
                </span>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-amber-950 mb-1.5 flex items-center gap-1.5">
                  <Layers size={13} className="text-amber-700" />
                  <span>{isHi ? "फ्रेम बॉक्स क्षमता" : "Hive Frame Specification"}</span>
                </label>
                <select
                  value={newFrameSpec}
                  onChange={(e) => setNewFrameSpec(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#fffefc] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 font-bold text-amber-950 cursor-pointer shadow-2xs"
                >
                  {availableFrameSpecs.length === 0 ? (
                    <option value="">{isHi ? "विनिर्देश लोड हो रहे हैं..." : "Loading box specifications..."}</option>
                  ) : (
                    availableFrameSpecs.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))
                  )}
                </select>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {isHi ? "मानक लैंगस्ट्रोथ ब्रूड चैंबर" : "Standard Langstroth Brood Capacity"}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-amber-200">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 text-xs font-bold text-amber-900/80 hover:text-amber-950 bg-white hover:bg-amber-100 border border-amber-200 rounded-xl cursor-pointer transition-colors"
              >
                {isHi ? "रद्द करें" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={submitting || !isHiveCodeValid}
                className="btn-primary text-xs font-bold py-2.5 px-6 rounded-xl shadow-xs cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                {submitting ? (
                  <span>{isHi ? "पंजीकरण जारी है..." : "Registering..."}</span>
                ) : (
                  <>
                    <span>✓</span>
                    <span>{isHi ? "छत्ता पंजीकृत करें" : "Register Beehive"}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─── Hives Grid ─────────────────────────────────────────────────── */}
      {loading ? (
        <div className="p-16 text-center text-amber-800/70 space-y-3">
          <div className="animate-spin h-7 w-7 border-3 border-amber-500 border-t-transparent rounded-full mx-auto" />
          <p className="text-xs font-bold">{isHi ? "पंजीकृत छत्ते लोड हो रहे हैं..." : "Loading Registered Beehives..."}</p>
        </div>
      ) : hives.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-amber-200 space-y-4 max-w-md mx-auto shadow-xs">
          <span className="text-4xl block">🐝</span>
          <div className="space-y-1">
            <h3 className="font-black text-sm text-amber-950">
              {isHi ? "कोई छत्ता पंजीकृत नहीं है" : "No Beehives Registered Yet"}
            </h3>
            <p className="text-xs text-amber-800/70">
              {isHi
                ? "IoT माइक्रॉक्लाइमेट डेटा स्ट्रीम करने के लिए अपना पहला स्मार्ट बॉक्स जोड़ें।"
                : "Add your first smart bee box to start streaming IoT microclimate metrics."}
            </p>
          </div>
          <button
            type="button"
            onClick={openRegistrationModal}
            className="btn-primary text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            + {isHi ? "पहला छत्ता पंजीकृत करें" : "Register First Hive"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Quick Filter Bar & Honey Readiness Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-gray-200 shadow-2xs">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${filterStatus === "all"
                  ? "bg-gray-900 text-white shadow-xs"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
              >
                {isHi ? "सभी बक्से" : "All Hives"} ({hives.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("ready")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${filterStatus === "ready"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
              >
                <span>🍯</span>
                <span>{isHi ? "शहद तैयार" : "Ready for Harvest"} ({readyHivesCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus("maturing")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${filterStatus === "maturing"
                  ? "bg-gray-900 text-white shadow-xs"
                  : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
              >
                <span>⏳</span>
                <span>{isHi ? "पक रहा है" : "Maturing (< 38 kg)"} ({maturingHivesCount})</span>
              </button>
            </div>

            <span className="text-[11px] font-semibold text-gray-500">
              {isHi
                ? "KVIC मानक: केवल 38.0 kg+ भार वाले पके छत्तों से ही शहद निकालें"
                : "KVIC Rule: Only ripe colonies ≥ 38.0 kg gross weight are harvest-eligible"}
            </span>
          </div>

          {filteredHives.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-gray-200 text-gray-500 text-xs font-semibold">
              {isHi ? "इस फ़िल्टर में कोई छत्ता नहीं मिला" : "No hives match this filter."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredHives.map((hive) => {
                const temp = hive.latestReading?.temperature ?? 34.2;
                const hum = hive.latestReading?.humidity ?? 64.8;
                const weight = hive.latestReading?.weight ?? 20.5;
                const numWeight = typeof weight === "number" ? weight : parseFloat(String(weight)) || 0;
                const health = hive.healthScore ?? 92;
                const isReady = numWeight >= 38.0;

                // Friendly hive name: e.g. "HC-HIVE-08" -> "08", "HC-HIVE-7776" -> "7776"
                const cleanNumber = hive.hiveCode ? hive.hiveCode.replace(/^[A-Za-z_-]+/, "") : String(hive.id);
                const friendlyTitle = isHi ? `छत्ता ${cleanNumber}` : `Hive ${cleanNumber}`;

                // Semantic health status: icon + color + simple vernacular text
                let healthBadge = {
                  icon: "🟢",
                  text: isHi ? "सब ठीक" : "All Good",
                  color: "bg-emerald-50 text-emerald-800 border-emerald-300",
                };
                if (health < 60) {
                  healthBadge = {
                    icon: "🔴",
                    text: isHi ? "जांच ज़रूरी" : "Needs Check",
                    color: "bg-rose-50 text-rose-800 border-rose-300",
                  };
                } else if (health < 80) {
                  healthBadge = {
                    icon: "🟡",
                    text: isHi ? "ध्यान दें" : "Attention",
                    color: "bg-amber-50 text-amber-900 border-amber-300",
                  };
                }

                return (
                  <div
                    key={hive.id}
                    className={`p-5 sm:p-6 rounded-3xl bg-white border-2 transition-all flex flex-col justify-between space-y-4 shadow-xs hover:shadow-md ${isReady
                      ? "border-amber-400 ring-1 ring-amber-300/50"
                      : "border-gray-200/90 hover:border-amber-200"
                      }`}
                  >
                    <div className="space-y-3.5">
                      {/* 1. Header: Friendly Hive Name + Semantic Status */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl" role="img" aria-label="hive">🐝</span>
                            <h3 className="font-black text-lg sm:text-xl text-gray-900 tracking-tight font-[family-name:var(--font-outfit)]">
                              {friendlyTitle}
                            </h3>
                          </div>
                          {/* Secondary technical Hive ID */}
                          <div className="flex items-center gap-2 mt-0.5 ml-8">
                            <span className="font-mono text-[11px] text-gray-400 font-medium">
                              {hive.hiveCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleDeleteHive(hive.id, hive.hiveCode)}
                              className="text-gray-300 hover:text-rose-600 transition-colors cursor-pointer text-xs ml-1"
                              title={isHi ? "छत्ता हटाएं" : "Remove Hive"}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>

                        {/* Semantic Health Status Badge: Icon + Color + Simple Text */}
                        <div
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-black shadow-2xs shrink-0 ${healthBadge.color}`}
                        >
                          <span className="text-xs">{healthBadge.icon}</span>
                          <span>{healthBadge.text}</span>
                        </div>
                      </div>

                      {/* 2. Location (Secondary & Readable, no redundant GPS badges) */}
                      {hive.location && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium px-0.5" title={hive.location}>
                          <span className="text-sm shrink-0">📍</span>
                          <span className="line-clamp-1">{hive.location}</span>
                        </div>
                      )}

                      {/* 3. Flower Source + Health % */}
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-gray-50 border border-gray-200 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">🌸</span>
                          <div className="truncate">
                            <span className="text-[10px] text-gray-500 block font-bold uppercase leading-none mb-0.5">
                              {isHi ? "फूल स्रोत" : "Flower Source"}
                            </span>
                            <span className="font-extrabold text-gray-900 truncate block text-xs">
                              {hive.flowerSource
                                ? isHi
                                  ? hive.flowerSource.replace(/Mustard/gi, "सरसों").replace(/Clover/gi, "क्लोवर")
                                  : hive.flowerSource
                                : isHi ? "प्राकृतिक फूल" : "Wildflower"}
                            </span>
                          </div>
                        </div>

                        {/* Health Percentage supporting value */}
                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-gray-400 block font-semibold leading-none mb-0.5">
                            {isHi ? "स्वास्थ्य" : "Health"}
                          </span>
                          <span className="font-black text-xs text-gray-800">
                            {health}%
                          </span>
                        </div>
                      </div>

                      {/* 4. Sensor Readings (Large Numbers, Short Vernacular Labels, Clear Icons) */}
                      <div className="grid grid-cols-3 divide-x divide-gray-100 bg-gray-50/60 rounded-2xl border border-gray-200 p-3 text-center shadow-2xs">
                        {/* Temperature */}
                        <div className="px-1" title={isHi ? "तापमान" : "Temperature"}>
                          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                            <span className="text-sm">🌡️</span>
                            <span className="text-[11px] font-bold text-gray-600">
                              {isHi ? "तापमान" : "Temp"}
                            </span>
                          </div>
                          <div className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                            {typeof temp === "number" ? temp.toFixed(1) : temp}°C
                          </div>
                        </div>

                        {/* Humidity */}
                        <div className="px-1" title={isHi ? "नमी" : "Humidity"}>
                          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                            <span className="text-sm">💧</span>
                            <span className="text-[11px] font-bold text-gray-600">
                              {isHi ? "नमी" : "Humidity"}
                            </span>
                          </div>
                          <div className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                            {typeof hum === "number" ? Math.round(hum) : hum}%
                          </div>
                        </div>

                        {/* Weight */}
                        <div className="px-1" title={isHi ? "वजन" : "Weight"}>
                          <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                            <span className="text-sm">⚖️</span>
                            <span className="text-[11px] font-bold text-gray-600">
                              {isHi ? "वजन" : "Weight"}
                            </span>
                          </div>
                          <div className={`text-base sm:text-lg font-black tracking-tight ${isReady ? "text-amber-800 font-extrabold" : "text-gray-900"
                            }`}>
                            {numWeight.toFixed(1)} <span className="text-xs font-bold text-gray-500">kg</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 5. Action Buttons with Clear Visual Hierarchy */}
                    <div className="pt-2 border-t border-gray-100 space-y-2">
                      {/* Primary Action Button: Harvest if Ready, or Maturing status */}
                      {isReady ? (
                        <Link
                          href={`/dashboard/beekeeper/harvest?hive=${encodeURIComponent(hive.hiveCode)}`}
                          className="min-h-[40px] w-full text-xs sm:text-sm font-bold justify-center flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-xs hover:shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                        >
                          <span className="text-base">🍯</span>
                          <span>{isHi ? "शहद निकालें (तैयार है)" : "Harvest Honey (Ready)"}</span>
                        </Link>
                      ) : (
                        <div
                          className="w-full min-h-[40px] py-2 px-3 rounded-xl text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 flex flex-col items-center justify-center gap-1.5 select-none"
                          title={
                            isHi
                              ? `शहद अभी पक रहा है (वर्तमान भार ${numWeight.toFixed(1)} kg — KVIC मानक अनुसार 38.0 kg होने पर निकासी होगी)`
                              : `Honey maturing in super (${numWeight.toFixed(1)} kg — harvest unlocks at >= 38.0 kg per KVIC rule)`
                          }
                        >
                          <div className="flex items-center gap-1.5">
                            <span>⏳</span>
                            <span>
                              {isHi
                                ? `शहद पक रहा है (${numWeight.toFixed(1)} / 38.0 kg)`
                                : `Maturing (${numWeight.toFixed(1)} / 38.0 kg)`}
                            </span>
                          </div>
                          {/* Mini Progress Bar toward 38 kg */}
                          <div className="w-full max-w-[200px] h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-amber-500 rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Math.max(8, Math.round(((numWeight - 18.2) / (38.0 - 18.2)) * 100)))}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Secondary Actions: Sensors & Ask AI */}
                      <div className="grid grid-cols-2 gap-2">
                        <Link
                          href="/dashboard/beekeeper/iot"
                          className="min-h-[38px] py-2 px-3 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:border-gray-300 text-center cursor-pointer"
                        >
                          <span className="text-sm">📡</span>
                          <span>{isHi ? "सेंसर" : "Sensors"}</span>
                        </Link>

                        <Link
                          href={`/dashboard/beekeeper/ai?hive=${encodeURIComponent(hive.hiveCode)}`}
                          className="min-h-[38px] py-2 px-3 rounded-xl text-xs font-bold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 transition-all flex items-center justify-center gap-1.5 shadow-2xs hover:border-gray-300 text-center cursor-pointer"
                        >
                          <span className="text-sm">🤖</span>
                          <span>{isHi ? "AI से पूछें" : "Ask AI"}</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
