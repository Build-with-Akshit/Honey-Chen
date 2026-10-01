"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { Card } from "@/components/ui/Card";
import {
  Building2,
  Package,
  Scale,
  QrCode,
  Hexagon,
  BadgeCheck,
  MapPin,
  Activity,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Truck,
  FlaskConical,
  Store,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

import MapSkeleton from "./MapSkeleton";

const AdminMap = dynamic(() => import("./AdminMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export default function AdminDashboard() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [data, setData] = useState<{
    overview: any;
    recentEvents: any[];
  } | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_overview");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });

  const [clusters, setClusters] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_clusters");
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return [];
  });

  const [overviewLoading, setOverviewLoading] = useState(!data);
  const [clustersLoading, setClustersLoading] = useState(!clusters.length);

  const fetchOverview = async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        try {
          sessionStorage.setItem("hc_admin_overview", JSON.stringify(json));
        } catch {}
      }
    } catch (err) {
      console.error("Failed to fetch admin overview", err);
    } finally {
      setOverviewLoading(false);
    }
  };

  const fetchClusters = async () => {
    try {
      const res = await fetch("/api/clusters", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setClusters(json);
        try {
          sessionStorage.setItem("hc_admin_clusters", JSON.stringify(json));
        } catch {}
      }
    } catch (err) {
      console.error("Failed to fetch clusters", err);
    } finally {
      setClustersLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout;

    const loadAll = async () => {
      await Promise.all([fetchOverview(), fetchClusters()]);
      if (isMounted) {
        timer = setTimeout(loadAll, 15000);
      }
    };

    loadAll();

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  const overview = data?.overview;
  const recentEvents = data?.recentEvents || [];

  const stageCounts = overview?.stageCounts || {
    HARVESTED: 0,
    PROCESSING: 0,
    LAB_TESTING: 0,
    DISTRIBUTED: 0,
    RETAIL: 0,
  };

  const pipelineStages = [
    {
      id: "HARVESTED",
      label: isHindi ? "कटा हुआ (फार्म)" : "Harvested (Apiary)",
      count: stageCounts.HARVESTED,
      icon: <Hexagon size={16} />,
      color: "text-amber-700",
      bg: "bg-amber-50 border-amber-200",
      link: "/dashboard/admin/batches?status=HARVESTED",
    },
    {
      id: "PROCESSING",
      label: isHindi ? "प्रोसेसिंग / बॉटलिंग" : "Processing / Bottling",
      count: stageCounts.PROCESSING,
      icon: <Building2 size={16} />,
      color: "text-blue-700",
      bg: "bg-blue-50 border-blue-200",
      link: "/dashboard/admin/batches?status=PROCESSING",
    },
    {
      id: "LAB_TESTING",
      label: isHindi ? "एफएसएसएआई प्रमाणित" : "Lab Verified (FSSAI)",
      count: stageCounts.LAB_TESTING,
      icon: <FlaskConical size={16} />,
      color: "text-emerald-700",
      bg: "bg-emerald-50 border-emerald-200",
      link: "/dashboard/admin/batches",
    },
    {
      id: "DISTRIBUTED",
      label: isHindi ? "परिवहन / थोक" : "Logistics & Transit",
      count: stageCounts.DISTRIBUTED,
      icon: <Truck size={16} />,
      color: "text-indigo-700",
      bg: "bg-indigo-50 border-indigo-200",
      link: "/dashboard/admin/batches?status=DISTRIBUTED",
    },
    {
      id: "RETAIL",
      label: isHindi ? "स्टोर / खादी इंडिया" : "Retail & Store",
      count: stageCounts.RETAIL,
      icon: <Store size={16} />,
      color: "text-purple-700",
      bg: "bg-purple-50 border-purple-200",
      link: "/dashboard/admin/batches?status=RETAIL",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5">
              <ShieldCheck size={12} className="text-amber-700" />
              KVIC Honey Mission Governance
            </span>
            <span className="flex items-center gap-1 text-xs text-emerald-700 font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {overview?.blockchainReachable ? "Sepolia On-Chain Sync: Active" : "Audit Engine: Active"}
            </span>
          </div>
          <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)] mt-1.5">
            {isHindi ? "हनी-चेन कंट्रोल टावर" : "Supply Chain Control Tower"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {isHindi
              ? "फार्म से उपभोक्ता तक संपूर्ण शहद ट्रैसेबिलिटी, क्यूआर प्रमाणीकरण एवं आपूर्ति श्रृंखला निगरानी"
              : "End-to-end honey provenance, batch tracking, lab verification & consumer QR authentication"}
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/admin/batches"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors"
          >
            <Package size={14} />
            {isHindi ? "सभी बैच ट्रैक करें" : "Track All Batches"}
          </Link>
          <Link
            href="/dashboard/admin/organizations"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 transition-colors shadow-xs"
          >
            <Building2 size={14} />
            {isHindi ? "भागीदार संगठन" : "Organizations"}
          </Link>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <Card className="p-4 text-center hover:border-amber-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center mx-auto border border-amber-200">
            <Building2 size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-12 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-amber-900 font-[family-name:var(--font-outfit)] tabular-data">
              {overview?.totalOrganizations ?? 0}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "पंजीकृत संगठन" : "Registered Orgs"}
          </p>
        </Card>

        <Card className="p-4 text-center hover:border-blue-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center mx-auto border border-blue-200">
            <Package size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-12 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-blue-900 font-[family-name:var(--font-outfit)] tabular-data">
              {overview?.totalBatches ?? 0}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "कुल शहद बैच" : "Tracked Batches"}
          </p>
        </Card>

        <Card className="p-4 text-center hover:border-purple-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center mx-auto border border-purple-200">
            <Scale size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-16 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-purple-900 font-[family-name:var(--font-outfit)] tabular-data">
              {`${overview?.totalHoneyTons ?? "0.0"} T`}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "कुल शहद मात्रा" : "Total Honey Weight"}
          </p>
        </Card>

        <Card className="p-4 text-center hover:border-emerald-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
            <QrCode size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-12 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-emerald-900 font-[family-name:var(--font-outfit)] tabular-data">
              {overview?.totalQrScans ?? 0}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "उपभोक्ता स्कैन" : "Consumer QR Scans"}
          </p>
        </Card>

        <Card className="p-4 text-center hover:border-teal-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center mx-auto border border-teal-200">
            <Hexagon size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-16 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-teal-900 font-[family-name:var(--font-outfit)] tabular-data">
              {`${overview?.activeHives ?? 0} / ${overview?.totalClusters ?? 0}`}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "सक्रिय छत्ते / क्लस्टर" : "Hives / Clusters"}
          </p>
        </Card>

        <Card className="p-4 text-center hover:border-rose-400 transition-all">
          <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center mx-auto border border-rose-200">
            <BadgeCheck size={16} />
          </div>
          {overviewLoading ? (
            <span className="inline-block w-12 h-6 rounded skeleton mx-auto mt-2" />
          ) : (
            <p className="text-xl font-bold mt-2 text-rose-900 font-[family-name:var(--font-outfit)] tabular-data">
              {overview?.unverifiedUsersCount ?? 0}
            </p>
          )}
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {isHindi ? "लंबित सत्यापन" : "Pending KYC Queue"}
          </p>
        </Card>
      </div>

      {/* Live Supply Chain Pipeline Funnel */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Activity size={16} className="text-amber-600" />
              {isHindi ? "लाइव आपूर्ति श्रृंखला पाइपलाइन" : "Live Honey Supply Chain Pipeline"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isHindi
                ? "प्रत्येक चरण पर सक्रिय रूप से मौजूद शहद बैचों की लाइव स्थिति"
                : "Real-time distribution of batches across each critical supply chain stage"}
            </p>
          </div>
          <Link
            href="/dashboard/admin/batches"
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
          >
            {isHindi ? "विस्तृत ट्रैसेबिलिटी देखें" : "View Full Traceability"}
            <ArrowRight size={13} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {pipelineStages.map((stage, idx) => (
            <Link
              key={stage.id}
              href={stage.link}
              className={`p-3 rounded-xl border ${stage.bg} transition-all hover:scale-[1.02] hover:shadow-xs group`}
            >
              <div className="flex items-center justify-between">
                <span className={`p-1.5 rounded-lg bg-white/80 shadow-2xs ${stage.color}`}>
                  {stage.icon}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  Step {idx + 1}
                </span>
              </div>
              <p className="text-xl font-bold mt-2 text-gray-900 font-[family-name:var(--font-outfit)]">
                {stage.count}
                <span className="text-xs font-normal text-gray-500 ml-1">batches</span>
              </p>
              <p className="text-xs font-medium text-gray-700 mt-0.5 truncate">{stage.label}</p>
            </Link>
          ))}
        </div>
      </Card>

      {/* Stakeholders Breakdown Pills */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-[var(--text-muted)] font-semibold flex items-center gap-1 mr-1">
          <Building2 size={13} />
          {isHindi ? "पारितंत्र हितधारक:" : "Ecosystem Stakeholders:"}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-medium">
          🐝 Beekeepers: {overview?.roleCounts?.BEEKEEPER ?? 0}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 border border-blue-200 font-medium">
          🏭 Processors: {overview?.roleCounts?.PROCESSOR ?? 0}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
          🧪 Quality Labs: {overview?.roleCounts?.LAB ?? 0}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-900 border border-indigo-200 font-medium">
          🚚 Distributors: {overview?.roleCounts?.DISTRIBUTOR ?? 0}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-900 border border-cyan-200 font-medium">
          🏢 Wholesalers: {overview?.roleCounts?.WHOLESALER ?? 0}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-900 border border-purple-200 font-medium">
          🏪 Retailers: {overview?.roleCounts?.RETAILER ?? 0}
        </span>
      </div>

      {/* Map & Live Event Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Clusters & Geospatial Map */}
        <Card className="lg:col-span-2 !p-0 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
              <MapPin size={15} className="text-amber-600" />
              {isHindi ? "केवीआईसी बीकीपिंग क्लस्टर्स एवं भू-स्थानिक मानचित्र" : "KVIC Beekeeping Clusters & Geospatial Map"}
            </h2>
            <span className="text-xs text-[var(--text-muted)] font-mono">
              {clustersLoading ? (
                <span className="inline-block w-16 h-3 skeleton rounded" />
              ) : (
                `${clusters.length} ${isHindi ? "सक्रिय क्षेत्र" : "Active Regions"}`
              )}
            </span>
          </div>

          <div className="p-4 bg-[var(--bg-muted)] border-b border-[var(--border-default)]">
            {clustersLoading ? (
              <MapSkeleton isHindi={isHindi} />
            ) : (
              <AdminMap clusters={clusters} />
            )}
          </div>

          <div className="divide-y divide-[var(--border-default)] max-h-[360px] overflow-y-auto">
            {clustersLoading ? (
              <div className="divide-y divide-[var(--border-default)]">
                {[1, 2, 3].map((idx) => (
                  <div key={idx} className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="skeleton h-4 w-28 rounded" />
                        <div className="skeleton h-3 w-16 rounded" />
                      </div>
                      <div className="skeleton h-5 w-20 rounded" />
                    </div>
                    <div className="grid grid-cols-4 gap-2 pt-1">
                      {[1, 2, 3, 4].map((j) => (
                        <div key={j} className="space-y-1">
                          <div className="skeleton h-2.5 w-12 rounded" />
                          <div className="skeleton h-4 w-16 rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : clusters.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                {isHindi ? "कोई सक्रिय क्लस्टर नहीं मिला" : "No active clusters found."}
              </div>
            ) : (
              clusters.map((cluster) => (
                <div key={cluster.name} className="p-3.5 hover:bg-[var(--bg-muted)] transition-colors">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <span className="font-semibold text-sm text-[var(--text-primary)]">{cluster.name}</span>
                      <span className="text-xs text-[var(--text-muted)] ml-2">{cluster.state}</span>
                    </div>
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {cluster.totalProductionTons ?? cluster.production ?? 0} T Tracked
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-xs mt-2">
                    <div>
                      <span className="text-[var(--text-muted)] text-[11px] block">{isHindi ? "पालक" : "Beekeepers"}</span>
                      <p className="font-semibold text-[var(--text-primary)]">
                        {cluster.totalBeekeepers ?? cluster.beekeepers ?? 0}
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] text-[11px] block">{isHindi ? "छत्ते" : "Hives"}</span>
                      <p className="font-semibold text-[var(--text-primary)]">
                        {(cluster.totalHives ?? cluster.hives ?? 0)?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] text-[11px] block">{isHindi ? "बैच" : "Batches"}</span>
                      <p className="font-semibold text-[var(--text-primary)]">{cluster.batches ?? 0}</p>
                    </div>
                    <div>
                      <span className="text-[var(--text-muted)] text-[11px] block">{isHindi ? "औसत स्वास्थ्य" : "Colony Health"}</span>
                      <p className="font-semibold text-emerald-700">
                        {cluster.avgHealth ?? cluster.health ?? 0}%
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Real-time Supply Chain Events Stream */}
        <Card className="!p-0 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
              <Activity size={15} className="text-amber-600" />
              {isHindi ? "लाइव ऑडिट इवेंट स्ट्रीम" : "Live Audit Event Stream"}
            </h2>
            <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
              Real DB & Chain
            </span>
          </div>

          <div className="divide-y divide-[var(--border-default)] max-h-[580px] overflow-y-auto">
            {recentEvents.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--text-muted)]">
                No recent events found.
              </div>
            ) : (
              recentEvents.map((item) => (
                <div key={item.id} className="p-3.5 hover:bg-[var(--bg-muted)] transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center flex-shrink-0 text-sm border border-amber-200">
                      {item.stage === "HARVEST"
                        ? "🐝"
                        : item.stage === "PROCESSING"
                        ? "🏭"
                        : item.stage === "LAB_TESTING"
                        ? "🧪"
                        : item.stage === "DISTRIBUTED"
                        ? "🚚"
                        : "🏪"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-gray-900 truncate">
                          {item.batchId}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {item.timestamp ? new Date(item.timestamp).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : ""}
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 font-medium mt-0.5">
                        <span className="font-semibold text-amber-900">{item.stage}</span> by {item.actorName}
                      </p>
                      {item.location && (
                        <p className="text-[11px] text-gray-500 truncate mt-0.5 flex items-center gap-1">
                          <MapPin size={10} className="shrink-0 text-gray-400" />
                          {item.location}
                        </p>
                      )}
                      {item.txHash && (
                        <a
                          href={`https://sepolia.etherscan.io/tx/${item.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-[10px] text-blue-600 hover:text-blue-800 font-mono"
                        >
                          <ExternalLink size={9} />
                          {item.txHash.slice(0, 10)}...{item.txHash.slice(-6)}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
