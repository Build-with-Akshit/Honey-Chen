"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  BadgeCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Mail,
  Phone,
  Wallet,
  ShieldCheck,
  User,
  Clock,
  ExternalLink,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminVerificationsPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [data, setData] = useState<any>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_verifications");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });
  const [loading, setLoading] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_verifications");
        if (cached) return false;
      } catch {}
    }
    return true;
  });
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchQueue = async (silent = false) => {
    if (!silent && !data) setLoading(true);
    try {
      const res = await fetch("/api/admin/verifications", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem("hc_admin_verifications", JSON.stringify(json));
          } catch {}
        }
      }
    } catch (err) {
      console.error("Failed to load verifications queue", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(Boolean(data));
  }, []);

  const handleToggleVerification = async (userId: number, newStatus: boolean) => {
    setActionLoading(userId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isVerified: newStatus }),
      });
      if (res.ok) {
        setFeedback(`Successfully updated stakeholder status to ${newStatus ? "VERIFIED" : "UNVERIFIED"}`);
        // Optimistic cache update
        setData((prev: any) => {
          if (!prev) return prev;
          let pending = [...(prev.pending || [])];
          let verified = [...(prev.verified || [])];
          if (newStatus) {
            const moved = pending.find((u) => u.id === userId);
            pending = pending.filter((u) => u.id !== userId);
            if (moved) verified = [{ ...moved, isVerified: true }, ...verified];
          } else {
            const moved = verified.find((u) => u.id === userId);
            verified = verified.filter((u) => u.id !== userId);
            if (moved) pending = [{ ...moved, isVerified: false }, ...pending];
          }
          const nextState = { ...prev, pending, verified, pendingCount: pending.length };
          if (typeof window !== "undefined") {
            try { sessionStorage.setItem("hc_admin_verifications", JSON.stringify(nextState)); } catch {}
          }
          return nextState;
        });
        await fetchQueue(true);
      } else {
        setFeedback("Failed to update stakeholder status.");
      }
    } catch (err) {
      console.error("Verification toggle failed", err);
      setFeedback("Error occurred while updating verification.");
    } finally {
      setActionLoading(null);
    }
  };

  const pending = data?.pending || [];
  const verified = data?.verified || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "हितधारक सत्यापन एवं केवाईआई अनुमोदन" : "Stakeholder KYC & Accreditation Queue"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "केवीआईसी प्रोटोकॉल के अंतर्गत नए मधुमक्खी पालकों, प्रसंस्करण इकाइयों, वितरकों एवं प्रयोगशालाओं की जांच व अनुमोदन"
            : "Review and approve pending stakeholders before they can mint batches or issue FSSAI certificates"}
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Pending Queue Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Clock size={16} className="text-amber-600" />
            Pending Accreditation Review ({pending.length})
          </h2>
          <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-semibold">
            Action Required
          </span>
        </div>

        <Card className="!p-0 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-gray-500">Loading verification queue...</div>
          ) : pending.length === 0 ? (
            <div className="p-8 text-center">
              <CheckCircle2 size={32} className="mx-auto text-emerald-500 mb-1.5" />
              <p className="text-sm font-semibold text-gray-700">Verification Queue Clear</p>
              <p className="text-xs text-gray-400 mt-0.5">All registered supply chain actors have been reviewed and approved.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-default)]">
              {pending.map((user: any) => (
                <div key={user.id} className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold text-sm border border-amber-200 shrink-0">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900">{user.name}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200">
                          {user.role}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          Pending KYC
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Mail size={12} className="text-gray-400" />
                          {user.email}
                        </span>
                        {user.phone && (
                          <span className="flex items-center gap-1">
                            <Phone size={12} className="text-gray-400" />
                            {user.phone}
                          </span>
                        )}
                        <span className="text-gray-400">
                          Applied: {new Date(user.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      {user.walletAddress && (
                        <p className="mt-1 text-[11px] font-mono text-gray-500 flex items-center gap-1">
                          <Wallet size={11} className="text-gray-400" />
                          {user.walletAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleVerification(user.id, true)}
                      disabled={actionLoading === user.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <BadgeCheck size={14} />
                      {actionLoading === user.id ? "Verifying..." : "Approve & Verify"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Verified Stakeholders Directory */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <ShieldCheck size={16} className="text-emerald-600" />
          KVIC Verified Stakeholders ({verified.length})
        </h2>

        <Card className="!p-0 overflow-hidden">
          <div className="divide-y divide-[var(--border-default)]">
            {verified.map((user: any) => (
              <div key={user.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <div>
                    <span className="font-bold text-gray-900 text-sm">{user.name}</span>
                    <span className="ml-2 text-gray-400 font-mono">({user.email})</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700 border border-gray-200 uppercase">
                    {user.role}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Accredited
                  </span>
                  <button
                    onClick={() => handleToggleVerification(user.id, false)}
                    disabled={actionLoading === user.id}
                    className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                  >
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
