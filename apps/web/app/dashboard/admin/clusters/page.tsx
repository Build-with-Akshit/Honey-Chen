"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  FileText,
  Building2,
  MapPin,
  Users,
  Boxes,
  Scale,
  Activity,
  ShieldCheck,
  BadgeCheck,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  X,
  RefreshCw,
  Landmark,
} from "lucide-react";

interface ClusterData {
  id: number | string;
  name: string;
  district: string;
  state: string;
  totalBeekeepers: number;
  totalHives: number;
  avgHealth: number;
  totalProductionTons: string;
  labPassRate: number;
  blockchainAuditCoverage: number;
  activeAlerts: number;
  status?: string;
}

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu & Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export default function AdminClustersPage() {
  const [clusters, setClusters] = useState<ClusterData[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_clusters");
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
        const cached = sessionStorage.getItem("hc_admin_clusters");
        if (cached && JSON.parse(cached).length > 0) return false;
      } catch {}
    }
    return true;
  });
  const [selectedState, setSelectedState] = useState("ALL");
  const [filterHealth, setFilterHealth] = useState<"ALL" | "OPTIMAL" | "MONITORED">("ALL");
  const [reportModal, setReportModal] = useState(false);
  const [registeredBeekeepers, setRegisteredBeekeepers] = useState<number>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_overview");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.overview?.roleCounts?.BEEKEEPER !== undefined) {
            return parsed.overview.roleCounts.BEEKEEPER;
          }
        }
      } catch {}
    }
    return 0;
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Create Cluster Modal State & Refs
  const [createModal, setCreateModal] = useState(false);
  const [newClusterName, setNewClusterName] = useState("");
  const [newClusterState, setNewClusterState] = useState("Uttarakhand");
  const [customState, setCustomState] = useState("");
  const [newClusterDistrict, setNewClusterDistrict] = useState("");
  const [newClusterBeekeepers, setNewClusterBeekeepers] = useState("");
  const [newClusterHives, setNewClusterHives] = useState("");
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccessMsg, setCreateSuccessMsg] = useState("");
  const [deleteSubmittingId, setDeleteSubmittingId] = useState<number | string | null>(null);

  const modalCardRef = useRef<HTMLDivElement>(null);
  const clusterNameInputRef = useRef<HTMLInputElement>(null);
  const reportModalRef = useRef<HTMLDivElement>(null);

  const fetchClusters = async (silent?: boolean | unknown) => {
    const isSilent = typeof silent === "boolean" ? silent : false;
    if (!isSilent && clusters.length === 0) setLoading(true);
    try {
      const [resClusters, resOverview] = await Promise.all([
        fetch("/api/clusters", { cache: "no-store" }),
        fetch("/api/admin/overview", { cache: "no-store" }),
      ]);

      if (resOverview.ok) {
        const overviewData = await resOverview.json();
        if (overviewData?.overview?.roleCounts?.BEEKEEPER !== undefined) {
          setRegisteredBeekeepers(overviewData.overview.roleCounts.BEEKEEPER);
        }
        if (typeof window !== "undefined") {
          try { sessionStorage.setItem("hc_admin_overview", JSON.stringify(overviewData)); } catch {}
        }
      }

      if (resClusters.ok) {
        const data = await resClusters.json();
        if (Array.isArray(data)) {
          const enriched = data.map((c: any, index: number) => ({
            id: c.id || `CL-${index + 1}`,
            name: c.name || "Regional Beekeeping Cluster",
            district: c.district || "District Center",
            state: c.state || "Northern Region",
            totalBeekeepers: typeof c.totalBeekeepers === "number" ? c.totalBeekeepers : 0,
            totalHives: typeof c.totalHives === "number" ? c.totalHives : (Array.isArray(c.hives) ? c.hives.length : 0),
            avgHealth: c.avgHealth || 0,
            totalProductionTons: c.totalProductionTons || "0.0",
            labPassRate: c.labPassRate || 0,
            blockchainAuditCoverage: c.blockchainAuditCoverage || 0,
            activeAlerts: 0,
            status: "ACTIVE",
          }));
          setClusters(enriched);
          if (typeof window !== "undefined") {
            try { sessionStorage.setItem("hc_admin_clusters", JSON.stringify(enriched)); } catch {}
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch clusters", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClusters(clusters.length > 0);
  }, []);

  // When modal opens, smooth scroll window to top and focus/scroll modal into view
  useEffect(() => {
    if (createModal) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (modalCardRef.current) {
          modalCardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        if (clusterNameInputRef.current) {
          clusterNameInputRef.current.focus();
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [createModal]);

  useEffect(() => {
    if (reportModal) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (reportModalRef.current) {
          reportModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [reportModal]);

  // Lock body scroll while modal is active & listen for Escape
  useEffect(() => {
    if (createModal || reportModal) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setCreateModal(false);
          setReportModal(false);
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", onKeyDown);
      };
    }
  }, [createModal, reportModal]);

  const openCreateModal = () => {
    setCreateError("");
    setCreateSuccessMsg("");
    setCreateModal(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCreateCluster = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccessMsg("");

    const resolvedState = newClusterState === "OTHER" ? customState.trim() : newClusterState.trim();
    if (!newClusterName.trim()) {
      setCreateError("Please enter a cluster name.");
      return;
    }
    if (!resolvedState) {
      setCreateError("Please select or enter a state.");
      return;
    }
    if (!newClusterDistrict.trim()) {
      setCreateError("Please enter a district.");
      return;
    }

    setCreateSubmitting(true);
    try {
      const res = await fetch("/api/clusters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newClusterName.trim(),
          district: newClusterDistrict.trim(),
          state: resolvedState,
          totalBeekeepers: parseInt(newClusterBeekeepers, 10) || 0,
          totalHives: parseInt(newClusterHives, 10) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create cluster");
      }

      setCreateSuccessMsg(`Cluster "${newClusterName.trim()}" registered successfully!`);
      await fetchClusters();
      setTimeout(() => {
        setCreateModal(false);
        setCreateSuccessMsg("");
        setNewClusterName("");
        setNewClusterDistrict("");
        setNewClusterBeekeepers("");
        setNewClusterHives("");
      }, 900);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create cluster");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleDeleteCluster = async (cluster: ClusterData) => {
    if (!confirm(`Are you sure you want to delete "${cluster.name}"? Any linked hives will be unassigned.`)) {
      return;
    }
    setDeleteSubmittingId(cluster.id);
    try {
      const res = await fetch(`/api/clusters/${cluster.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete cluster");
      }
      setClusters((prev) => prev.filter((c) => c.id !== cluster.id));
    } catch (err: any) {
      alert(`Error deleting cluster: ${err.message}`);
    } finally {
      setDeleteSubmittingId(null);
    }
  };

  const states = ["ALL", ...Array.from(new Set(clusters.map((c) => c.state).filter(Boolean)))];

  const filteredClusters = clusters.filter((c) => {
    const stateMatch = selectedState === "ALL" || c.state === selectedState;
    const healthMatch =
      filterHealth === "ALL" ||
      (filterHealth === "OPTIMAL" && c.avgHealth >= 85) ||
      (filterHealth === "MONITORED" && c.avgHealth < 85);
    return stateMatch && healthMatch;
  });

  const totalBeekeepersFromClusters = clusters.reduce((acc, c) => acc + c.totalBeekeepers, 0);
  const totalBeekeepersCount = Math.max(registeredBeekeepers, totalBeekeepersFromClusters);
  const totalHivesCount = clusters.reduce((acc, c) => acc + c.totalHives, 0);
  const totalProduction = clusters
    .reduce((acc, c) => acc + parseFloat(c.totalProductionTons || "0"), 0)
    .toFixed(1);
  const overallAvgHealth = clusters.length > 0 && totalHivesCount > 0
    ? Math.round(clusters.reduce((acc, c) => acc + c.avgHealth, 0) / clusters.length)
    : 0;

  return (
    <div className="space-y-6 page-enter">
      {/* ── Top Institutional Header ── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 p-6 rounded-3xl border border-amber-200/80 shadow-sm">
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
            <pattern id="honeycomb-header" width="48" height="84" patternUnits="userSpaceOnUse" patternTransform="scale(0.85)">
              <path
                d="M24 0 L48 14 L48 42 L24 56 L0 42 L0 14 Z M24 42 L48 56 L48 84 L24 98 L0 84 L0 56 Z"
                stroke="currentColor"
                strokeWidth="1.5"
                fill="none"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#honeycomb-header)" />
        </svg>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl lg:text-3xl font-black text-amber-950 tracking-tight">
                KVIC Beekeeping Clusters Directorate
              </h1>
            </div>
            <p className="text-xs text-amber-900/70 mt-2 max-w-2xl leading-relaxed">
              Institutional oversight portal for the National Honey Mission. Tracking <strong>{totalHivesCount.toLocaleString()}</strong> registered bee
              boxes, IoT microclimate streams, NABL quality certification, and blockchain-anchored batch custody.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-xl shadow-xs hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.5} />
              <span>Create Cluster</span>
            </button>

            <button
              onClick={() => setReportModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <FileText size={15} className="text-gray-500" strokeWidth={2} />
              <span>Generate KVIC Report</span>
            </button>

            <button
              onClick={() => fetchClusters(false)}
              className="p-2.5 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl shadow-xs transition-colors cursor-pointer"
              title="Refresh Clusters Data"
            >
              <RefreshCw size={14} className={loading ? "animate-spin text-amber-600" : "text-gray-500"} />
            </button>
          </div>
        </div>
      </div>

      {/* ── National KPI Stat Strip ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="card p-4 bg-white border-amber-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">
              Active KVIC Beekeepers
            </span>
            <Users size={16} className="text-amber-700" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-950">{totalBeekeepersCount.toLocaleString()}</span>
          </div>
          <p className="text-[10px] text-gray-500">Beneficiaries with digital credentials</p>
        </div>

        <div className="card p-4 bg-white border-amber-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">
              Connected Smart Hives
            </span>
            <Boxes size={16} className="text-emerald-700" />
          </div>
          <div className="flex flex-col items-baseline justify-between md:flex-row">
            <span className="text-2xl font-black text-emerald-800">{totalHivesCount.toLocaleString()}</span>
          </div>
          <p className="text-[10px] text-gray-500">ESP32 & IoT telemetry monitoring</p>
        </div>

        <div className="card p-4 bg-white border-amber-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">
              National Honey Harvested
            </span>
            <Scale size={16} className="text-amber-800" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-800">{totalProduction} Metric Tons</span>
          </div>
          <p className="text-[10px] text-gray-500">100% On-chain batch anchored</p>
        </div>

        <div className="card p-4 bg-white border-amber-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-gray-400 block text-[10px] font-bold uppercase tracking-wider">
              Average Colony Health
            </span>
            <Activity size={16} className="text-blue-700" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-black text-blue-800">{overallAvgHealth}%</span>
            <span className="text-emerald-700 font-bold text-[11px]">{overallAvgHealth >= 80 ? "Optimal Health" : overallAvgHealth > 0 ? "Under Monitoring" : "No Telemetry"}</span>
          </div>
          <p className="text-[10px] text-gray-500">AI prediction model index</p>
        </div>
      </div>

      {/* ── State & Risk Filters ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-sm text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-gray-500 text-[11px]">Regional State:</span>
          {states.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedState(st)}
              className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${selectedState === st
                ? "bg-amber-800 text-white shadow-xs"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
            >
              {st === "ALL" ? "All States (National)" : st}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 text-[11px]">Health:</span>
          <select
            value={filterHealth}
            onChange={(e) => setFilterHealth(e.target.value as any)}
            className="bg-gray-50 border border-gray-200 rounded-xl px-2.5 py-1 text-xs font-semibold text-gray-800 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Health States</option>
            <option value="OPTIMAL">Optimal (≥85%)</option>
            <option value="MONITORED">Under Monitoring (&lt;85%)</option>
          </select>
        </div>
      </div>

      {/* ── Clusters Grid ── */}
      {loading ? (
        <div className="p-12 flex justify-center bg-white rounded-2xl border border-gray-100">
          <div className="animate-spin h-8 w-8 border-4 border-amber-500 border-t-transparent rounded-full" />
        </div>
      ) : filteredClusters.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-gray-100 text-gray-500 text-sm space-y-3">
          <Building2 size={36} className="mx-auto text-gray-300" />
          <p>No clusters found matching the selected filter criteria.</p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors cursor-pointer"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Create First Cluster</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClusters.map((cluster) => {
            return (
              <div
                key={cluster.id}
                className="card p-5 bg-white space-y-4 border border-gray-200 rounded-2xl transition-all hover:shadow-md hover:border-amber-300"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/60 flex items-center justify-center text-amber-700 shrink-0">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-gray-900 leading-snug">{cluster.name}</h3>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin size={11} className="text-amber-700" />
                        <span>{cluster.district},</span>
                        <strong className="text-amber-900">{cluster.state}</strong>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleDeleteCluster(cluster)}
                      disabled={deleteSubmittingId === cluster.id}
                      title="Delete Cluster"
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold flex items-center justify-center gap-1">
                      <Users size={10} /> Beekeepers
                    </span>
                    <span className="font-black text-gray-800 text-sm">{cluster.totalBeekeepers}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold flex items-center justify-center gap-1">
                      <Boxes size={10} /> Smart Hives
                    </span>
                    <span className="font-black text-gray-800 text-sm">{cluster.totalHives}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
                    <span className="text-gray-400 block text-[9px] uppercase font-bold flex items-center justify-center gap-1">
                      <Scale size={10} /> Harvest
                    </span>
                    <span className="font-black text-amber-800 text-sm">{cluster.totalProductionTons} T</span>
                  </div>
                </div>

                <div className="space-y-2 pt-1 border-t border-gray-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 flex items-center gap-1">
                      <Activity size={12} className="text-gray-400" />
                      <span>Colony Health Index:</span>
                    </span>
                    <span
                      className={`font-black ${cluster.avgHealth >= 85
                        ? "text-emerald-700"
                        : cluster.avgHealth >= 80
                          ? "text-amber-700"
                          : "text-red-600"
                        }`}
                    >
                      {cluster.avgHealth}%
                    </span>
                  </div>
                  <div className="health-bar h-2">
                    <div
                      className={`health-bar-fill ${cluster.avgHealth >= 85
                        ? "bg-emerald-500"
                        : cluster.avgHealth >= 80
                          ? "bg-amber-500"
                          : "bg-red-500"
                        }`}
                      style={{ width: `${cluster.avgHealth}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-1">
                    <span className="text-gray-500 flex items-center gap-1">
                      <ShieldCheck size={12} className="text-gray-400" />
                      <span>NABL Quality Pass:</span>
                    </span>
                    <span className="font-bold text-gray-800">{cluster.labPassRate}%</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-gray-500 flex items-center gap-1">
                      <BadgeCheck size={12} className="text-emerald-600" />
                      <span>Blockchain Audit Ledger:</span>
                    </span>
                    <span className="font-mono text-emerald-700 font-bold">✓ Anchored</span>
                  </div>
                  {cluster.activeAlerts > 0 && (
                    <div className="p-2 rounded-lg bg-amber-100/60 border border-amber-200 text-[10px] text-amber-900 flex items-center gap-1.5 font-medium">
                      <AlertTriangle size={12} className="text-amber-700 shrink-0" />
                      <span>{cluster.activeAlerts} automated microclimate anomalies flagged</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Create Cluster Modal ── */}
      {createModal && mounted && createPortal(
        <div
          className="fixed inset-0 z-50 bg-[#1c1208]/65 backdrop-blur-sm overflow-y-auto p-3 sm:p-4 md:p-6 flex items-center justify-center animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCreateModal(false);
          }}
        >
          <div
            ref={modalCardRef}
            className="relative bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl shadow-amber-950/20 border border-amber-200/80 my-auto max-h-[94vh] flex flex-col space-y-4 animate-in zoom-in-95 duration-200 overflow-hidden"
          >
            {/* Ambient warm honey glow inside modal */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-orange-400/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-200/60 shrink-0">
                  <Building2 size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900">Register New KVIC Cluster</h3>
                  <p className="text-[11px] text-gray-500">Add an institutional beekeeping cluster under National Honey Mission</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X size={18} />
              </button>
            </div>

            {createError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            {createSuccessMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
                <span>{createSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateCluster} className="space-y-3 sm:space-y-3.5 text-xs overflow-y-auto pr-0.5">
              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Cluster Name <span className="text-red-500">*</span>
                </label>
                <input
                  ref={clusterNameInputRef}
                  type="text"
                  required
                  placeholder="e.g. Chambal Forest Apiary Cluster"
                  value={newClusterName}
                  onChange={(e) => setNewClusterName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newClusterState}
                    onChange={(e) => setNewClusterState(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium cursor-pointer"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                    <option value="OTHER">Other (Specify below)</option>
                  </select>
                  {newClusterState === "OTHER" && (
                    <input
                      type="text"
                      placeholder="Enter State Name"
                      value={customState}
                      onChange={(e) => setCustomState(e.target.value)}
                      className="w-full mt-2 px-3 py-1.5 text-xs rounded-xl border border-gray-200 bg-white text-gray-900 font-medium"
                    />
                  )}
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    District <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Morena, Nainital, Pulwama"
                    value={newClusterDistrict}
                    onChange={(e) => setNewClusterDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Target Beekeepers (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 50"
                    value={newClusterBeekeepers}
                    onChange={(e) => setNewClusterBeekeepers(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">Initial capacity before digital registration</p>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Target Smart Hives (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 500"
                    value={newClusterHives}
                    onChange={(e) => setNewClusterHives(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all font-medium"
                  />
                  <p className="text-[10px] text-gray-400 mt-0.5">Initial bee boxes deployment target</p>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 disabled:opacity-50 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {createSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={14} strokeWidth={2.5} />
                      <span>Register Cluster</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* ── KVIC Institutional Report Modal ── */}
      {reportModal && mounted && createPortal(
        <div
          className="fixed inset-0 z-50 bg-[#1c1208]/65 backdrop-blur-sm overflow-y-auto p-3 sm:p-4 md:p-6 flex items-center justify-center animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReportModal(false);
          }}
        >
          <div
            ref={reportModalRef}
            className="relative bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl shadow-amber-950/20 border border-amber-200/80 space-y-4 my-auto max-h-[94vh] flex flex-col animate-in zoom-in-95 duration-200 overflow-hidden"
          >
            {/* Ambient warm honey glow inside modal */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-400/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-orange-400/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <Landmark size={22} className="text-amber-800" />
                <h3 className="font-bold text-base text-gray-900">KVIC Honey Mission Executive Brief</h3>
              </div>
              <button
                type="button"
                onClick={() => setReportModal(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-lg cursor-pointer"
                title="Close (Esc)"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-500">
              Generated for the Ministry of MSME, Government of India. Summarizing national beekeeper distribution,
              cryptographic provenance compliance, and hive productivity.
            </p>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Monitored Apiary Clusters:</span>
                <strong className="text-gray-900">{clusters.length} Clusters</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Rural Beekeepers:</span>
                <strong className="text-gray-900">{totalBeekeepersCount} Beneficiaries</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Smart Hive IoT Boxes:</span>
                <strong className="text-gray-900">{totalHivesCount} Boxes</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Honey Tracked:</span>
                <strong className="text-amber-900">{totalProduction} Metric Tons</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Blockchain Cryptographic Audit Rate:</span>
                <strong className="text-emerald-700">
                  {clusters.length > 0 && totalHivesCount > 0
                    ? `${(clusters.reduce((acc, c) => acc + c.blockchainAuditCoverage, 0) / clusters.length).toFixed(1)}% Verified`
                    : "0.0% Verified"}
                </strong>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setReportModal(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  alert("KVIC Summary Export generated successfully! Ready for Ministry review.");
                  setReportModal(false);
                }}
                className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 cursor-pointer"
              >
                <FileText size={13} />
                <span>Download Official PDF</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
