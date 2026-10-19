"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  QrCode,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Smartphone,
  Calendar,
  Clock,
  ExternalLink,
  Package,
  Layers,
  Sparkles,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";

export default function AdminQRAnalyticsPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [analytics, setAnalytics] = useState<any>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_qr_analytics");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });
  const [loading, setLoading] = useState(!analytics);

  const fetchAnalytics = async (silent = false) => {
    if (!silent && !analytics) setLoading(true);
    try {
      const res = await fetch("/api/admin/qr-analytics", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
        if (typeof window !== "undefined") {
          try { sessionStorage.setItem("hc_admin_qr_analytics", JSON.stringify(data)); } catch {}
        }
      }
    } catch (err) {
      console.error("Failed to load QR analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(Boolean(analytics));
  }, []);

  const totalScans = analytics?.totalScans ?? 0;
  const recentScans = analytics?.recentScans ?? [];
  const flaggedBottles = analytics?.flaggedOrRepeatedBottles ?? analytics?.flaggedOrRepeatedJars ?? [];
  const flaggedJars = flaggedBottles;
  const topBatches = analytics?.topBatchesByScans ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "उपभोक्ता क्यूआर प्रमाणीकरण विश्लेषण" : "Consumer QR Verification Analytics"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "बाजार में बेचे गए शहद जार के लाइव उपभोक्ता स्कैन, भू-स्थान एवं जालसाजी/फोटोकॉपी जांच"
            : "Real-time retail authentication logs, geo-distribution, and anti-counterfeit photocopy clone detection"}
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
            <QrCode size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-14 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-emerald-900 font-[family-name:var(--font-outfit)] tabular-data">
              {totalScans}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Total Verified Scans</p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mx-auto border border-blue-200">
            <ShieldCheck size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-16 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-blue-900 font-[family-name:var(--font-outfit)] tabular-data">
              {analytics?.authenticityRate ?? (totalScans === 0 ? "100%" : "0%")}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {totalScans === 0 ? "Authenticity (0 Alerts)" : "Authenticity Rate"}
          </p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200">
            <MapPin size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-20 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-amber-900 font-[family-name:var(--font-outfit)] tabular-data">
              {`${analytics?.uniqueLocationsCount ?? 0} Regions`}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            {loading ? (
              <span className="inline-block w-28 h-3 rounded skeleton" />
            ) : (
              `${analytics?.gpsVerifiedScans ?? 0} Cloud IP / GPS Logs`
            )}
          </p>
        </Card>

        <Card className="p-4 text-center">
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center mx-auto border border-rose-200">
            <AlertTriangle size={16} />
          </div>
          {loading ? (
            <span className="inline-block w-12 h-8 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-2xl font-bold mt-2 text-rose-900 font-[family-name:var(--font-outfit)] tabular-data">
              {flaggedJars.length}
            </p>
          )}
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Repeated / Clone Alerts</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real Live QR Scan Stream */}
        <Card className="lg:col-span-2 !p-0 overflow-hidden">
          <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
              <Clock size={15} className="text-emerald-600" />
              Live Retail Verification Stream
            </h2>
            <span className="text-xs text-gray-500 font-mono">
              {totalScans > recentScans.length
                ? `Latest ${recentScans.length} of ${totalScans} Total Scans`
                : `${recentScans.length} Scans`}
            </span>
          </div>

          <div className="divide-y divide-[var(--border-default)] max-h-[500px] overflow-y-auto">
            {loading ? (
              <div className="p-10 text-center text-xs text-gray-500">Loading scan telemetry...</div>
            ) : recentScans.length === 0 ? (
              <div className="p-10 text-center text-xs text-gray-500">No recent scans recorded.</div>
            ) : (
              recentScans.map((scan: any) => (
                <div key={scan.id} className="p-4 hover:bg-[var(--bg-muted)] transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200 text-xs font-bold">
                        QR
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/trace/${scan.batchId}`}
                            target="_blank"
                            className="font-mono font-bold text-xs text-gray-900 hover:text-amber-700 flex items-center gap-1"
                          >
                            {scan.batchId}
                            <ExternalLink size={10} />
                          </Link>
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Verified
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 font-medium mt-0.5">{scan.honeyType}</p>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400 mt-1 font-mono">
                          <span className="flex items-center gap-1">
                            <MapPin size={11} />
                            {scan.location}
                          </span>
                          <span>IP: {scan.ipAddress}</span>
                        </div>
                      </div>
                    </div>

                    <div
                      className="text-right shrink-0 font-mono text-[11px] leading-tight"
                      title={`Backend DB Timestamp: ${new Date(scan.scannedAt).toISOString()}`}
                    >
                      <div className="text-gray-700 font-semibold">
                        {new Date(scan.scannedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div className="text-gray-400 text-[10px]">
                        {new Date(scan.scannedAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                          hour12: true,
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Top Demand Batches & Anti-Clone Shield */}
        <div className="space-y-6">
          {/* Top Batches Card */}
          <Card className="p-4">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5 mb-3">
              <Package size={15} className="text-amber-600" />
              Highest Consumer Verifications
            </h3>
            <div className="space-y-2.5">
              {topBatches.length === 0 ? (
                <p className="text-xs text-gray-400">No batch scan rankings yet.</p>
              ) : (
                topBatches.map((item: any, idx: number) => (
                  <div key={item.batchId} className="flex items-center justify-between text-xs p-2 rounded-lg bg-gray-50 border border-gray-100">
                    <span className="font-mono font-bold text-gray-800">
                      #{idx + 1} {item.batchId}
                    </span>
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {item.count} scans
                    </span>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Anti-Counterfeiting Security Architecture */}
          <Card className="p-4 bg-gradient-to-br from-amber-500/5 to-amber-600/10 border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className="text-amber-700" />
              <h3 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Anti-Photocopy Protection
              </h3>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              Each physical bottle features a serialized QR code paired with a hidden cryptographic secret beneath a tamper-evident seal.
            </p>
            <div className="mt-3 space-y-1.5 text-[11px] text-gray-600 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                First scan validates genuine provenance
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Re-scans trigger alert after 3 attempts
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                Photocopied clones automatically flagged at 6 scans
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
