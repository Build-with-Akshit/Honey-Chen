"use client";

import { useState, useEffect, useCallback } from "react";
import { Bell, X, Check, CheckCheck, AlertTriangle, AlertCircle, Info, Wifi, WifiOff } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface Alert {
  id: string;
  hiveId: number;
  hiveCode: string;
  type: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  sensorData: Record<string, number>;
  healthScore?: number;
  riskLevel?: string;
  acknowledged: boolean;
  createdAt: string;
  /** Latest training label recorded for this alert (post-feedback). */
  feedbackOutcome?: "CONFIRMED" | "FALSE_ALARM" | "TREATED" | null;
}

const SEVERITY_CONFIG = {
  CRITICAL: { icon: AlertTriangle, color: "text-[var(--color-danger)]", bg: "bg-[var(--color-danger-bg)]", border: "border-[var(--color-danger-border)]" },
  WARNING: { icon: AlertCircle, color: "text-[var(--color-warning)]", bg: "bg-[var(--color-warning-bg)]", border: "border-[var(--color-warning-border)]" },
  INFO: { icon: Info, color: "text-[var(--color-info)]", bg: "bg-[var(--color-info-bg)]", border: "border-[var(--color-info-border)]" },
};

export function AlertBell() {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unacknowledgedCount, setUnacknowledgedCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch("/api/alerts?limit=20");
      const data = await res.json();
      setAlerts(data.alerts || []);
      setUnacknowledgedCount(data.unacknowledgedCount || 0);
    } catch {
      // Offline fallback
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch("/api/alerts/acknowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId }),
      });
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
      );
      setUnacknowledgedCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Offline
    }
  };

  const acknowledgeAll = async () => {
    setLoading(true);
    try {
      await fetch("/api/alerts/acknowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acknowledgeAll: true }),
      });
      setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
      setUnacknowledgedCount(0);
    } catch {
      // Offline
    } finally {
      setLoading(false);
    }
  };

  /**
   * Beekeeper confirms or disputes the alert so ML can retrain on edge ground truth.
   */
  const sendFeedback = async (alert: Alert, outcome: "CONFIRMED" | "FALSE_ALARM" | "TREATED") => {
    // Optimistic UI update
    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? { ...a, feedbackOutcome: outcome, acknowledged: true } : a))
    );
    setUnacknowledgedCount((prev) => Math.max(0, prev - 1));

    try {
      await fetch("/api/alerts/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alertKey: `${alert.hiveCode}:${alert.type}:${alert.createdAt}`,
          hiveId: alert.hiveId,
          outcome,
        }),
      });
    } catch {
      // Offline fallback
    }
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return isHi ? "अभी" : "just now";
    if (mins < 60) return `${mins}${isHi ? " मि. पहले" : "m ago"}`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}${isHi ? " घंटे पहले" : "h ago"}`;
    return `${Math.floor(hours / 24)}${isHi ? " दिन पहले" : "d ago"}`;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        aria-label="Alerts"
      >
        <Bell size={18} />
        {unacknowledgedCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-[var(--color-danger)] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            {unacknowledgedCount > 9 ? "9+" : unacknowledgedCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-[var(--border-default)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)]">
              <div className="flex items-center gap-2">
                <Bell size={14} className="text-[var(--text-primary)]" />
                <h3 className="text-sm font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-outfit)" }}>
                  {isHi ? "छत्ता अलर्ट" : "Hive Alerts"}
                </h3>
                {unacknowledgedCount > 0 && (
                  <span className="text-[10px] font-bold bg-[var(--color-danger)] text-white px-1.5 py-0.5 rounded-full">
                    {unacknowledgedCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {unacknowledgedCount > 0 && (
                  <button
                    onClick={acknowledgeAll}
                    disabled={loading}
                    className="text-[10px] text-[var(--color-success)] hover:text-[var(--color-success)] font-semibold px-2 py-1 rounded hover:bg-[var(--color-success-bg)] transition-colors cursor-pointer"
                  >
                    <CheckCheck size={12} className="inline mr-1" />
                    {isHi ? "सभी हटाएं" : "Dismiss All"}
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[var(--bg-muted)] rounded cursor-pointer">
                  <X size={14} className="text-[var(--text-muted)]" />
                </button>
              </div>
            </div>

            {/* Alert List */}
            <div className="overflow-y-auto max-h-[400px]">
              {alerts.length === 0 ? (
                <div className="py-12 text-center">
                  <Bell size={24} className="text-[var(--text-muted)] mx-auto mb-2" />
                  <p className="text-xs text-[var(--text-muted)]">{isHi ? "कोई नया अलर्ट नहीं है" : "No alerts yet"}</p>
                  <p className="text-[10px] text-[var(--text-muted)] mt-1">
                    {isHi ? "सेंसर में असामान्यता दिखने पर अलर्ट यहाँ दिखाई देंगे" : "Alerts appear when IoT sensors detect anomalies"}
                  </p>
                </div>
              ) : (
                alerts.map((alert) => {
                  const config = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.INFO;
                  const Icon = config.icon;
                  return (
                    <div
                      key={alert.id}
                      className={`px-4 py-3 border-b border-[var(--border-default)] hover:bg-[var(--bg-muted)] transition-colors ${alert.acknowledged ? "opacity-50" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-7 h-7 rounded-lg ${config.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                          <Icon size={14} className={config.color} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">{alert.title}</p>
                            <span className="text-[10px] text-[var(--text-muted)] shrink-0">{timeAgo(alert.createdAt)}</span>
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">{alert.message}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[10px] font-mono text-[var(--text-muted)]">{alert.hiveCode}</span>
                            {alert.healthScore !== undefined && (
                              <span className={`text-[10px] font-bold ${alert.healthScore >= 88 ? "text-[var(--color-success)]" : alert.healthScore >= 72 ? "text-[var(--color-warning)]" : "text-[var(--color-danger)]"}`}>
                                Score: {alert.healthScore}
                              </span>
                            )}
                            {!alert.acknowledged && (
                              <button
                                onClick={() => acknowledgeAlert(alert.id)}
                                className="text-[10px] text-[var(--color-success)] hover:underline ml-auto cursor-pointer"
                              >
                                <Check size={10} className="inline mr-0.5" />
                                {isHi ? "हटाएं" : "Dismiss"}
                              </button>
                            )}
                          </div>
                          {/* Training feedback: two-thumb real/noise labeling */}
                          {alert.feedbackOutcome ? (
                            <p className="mt-1.5 text-[10px] font-semibold text-[var(--text-muted)]">
                              {alert.feedbackOutcome === "CONFIRMED" && (isHi ? "✓ लक्षण की पुष्टि दर्ज" : "✓ Symptom confirmed")}
                              {alert.feedbackOutcome === "FALSE_ALARM" && (isHi ? "✕ गलत चेतावनी दर्ज" : "✕ False alarm logged")}
                              {alert.feedbackOutcome === "TREATED" && (isHi ? "🛠 उपचार पूरा दर्ज" : "🛠 Issue treated")}
                            </p>
                          ) : (
                            <div className="flex items-center gap-1.5 mt-1.5">
                              <button
                                onClick={() => sendFeedback(alert, "CONFIRMED")}
                                className="text-[10px] font-semibold px-2 py-1 rounded border border-[var(--border-default)] hover:bg-[var(--bg-muted)] cursor-pointer transition-colors"
                              >
                                {isHi ? "✓ सही है" : "✓ Confirm"}
                              </button>
                              <button
                                onClick={() => sendFeedback(alert, "FALSE_ALARM")}
                                className="text-[10px] font-semibold px-2 py-1 rounded border border-[var(--border-default)] hover:bg-[var(--bg-muted)] cursor-pointer transition-colors"
                              >
                                {isHi ? "✕ गलत था" : "✕ False"}
                              </button>
                              <button
                                onClick={() => sendFeedback(alert, "TREATED")}
                                className="text-[10px] font-semibold px-2 py-1 rounded border border-[var(--border-default)] hover:bg-[var(--bg-muted)] cursor-pointer transition-colors"
                              >
                                {isHi ? "🛠 इलाज हुआ" : "🛠 Treated"}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {alerts.length > 0 && (
              <div className="px-4 py-2 border-t border-[var(--border-default)] bg-[var(--bg-muted)]">
                <p className="text-[10px] text-[var(--text-muted)] text-center">
                  Showing {alerts.length} alert{alerts.length !== 1 ? "s" : ""} (newest first)
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
