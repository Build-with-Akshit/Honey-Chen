"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  Cpu,
  Hexagon,
  Thermometer,
  Droplets,
  Scale,
  Battery,
  Heart,
  AlertTriangle,
  Brain,
  ShieldAlert,
  MapPin,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminIoTMonitoringPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [data, setData] = useState<any>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_iot");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });
  const [loading, setLoading] = useState(!data);

  const fetchIoTData = async (silent = false) => {
    if (!silent && !data) setLoading(true);
    try {
      const res = await fetch("/api/admin/iot", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (typeof window !== "undefined") {
          try { sessionStorage.setItem("hc_admin_iot", JSON.stringify(json)); } catch {}
        }
      }
    } catch (err) {
      console.error("Failed to load IoT telemetry", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIoTData(Boolean(data));
    const interval = setInterval(() => {
      fetchIoTData(true);
    }, 4000);

    const handleSync = () => fetchIoTData(true);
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

  const summary = data?.summary;
  const hives = data?.hives || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "आईओटी एवं एआई स्वास्थ्य निगरानी" : "IoT Sensor Telemetry & AI Health Monitoring"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "केवीआईसी क्लस्टरों में स्थापित स्मार्ट छत्तों का रीयल-टाइम तापमान, आर्द्रता, वजन एवं एआई रोग पूर्वानुमान"
            : "Live hive climate telemetry, load cell honey flow, and predictive ML colony health across all apiaries"}
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mx-auto border border-teal-200">
            <Hexagon size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-14 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-teal-900 font-[family-name:var(--font-outfit)] tabular-data">
              {summary?.totalHives ?? 0}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Total Connected Hives</p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
            <Cpu size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-14 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-emerald-900 font-[family-name:var(--font-outfit)] tabular-data">
              {summary?.activeHives ?? 0}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Online Sensor Nodes</p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mx-auto border border-blue-200">
            <Heart size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-16 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-blue-900 font-[family-name:var(--font-outfit)] tabular-data">
              {summary?.avgHealthScore !== null && summary?.avgHealthScore !== undefined ? `${summary.avgHealthScore}%` : "0%"}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {summary?.totalHives === 0 ? "0 Hives in Registry" : "Average Colony Health"}
          </p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center mx-auto border border-purple-200">
            <Brain size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-20 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-purple-900 font-[family-name:var(--font-outfit)] tabular-data">
              {summary?.totalAiPredictions > 0 ? `${summary.totalAiPredictions} Runs` : summary?.aiModelStatus ?? "Standby"}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {summary?.totalAiPredictions > 0 ? "AI Disease Predictions Synced" : "AI Disease Model (0 Runs)"}
          </p>
        </Card>
      </div>

      {/* Connected Hives Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-5 rounded-2xl border border-gray-200 bg-white space-y-4">
                <div className="flex justify-between items-center">
                  <div className="w-24 h-5 rounded skeleton" />
                  <div className="w-16 h-4 rounded skeleton" />
                </div>
                <div className="h-20 rounded skeleton" />
                <div className="h-4 w-3/4 rounded skeleton" />
              </div>
            ))}
          </>
        ) : hives.length === 0 ? (
          <div className="col-span-full p-12 text-center text-xs text-gray-500">
            No IoT connected hives found in registry.
          </div>
        ) : (
          hives.map((hive: any) => {
            const isGood = hive.healthScore !== null ? hive.healthScore >= 85 : false;
            return (
              <Card key={hive.id} className="p-5 hover:border-amber-300 transition-all space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-gray-900">{hive.hiveCode}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${
                          hive.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-gray-50 text-gray-600 border-gray-200"
                        }`}
                      >
                        {hive.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <MapPin size={11} className="text-gray-400" />
                      {hive.clusterName}, {hive.clusterState}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">
                      Beekeeper: {hive.beekeeperName}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 block font-medium">Health</span>
                    <span
                      className={`text-lg font-bold font-[family-name:var(--font-outfit)] ${
                        isGood ? "text-emerald-700" : "text-amber-600"
                      }`}
                    >
                      {hive.healthScore !== null ? `${hive.healthScore}%` : "N/A"}
                    </span>
                  </div>
                </div>

                {/* Sensor Readings Metrics */}
                <div className="grid grid-cols-3 gap-2 bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs text-center">
                  <div>
                    <span className="text-gray-400 text-[10px] flex items-center justify-center gap-1">
                      <Thermometer size={10} className="text-rose-500" /> Temp
                    </span>
                    <span className="font-bold text-gray-800 mt-0.5 block">
                      {hive.temperature !== null ? `${hive.temperature}°C` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] flex items-center justify-center gap-1">
                      <Droplets size={10} className="text-blue-500" /> Humidity
                    </span>
                    <span className="font-bold text-gray-800 mt-0.5 block">
                      {hive.humidity !== null ? `${hive.humidity}%` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] flex items-center justify-center gap-1">
                      <Scale size={10} className="text-amber-500" /> Weight
                    </span>
                    <span className="font-bold text-amber-700 mt-0.5 block">
                      {hive.weightKg !== null ? `${hive.weightKg} KG` : "N/A"}
                    </span>
                  </div>
                </div>

                {/* AI Recommendation */}
                <div className="bg-amber-50/60 p-2.5 rounded-xl border border-amber-100 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[11px]">
                    <Brain size={12} className="text-amber-700" />
                    AI Colony Diagnosis ({hive.riskLevel} Risk)
                  </div>
                  <p className="text-[11px] text-gray-700 mt-1 leading-relaxed">
                    {hive.recommendation}
                  </p>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
