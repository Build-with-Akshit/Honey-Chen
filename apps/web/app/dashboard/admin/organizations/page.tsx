"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  Building2,
  Users,
  Factory,
  FlaskConical,
  Truck,
  Store,
  Wallet,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  Package,
  Calendar,
  ExternalLink,
  ShoppingBag,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const TABS = [
  { id: "ALL", label: "All Organizations", icon: Building2 },
  { id: "BEEKEEPER", label: "Beekeepers", icon: Users },
  { id: "PROCESSOR", label: "Processors", icon: Factory },
  { id: "LAB", label: "Quality Labs", icon: FlaskConical },
  { id: "DISTRIBUTOR", label: "Distributors", icon: Truck },
  { id: "WHOLESALER", label: "Wholesalers", icon: ShoppingBag },
  { id: "RETAILER", label: "Retailers", icon: Store },
];

export default function AdminOrganizationsPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [activeTab, setActiveTab] = useState("ALL");
  const [organizations, setOrganizations] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_orgs_ALL");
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
        const cached = sessionStorage.getItem("hc_admin_orgs_ALL");
        if (cached && JSON.parse(cached).length > 0) return false;
      } catch {}
    }
    return true;
  });

  const fetchOrganizations = async (role: string, silent = false) => {
    if (!silent) setLoading(true);
    try {
      const url = role === "ALL" ? "/api/admin/organizations" : `/api/admin/organizations?role=${role}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrganizations(data);
        if (typeof window !== "undefined") {
          try { sessionStorage.setItem(`hc_admin_orgs_${role}`, JSON.stringify(data)); } catch {}
        }
      } else {
        setOrganizations([]);
      }
    } catch (err) {
      console.error("Failed to fetch organizations", err);
      setOrganizations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let hasCache = false;
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem(`hc_admin_orgs_${activeTab}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) {
            setOrganizations(parsed);
            setLoading(false);
            hasCache = true;
          }
        }
      } catch {}
    }
    fetchOrganizations(activeTab, hasCache);
  }, [activeTab]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "आपूर्ति श्रृंखला संगठन एवं हितधारक" : "Supply Chain Organizations & Stakeholders"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "केवीआईसी प्रमाणित मधुमक्खी पालक, प्रसंस्करण इकाइयां, गुणवत्ता प्रयोगशालाएं, वितरक एवं खुदरा विक्रेता"
            : "Directory of all registered actors across the honey provenance ecosystem"}
        </p>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-1 border-b border-[var(--border-default)] no-scrollbar">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-amber-500 text-white shadow-2xs"
                  : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <Icon size={14} className="shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Organizations List */}
      <Card className="!p-0 overflow-hidden">
        {loading ? (
          <div className="p-8 sm:p-12 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-[3px] border-[var(--honey-500)] border-t-transparent animate-spin" />
          </div>
        ) : organizations.length === 0 ? (
          <div className="p-8 sm:p-12 text-center">
            <Building2 size={32} className="mx-auto text-gray-400 mb-2" />
            <p className="text-sm font-semibold text-gray-700">No organizations registered under this role.</p>
            <p className="text-xs text-gray-500 mt-0.5">New actors will appear here upon registration & KYC accreditation.</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-default)]">
            {organizations.map((org) => {
              const roleBadgeColor =
                org.role === "BEEKEEPER"
                  ? "bg-amber-100 text-amber-800 border-amber-300"
                  : org.role === "PROCESSOR"
                  ? "bg-blue-100 text-blue-800 border-blue-300"
                  : org.role === "LAB"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : org.role === "DISTRIBUTOR"
                  ? "bg-indigo-100 text-indigo-800 border-indigo-300"
                  : org.role === "WHOLESALER"
                  ? "bg-cyan-100 text-cyan-800 border-cyan-300"
                  : "bg-purple-100 text-purple-800 border-purple-300";

              return (
                <div
                  key={org.id}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4 hover:bg-[var(--bg-muted)] transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0 w-full md:w-auto md:min-w-[260px]">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-white font-bold flex items-center justify-center text-sm shadow-2xs shrink-0">
                      {org.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-gray-900 truncate">{org.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider shrink-0 ${roleBadgeColor}`}>
                          {org.role}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                        <span className="flex items-center gap-1 break-all sm:break-normal">
                          <Mail size={12} className="text-gray-400 shrink-0" />
                          {org.email}
                        </span>
                        {org.phone && (
                          <span className="flex items-center gap-1 shrink-0">
                            <Phone size={12} className="text-gray-400 shrink-0" />
                            {org.phone}
                          </span>
                        )}
                        <span className="flex items-center gap-1 shrink-0">
                          <Calendar size={12} className="text-gray-400 shrink-0" />
                          Joined {new Date(org.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                        </span>
                      </div>

                      {org.walletAddress ? (
                        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 w-fit max-w-full">
                          <Wallet size={12} className="shrink-0" />
                          <span className="truncate">{org.walletAddress.slice(0, 10)}...{org.walletAddress.slice(-8)}</span>
                          <a
                            href={`https://sepolia.etherscan.io/address/${org.walletAddress}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-700 hover:text-emerald-900 ml-1 shrink-0"
                            title="View on Sepolia Etherscan"
                          >
                            <ExternalLink size={10} />
                          </a>
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-gray-400 font-medium">
                          No Web3 Wallet Linked
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-6 text-xs w-full md:w-auto pt-3 md:pt-0 border-t border-gray-100 md:border-0">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="text-left md:text-right">
                        <span className="text-gray-400 text-[11px] flex items-center gap-1 justify-start md:justify-end">
                          <Package size={12} />
                          {org.role === "BEEKEEPER"
                            ? isHindi
                              ? "कुल बैच"
                              : "Batches"
                            : isHindi
                              ? "हैंडल किए गए बैच"
                              : "Batches Handled"}
                        </span>
                        <span className="text-sm font-bold text-gray-900">{org.batchesHandled}</span>
                      </div>

                      {org.hivesCount > 0 && (
                        <div className="text-left md:text-right">
                          <span className="text-gray-400 text-[11px] block">Active Hives</span>
                          <span className="text-sm font-bold text-amber-700">{org.hivesCount}</span>
                        </div>
                      )}

                      {org.testsConducted > 0 && (
                        <div className="text-left md:text-right">
                          <span className="text-gray-400 text-[11px] block">Lab Tests</span>
                          <span className="text-sm font-bold text-emerald-700">{org.testsConducted}</span>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0">
                      {org.isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 size={13} className="text-emerald-600" />
                          KVIC Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                          <AlertCircle size={13} className="text-amber-600" />
                          Pending KYC
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
