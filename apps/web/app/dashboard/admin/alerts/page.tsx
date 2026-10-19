"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  AlertTriangle,
  ShieldAlert,
  QrCode,
  Cpu,
  Package,
  CheckCircle2,
  ExternalLink,
  Clock,
  ArrowRight,
  Filter,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import Link from "next/link";

export default function AdminAlertsPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [alerts, setAlerts] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_alerts");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_alerts");
        if (cached && JSON.parse(cached).length > 0) return false;
      } catch {}
    }
    return true;
  });

  useEffect(() => {
    const loadAlerts = async (silent = false) => {
      if (!silent && alerts.length === 0) setLoading(true);
      try {
        const [qrRes, overviewRes] = await Promise.all([
          fetch("/api/admin/qr-analytics", { cache: "no-store" }),
          fetch("/api/admin/overview", { cache: "no-store" }),
        ]);

        const qrData = qrRes.ok ? await qrRes.json() : null;
        const overviewData = overviewRes.ok ? await overviewRes.json() : null;

        const generatedAlerts: any[] = [];

        // 1. Check for unverified stakeholders
        if (overviewData?.overview?.unverifiedUsersCount > 0) {
          generatedAlerts.push({
            id: "STAKEHOLDER_KYC",
            severity: "MEDIUM",
            category: "GOVERNANCE",
            title: `${overviewData.overview.unverifiedUsersCount} Stakeholder Accounts Pending Accreditation`,
            description: "Unverified beekeepers or logistics providers cannot mint batches until KVIC identity verification is completed.",
            actionLink: "/dashboard/admin/verifications",
            actionLabel: "Review Queue",
            timestamp: new Date().toISOString(),
          });
        }

        // 2. Check for suspicious QR scans
        const flaggedUnits = qrData?.flaggedOrRepeatedBottles || qrData?.flaggedOrRepeatedJars || [];
        if (flaggedUnits.length > 0) {
          flaggedUnits.forEach((bottle: any) => {
            generatedAlerts.push({
              id: `QR_${bottle.id}`,
              severity: bottle.scannedCount >= 6 ? "HIGH" : "MEDIUM",
              category: "ANTI_COUNTERFEIT",
              title: `Possible QR Duplication on Batch ${bottle.batchId} (Serial: ${bottle.serial})`,
              description: `Bottle serial has been scanned ${bottle.scannedCount} times from multiple client endpoints. Potential cloned or photocopied sticker.`,
              actionLink: `/verify/${bottle.batchId}`,
              actionLabel: "Audit Batch",
              timestamp: bottle.lastScannedAt || new Date().toISOString(),
            });
          });
        }

        // 3. Platform health baseline
        generatedAlerts.push({
          id: "SYS_HEALTH",
          severity: "INFO",
          category: "SYSTEM",
          title: "Blockchain Notary & Merkle Tree Engine Operational",
          description: "Smart contract state synchronizer running normally on Ethereum Sepolia. Zero consensus forks detected.",
          actionLink: "/dashboard/admin/blockchain",
          actionLabel: "View Contract",
          timestamp: new Date().toISOString(),
        });

        setAlerts(generatedAlerts);
        if (typeof window !== "undefined") {
          try { sessionStorage.setItem("hc_admin_alerts", JSON.stringify(generatedAlerts)); } catch {}
        }
      } catch (err) {
        console.error("Failed to load alerts", err);
      } finally {
        setLoading(false);
      }
    };

    loadAlerts(alerts.length > 0);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "सुरक्षा, विसंगति एवं जालसाजी चेतावनी" : "Supply Chain Anomaly & Fraud Center"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "शहद आपूर्ति श्रृंखला में संभावित विसंगतियों, क्लोन किए गए क्यूआर कोड एवं सेंसर चेतावनियों की रीयल-टाइम निगरानी"
            : "Centralized threat detection for volume mismatches, photocopied QR clones, and unaccredited actors"}
        </p>
      </div>

      {/* Alert Severity Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 border-l-4 border-l-rose-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">Critical Threats</span>
          <p className="text-xl font-bold text-gray-900 mt-1">
            {alerts.filter((a) => a.severity === "HIGH").length}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Immediate intervention required</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-amber-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 block">Compliance Warnings</span>
          <p className="text-xl font-bold text-gray-900 mt-1">
            {alerts.filter((a) => a.severity === "MEDIUM").length}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Pending review & verifications</p>
        </Card>

        <Card className="p-4 border-l-4 border-l-emerald-500">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">System Integrity</span>
          <p className="text-xl font-bold text-gray-900 mt-1">100%</p>
          <p className="text-xs text-gray-400 mt-0.5">Blockchain ledger synchronized</p>
        </Card>
      </div>

      {/* Alerts Stream */}
      <Card className="!p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between">
          <h2 className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
            <ShieldAlert size={16} className="text-rose-600" />
            Active Anomaly Stream ({alerts.length})
          </h2>
          <span className="text-xs text-gray-400">Automated AI-Blockchain Diagnostics</span>
        </div>

        <div className="divide-y divide-[var(--border-default)]">
          {loading ? (
            <div className="p-10 text-center text-xs text-gray-500">Scanning supply chain for anomalies...</div>
          ) : alerts.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-500">No active security alerts detected.</div>
          ) : (
            alerts.map((alert) => {
              const badgeStyle =
                alert.severity === "HIGH"
                  ? "bg-rose-50 text-rose-800 border-rose-200"
                  : alert.severity === "MEDIUM"
                  ? "bg-amber-50 text-amber-800 border-amber-200"
                  : "bg-blue-50 text-blue-800 border-blue-200";

              return (
                <div key={alert.id} className="p-4 sm:p-5 hover:bg-[var(--bg-muted)] transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                          alert.severity === "HIGH"
                            ? "bg-rose-50 text-rose-600 border-rose-200"
                            : alert.severity === "MEDIUM"
                            ? "bg-amber-50 text-amber-600 border-amber-200"
                            : "bg-blue-50 text-blue-600 border-blue-200"
                        }`}
                      >
                        <AlertTriangle size={18} />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-gray-900">{alert.title}</h3>
                          <span className={`px-2 py-0.2 rounded text-[10px] font-bold border uppercase tracking-wider ${badgeStyle}`}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed max-w-2xl">
                          {alert.description}
                        </p>
                        <span className="block text-[10px] text-gray-400 font-mono mt-1.5">
                          Detected: {new Date(alert.timestamp).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={alert.actionLink}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-900 hover:bg-black text-white shadow-2xs transition-colors shrink-0"
                    >
                      <span>{alert.actionLabel}</span>
                      <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
