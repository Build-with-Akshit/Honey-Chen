"use client";

import { useEffect, useState, useTransition } from "react";
import {
  Users,
  Package,
  Hexagon,
  Building2,
  FlaskConical,
  Activity,
  QrCode,
  Cpu,
  Sparkles,
  Link2Off,
  Eye,
  Edit3,
  Trash2,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  X,
  Shield,
  ArrowRight,
  Database,
  Lock,
  ExternalLink,
  Layers,
  ChevronRight,
  GitBranch,
  Network,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";

type EntityKey =
  | "users"
  | "batches"
  | "hives"
  | "clusters"
  | "qualityTests"
  | "events"
  | "jars"
  | "scans"
  | "sensors"
  | "ai"
  | "lineage"
  | "batchHives"
  | "feedback"
  | "chatSessions"
  | "encryptedChats";

const ENTITY_CONFIGS: {
  key: EntityKey;
  label: string;
  icon: any;
  description: string;
  color: string;
}[] = [
  { key: "users", label: "Users & Auth", icon: Users, description: "All stakeholders, roles, passwords & permissions", color: "from-blue-500 to-indigo-600" },
  { key: "batches", label: "Honey Batches", icon: Package, description: "Harvested batches, blockchain anchors & QR links", color: "from-amber-500 to-orange-600" },
  { key: "hives", label: "Smart Hives", icon: Hexagon, description: "IoT bee boxes, assigned beekeepers & clusters", color: "from-emerald-500 to-teal-600" },
  { key: "clusters", label: "Clusters", icon: Building2, description: "KVIC regional apiary clusters & directorates", color: "from-purple-500 to-violet-600" },
  { key: "qualityTests", label: "Lab Tests", icon: FlaskConical, description: "NABL lab parameters, purity & certificates", color: "from-cyan-500 to-blue-600" },
  { key: "events", label: "Supply Chain", icon: Activity, description: "Chronological custody events & transaction hashes", color: "from-rose-500 to-red-600" },
  { key: "jars", label: "Jar Units", icon: Layers, description: "Serialized consumer jars & packing units", color: "from-amber-600 to-yellow-600" },
  { key: "scans", label: "QR Scans", icon: QrCode, description: "Consumer verification scan telemetry", color: "from-fuchsia-500 to-pink-600" },
  { key: "sensors", label: "IoT Telemetry", icon: Cpu, description: "Live temperature, humidity & acoustic readings", color: "from-sky-500 to-cyan-600" },
  { key: "ai", label: "AI Predictions", icon: Sparkles, description: "XGBoost colony health & productivity forecasts", color: "from-emerald-600 to-green-700" },
  { key: "lineage", label: "DAG Lineage", icon: GitBranch, description: "Batch provenance DAG tree, nodes & cryptographic hashes", color: "from-teal-600 to-cyan-700" },
  { key: "batchHives", label: "Batch ↔ Hives", icon: Network, description: "Multi-hive origin extraction weights & mappings", color: "from-orange-600 to-amber-700" },
  { key: "feedback", label: "Alert Feedback", icon: ShieldCheck, description: "Beekeeper confirmation on colony risks & treatments", color: "from-red-600 to-rose-700" },
  { key: "chatSessions", label: "Agronomist Chats", icon: MessageSquare, description: "AI Agronomist advisory sessions & hive topics", color: "from-indigo-600 to-purple-700" },
  { key: "encryptedChats", label: "Encrypted Chats", icon: Lock, description: "AES-256 encrypted chat messages & auth tags", color: "from-stone-600 to-zinc-700" },
];

export default function DevControlCenter() {
  const [activeTab, setActiveTab] = useState<EntityKey>("users");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const fetchEntities = async (tab: EntityKey, search = "") => {
    setLoading(true);
    setItems([]);
    setStatusMessage(null);
    try {
      const url = new URL("/api/dev/entities", window.location.origin);
      url.searchParams.set("entity", tab);
      if (search.trim()) url.searchParams.set("search", search.trim());

      const res = await fetch(url.toString());
      const data = await res.json();
      if (data.success) {
        setItems(data.data || []);
      } else {
        const friendlyError = data.error?.includes("Can't reach database server")
          ? "Supabase Database Connection Timeout: Connection pooler port 6543 took longer to respond. Click the refresh button to reconnect."
          : data.error || "Failed to fetch entity records.";
        setStatusMessage({ type: "error", text: friendlyError });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Network error fetching records." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntities(activeTab, searchQuery);
  }, [activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEntities(activeTab, searchQuery);
  };

  const handleImpersonate = async (user: any) => {
    if (!confirm(`Impersonate "${user.name}" (${user.role})?\n\nYou will be seamlessly redirected to their actual dashboard.`)) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/dev/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });
      const data = await res.json();
      if (data.success && data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        alert(data.error || "Failed to impersonate user.");
        setLoading(false);
      }
    } catch (e: any) {
      alert("Error during impersonation: " + e.message);
      setLoading(false);
    }
  };

  const handleUnlinkBlockchain = async (batch: any) => {
    const confirmation = confirm(
      `UNLINK BLOCKCHAIN REFERENCE for Batch ${batch.batchId}?\n\n` +
      `Current on-chain reference:\n${batch.blockchainTx || "(No tx stored)"}\n\n` +
      `This will cleanly detach the transaction reference from the database and related supply chain events. ` +
      `The immutable block on Ethereum nodes remains untouched, but HoneyChain will treat this batch as unblocked.`
    );
    if (!confirmation) return;

    setLoading(true);
    try {
      const res = await fetch("/api/dev/unlink-blockchain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchId: batch.batchId }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: data.message });
        fetchEntities(activeTab, searchQuery);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to unlink blockchain." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteItem = async (entity: EntityKey, id: number) => {
    if (!confirm(`DELETE record #${id} from ${entity}?\n\nCascading cleanup will safely detach or remove dependent links in the database.`)) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/dev/entities?entity=${entity}&id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Successfully deleted #${id} from ${entity}.` });
        fetchEntities(activeTab, searchQuery);
        if (selectedItem?.id === id) setSelectedItem(null);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to delete record." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setLoading(true);
    try {
      const res = await fetch("/api/dev/entities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: activeTab,
          id: editingItem.id,
          data: editingItem,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Updated record #${editingItem.id} in ${activeTab}.` });
        setEditingItem(null);
        fetchEntities(activeTab, searchQuery);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to update record." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  const currentTabConfig = ENTITY_CONFIGS.find((c) => c.key === activeTab)!;

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Top Cyber Command Bar */}
      <header className="border-b border-stone-800 bg-stone-900/80 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20 text-black font-black text-lg">
            🍯
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                DEV CONTROL CENTER
                <span className="text-[10px] uppercase font-mono tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/40 px-1.5 py-0.5 rounded">
                  Super Admin
                </span>
              </h1>
            </div>
            <p className="text-xs text-stone-400">
              HoneyChain Universal Multi-Tenant Data & Blockchain Management Plane
            </p>
          </div>
        </div>

        {/* Live Environment Badges */}
        <div className="flex items-center gap-2 text-xs">
          <div className="hidden sm:flex items-center gap-2 bg-stone-800/80 border border-stone-700/60 px-3 py-1 rounded-full text-stone-300">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-stone-400">DB:</span>
            <span className="font-mono text-stone-200">Supabase PG</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <div className="hidden md:flex items-center gap-2 bg-stone-800/80 border border-stone-700/60 px-3 py-1 rounded-full text-stone-300">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-stone-400">Env:</span>
            <span className="font-mono text-amber-300 font-semibold">DEV GOD MODE</span>
          </div>

          <a
            href="/dashboard/admin"
            className="flex items-center gap-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 px-3 py-1.5 rounded-lg border border-stone-700 text-xs font-medium transition-colors"
          >
            Admin Portal <ExternalLink className="w-3 h-3 text-stone-400" />
          </a>

          <a
            href="/dashboard/beekeeper"
            className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors shadow-sm"
          >
            Beekeeper Portal <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </header>

      {/* Main Dev Console Grid */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Entity Tabs Sidebar */}
        <nav aria-label="Dev entities" className="w-full md:w-64 lg:w-72 bg-stone-900/40 border-r border-stone-800/80 p-3 space-y-1 shrink-0 overflow-y-auto max-h-[30vh] md:max-h-none">
          <div className="px-2 py-1.5 text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Entities & Tables ({ENTITY_CONFIGS.length})
          </div>
          {ENTITY_CONFIGS.map((config) => {
            const Icon = config.icon;
            const isActive = activeTab === config.key;
            return (
              <button
                key={config.key}
                onClick={() => {
                  setActiveTab(config.key);
                  setSearchQuery("");
                  setSelectedItem(null);
                  setEditingItem(null);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs font-medium transition-all ${
                  isActive
                    ? "bg-stone-800 text-white shadow-md border border-stone-700/80"
                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/40"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-amber-500 text-stone-950 font-bold"
                        : "bg-stone-800 text-stone-400"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <div className="font-semibold">{config.label}</div>
                    <div className="text-[10px] text-stone-400 truncate">
                      {config.description}
                    </div>
                  </div>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-amber-400 shrink-0" />}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-stone-800/80 px-2 text-[11px] text-stone-400">
            <p className="font-semibold text-stone-400 mb-1">Production Isolation</p>
            <p className="leading-relaxed">
              Toggle <code className="text-amber-400 font-mono">ENABLE_DEV_ADMIN=false</code> in production to completely disable this plane.
            </p>
          </div>
        </nav>

        {/* Right Dynamic Workbench */}
        <main className="flex-1 flex flex-col min-w-0 bg-stone-950 overflow-hidden">
          {/* Action Bar & Universal Search */}
          <div className="p-4 lg:px-6 border-b border-stone-800 bg-stone-900/30 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-stone-800 border border-stone-700">
                <currentTabConfig.icon className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  {currentTabConfig.label}
                  <span className="text-xs font-mono font-normal text-stone-400 bg-stone-800 px-2 py-0.5 rounded">
                    {items.length} records loaded
                  </span>
                </h2>
                <p className="text-xs text-stone-400">
                  {currentTabConfig.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-md">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${currentTabConfig.label} by name, ID, or text...`}
                  className="w-full bg-stone-900 border border-stone-700/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500/80 transition-colors"
                />
              </form>
              <button
                onClick={() => fetchEntities(activeTab, searchQuery)}
                disabled={loading}
                title="Refresh from PostgreSQL"
                className="p-2 rounded-lg bg-stone-900 border border-stone-700 hover:bg-stone-800 text-stone-300 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-amber-400" : ""}`} />
              </button>
            </div>
          </div>

          {/* Status Message Notification */}
          {statusMessage && (
            <div
              className={`mx-4 lg:mx-6 mt-4 p-3 rounded-lg flex items-center justify-between text-xs border animate-in fade-in ${
                statusMessage.type === "success"
                  ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                  : "bg-red-950/40 border-red-500/40 text-red-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {statusMessage.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
              <button
                onClick={() => setStatusMessage(null)}
                className="hover:opacity-75 text-stone-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Main Records Table / View */}
          <div className="flex-1 overflow-auto p-4 lg:p-6">
            {loading && items.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-stone-500 gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-amber-400" />
                <p className="text-xs">Querying Supabase PostgreSQL via Prisma...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-stone-500 gap-2 border border-dashed border-stone-800 rounded-xl">
                <Search className="w-6 h-6 text-stone-600" />
                <p className="text-xs font-medium">No records found for {currentTabConfig.label}.</p>
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      fetchEntities(activeTab, "");
                    }}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    Clear search filter
                  </button>
                )}
              </div>
            ) : (
              <div className="border border-stone-800 rounded-xl overflow-hidden bg-stone-900/20 shadow-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-stone-900/70 border-b border-stone-800 text-stone-400 font-mono text-[11px] uppercase tracking-wider">
                      <th className="py-3 px-4"># ID</th>
                      {renderTableHeaders(activeTab)}
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/60 font-sans">
                    {items.map((item) => (
                      <tr
                        key={item.id || item.batchId || Math.random()}
                        className="hover:bg-stone-800/40 transition-colors group"
                      >
                        <td className="py-3 px-4 font-mono text-stone-400 text-[11px]">
                          #{item.id}
                        </td>
                        {renderTableCells(activeTab, item)}
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                            {/* Impersonate button if User */}
                            {activeTab === "users" && (
                              <button
                                onClick={() => handleImpersonate(item)}
                                title={`Impersonate / View as ${item.name}`}
                                className="flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/30 px-2 py-1 rounded text-[11px] font-semibold transition-all"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View As</span>
                              </button>
                            )}

                            {/* Unlink Blockchain button if Batch */}
                            {activeTab === "batches" && item.blockchainTx && (
                              <button
                                onClick={() => handleUnlinkBlockchain(item)}
                                title="Safely unlink transaction reference without deleting immutable chain block"
                                className="flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/30 px-2 py-1 rounded text-[11px] font-semibold transition-all"
                              >
                                <Link2Off className="w-3 h-3" />
                                <span>Unlink Chain</span>
                              </button>
                            )}

                            {/* Edit Button */}
                            <button
                              onClick={() => setEditingItem({ ...item })}
                              title="Edit record"
                              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteItem(activeTab, item.id)}
                              title="Delete record with cascading cleanup"
                              className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-800 text-red-400 hover:text-white border border-red-800/40 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Edit Record Slide-in Drawer / Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-end animate-in fade-in">
          <div className="w-full max-w-xl h-full bg-stone-900 border-l border-stone-800 p-6 flex flex-col shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-stone-800">
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-amber-400 bg-amber-950/60 border border-amber-800/60 px-2 py-0.5 rounded">
                  Edit {activeTab} #{editingItem.id}
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  Mutate Record in Supabase
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg bg-stone-800 text-stone-400 hover:text-white hover:bg-stone-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="flex-1 py-4 space-y-4 text-xs">
              {renderEditFormFields(activeTab, editingItem, setEditingItem)}

              <div className="pt-6 border-t border-stone-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-lg bg-stone-800 text-stone-300 hover:bg-stone-700 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
                >
                  {loading ? "Saving to Database..." : "Save Changes to PostgreSQL"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------- Helper Render Functions for Clean Modular Code ---------------- //

function renderTableHeaders(tab: EntityKey) {
  switch (tab) {
    case "users":
      return (
        <>
          <th className="py-3 px-4">Name</th>
          <th className="py-3 px-4">Email</th>
          <th className="py-3 px-4">Role</th>
          <th className="py-3 px-4">Phone</th>
          <th className="py-3 px-4">Counts</th>
        </>
      );
    case "batches":
      return (
        <>
          <th className="py-3 px-4">Batch ID</th>
          <th className="py-3 px-4">Honey Type</th>
          <th className="py-3 px-4">Beekeeper</th>
          <th className="py-3 px-4">Qty</th>
          <th className="py-3 px-4">Status</th>
          <th className="py-3 px-4">Blockchain Anchor</th>
        </>
      );
    case "hives":
      return (
        <>
          <th className="py-3 px-4">Hive Code</th>
          <th className="py-3 px-4">Beekeeper</th>
          <th className="py-3 px-4">Cluster</th>
          <th className="py-3 px-4">Location</th>
          <th className="py-3 px-4">Telemetry</th>
        </>
      );
    case "clusters":
      return (
        <>
          <th className="py-3 px-4">Cluster Name</th>
          <th className="py-3 px-4">District</th>
          <th className="py-3 px-4">State</th>
          <th className="py-3 px-4">Beekeepers</th>
          <th className="py-3 px-4">Hives</th>
        </>
      );
    case "qualityTests":
      return (
        <>
          <th className="py-3 px-4">Batch</th>
          <th className="py-3 px-4">Moisture</th>
          <th className="py-3 px-4">Sucrose</th>
          <th className="py-3 px-4">Fructose</th>
          <th className="py-3 px-4">HMF</th>
          <th className="py-3 px-4">Result</th>
        </>
      );
    case "events":
      return (
        <>
          <th className="py-3 px-4">Batch</th>
          <th className="py-3 px-4">Stage</th>
          <th className="py-3 px-4">Actor</th>
          <th className="py-3 px-4">Location</th>
          <th className="py-3 px-4">Tx Hash</th>
        </>
      );
    case "jars":
      return (
        <>
          <th className="py-3 px-4">Jar Serial</th>
          <th className="py-3 px-4">Batch</th>
          <th className="py-3 px-4">Net Wt</th>
          <th className="py-3 px-4">Scans</th>
          <th className="py-3 px-4">State</th>
        </>
      );
    case "scans":
      return (
        <>
          <th className="py-3 px-4">Batch</th>
          <th className="py-3 px-4">City / State</th>
          <th className="py-3 px-4">Device</th>
          <th className="py-3 px-4">IP Address</th>
          <th className="py-3 px-4">Scanned At</th>
        </>
      );
    case "sensors":
      return (
        <>
          <th className="py-3 px-4">Hive</th>
          <th className="py-3 px-4">Temp</th>
          <th className="py-3 px-4">Humidity</th>
          <th className="py-3 px-4">Weight</th>
          <th className="py-3 px-4">Activity</th>
          <th className="py-3 px-4">Battery</th>
        </>
      );
    case "ai":
      return (
        <>
          <th className="py-3 px-4">Hive</th>
          <th className="py-3 px-4">Health Score</th>
          <th className="py-3 px-4">Risk Level</th>
          <th className="py-3 px-4">Yield Forecast</th>
          <th className="py-3 px-4">Confidence</th>
        </>
      );
    case "lineage":
      return (
        <>
          <th className="py-3 px-4">Batch ID</th>
          <th className="py-3 px-4">Node Type</th>
          <th className="py-3 px-4">Data Hash</th>
          <th className="py-3 px-4">Parent Node</th>
          <th className="py-3 px-4">Jar Serial</th>
        </>
      );
    case "batchHives":
      return (
        <>
          <th className="py-3 px-4">Batch ID</th>
          <th className="py-3 px-4">Hive Code</th>
          <th className="py-3 px-4">Contribution Weight</th>
        </>
      );
    case "feedback":
      return (
        <>
          <th className="py-3 px-4">Alert Key</th>
          <th className="py-3 px-4">Hive</th>
          <th className="py-3 px-4">Outcome</th>
          <th className="py-3 px-4">Beekeeper Note</th>
          <th className="py-3 px-4">Logged At</th>
        </>
      );
    case "chatSessions":
      return (
        <>
          <th className="py-3 px-4">Session UUID</th>
          <th className="py-3 px-4">User</th>
          <th className="py-3 px-4">Session Title</th>
          <th className="py-3 px-4">Hive Code</th>
          <th className="py-3 px-4">Message Count</th>
        </>
      );
    case "encryptedChats":
      return (
        <>
          <th className="py-3 px-4">User</th>
          <th className="py-3 px-4">Role</th>
          <th className="py-3 px-4">Hive</th>
          <th className="py-3 px-4">AES-256 Ciphertext</th>
          <th className="py-3 px-4">Auth Tag</th>
        </>
      );
    default:
      return null;
  }
}

function renderTableCells(tab: EntityKey, item: any) {
  switch (tab) {
    case "users":
      return (
        <>
          <td className="py-3 px-4 font-semibold text-white">{item.name}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.email}</td>
          <td className="py-3 px-4">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                item.role === "ADMIN"
                  ? "bg-purple-950/80 text-purple-300 border border-purple-800"
                  : item.role === "BEEKEEPER"
                  ? "bg-amber-950/80 text-amber-300 border border-amber-800"
                  : "bg-blue-950/80 text-blue-300 border border-blue-800"
              }`}
            >
              {item.role}
            </span>
          </td>
          <td className="py-3 px-4 text-stone-400">{item.phone || "—"}</td>
          <td className="py-3 px-4 text-stone-400 font-mono text-[11px]">
            {item._count?.honeyBatches || 0} batches · {item._count?.hives || 0} hives
          </td>
        </>
      );
    case "batches":
      return (
        <>
          <td className="py-3 px-4 font-mono font-bold text-amber-300">{item.batchId}</td>
          <td className="py-3 px-4 text-stone-200">{item.honeyType}</td>
          <td className="py-3 px-4 text-stone-300">{item.beekeeper?.name || "—"}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.quantity} kg</td>
          <td className="py-3 px-4">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700">
              {item.status}
            </span>
          </td>
          <td className="py-3 px-4 font-mono text-[11px]">
            {item.blockchainTx ? (
              <span className="text-emerald-400 flex items-center gap-1 truncate max-w-[120px]" title={item.blockchainTx}>
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                {item.blockchainTx.slice(0, 8)}...
              </span>
            ) : (
              <span className="text-stone-500 italic">Not Anchored</span>
            )}
          </td>
        </>
      );
    case "hives":
      return (
        <>
          <td className="py-3 px-4 font-mono font-bold text-emerald-300">{item.hiveCode}</td>
          <td className="py-3 px-4 text-stone-300">{item.beekeeper?.name || "Unassigned"}</td>
          <td className="py-3 px-4 text-stone-300">{item.cluster?.name || "None"}</td>
          <td className="py-3 px-4 text-stone-400">{item.location || "—"}</td>
          <td className="py-3 px-4 text-stone-400 font-mono text-[11px]">
            {item._count?.sensorReadings || 0} telemetry · {item._count?.aiPredictions || 0} AI
          </td>
        </>
      );
    case "clusters":
      return (
        <>
          <td className="py-3 px-4 font-bold text-white">{item.name}</td>
          <td className="py-3 px-4 text-stone-300">{item.district}</td>
          <td className="py-3 px-4 text-stone-400">{item.state}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.totalBeekeepers}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.totalHives}</td>
        </>
      );
    case "qualityTests":
      return (
        <>
          <td className="py-3 px-4 font-mono text-cyan-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 font-mono">{item.moisture}%</td>
          <td className="py-3 px-4 font-mono">{item.sucrose}%</td>
          <td className="py-3 px-4 font-mono">{item.fructose}%</td>
          <td className="py-3 px-4 font-mono">{item.hfmContent} mg/kg</td>
          <td className="py-3 px-4">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                item.result === "PASSED"
                  ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                  : "bg-red-950/80 text-red-300 border border-red-800"
              }`}
            >
              {item.result}
            </span>
          </td>
        </>
      );
    case "events":
      return (
        <>
          <td className="py-3 px-4 font-mono text-rose-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 font-bold text-stone-200">{item.stage}</td>
          <td className="py-3 px-4 text-stone-300">{item.actor?.name}</td>
          <td className="py-3 px-4 text-stone-400">{item.location || "—"}</td>
          <td className="py-3 px-4 font-mono text-[11px] text-stone-400 truncate max-w-[120px]">
            {item.txHash ? `${item.txHash.slice(0, 10)}...` : "—"}
          </td>
        </>
      );
    case "jars":
      return (
        <>
          <td className="py-3 px-4 font-mono text-amber-300">{item.jarSerial}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 font-mono">{item.netWeightG} g</td>
          <td className="py-3 px-4 font-mono">{item.scannedCount}</td>
          <td className="py-3 px-4 font-semibold text-stone-300">{item.state}</td>
        </>
      );
    case "scans":
      return (
        <>
          <td className="py-3 px-4 font-mono text-fuchsia-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 text-stone-300">{item.city || "Unknown"}, {item.state || "—"}</td>
          <td className="py-3 px-4 text-stone-400">{item.device || "Mobile"}</td>
          <td className="py-3 px-4 font-mono text-[11px] text-stone-400">{item.ipAddress}</td>
          <td className="py-3 px-4 text-stone-400 font-mono text-[11px]">
            {new Date(item.scannedAt).toLocaleTimeString()}
          </td>
        </>
      );
    case "sensors":
      return (
        <>
          <td className="py-3 px-4 font-mono text-sky-300">{item.hive?.hiveCode}</td>
          <td className="py-3 px-4 font-mono">{item.temperature}°C</td>
          <td className="py-3 px-4 font-mono">{item.humidity}%</td>
          <td className="py-3 px-4 font-mono">{item.weight} kg</td>
          <td className="py-3 px-4 font-mono">{item.beeActivity} hz</td>
          <td className="py-3 px-4 font-mono">{item.battery}%</td>
        </>
      );
    case "ai":
      return (
        <>
          <td className="py-3 px-4 font-mono text-green-300">{item.hive?.hiveCode}</td>
          <td className="py-3 px-4 font-mono font-bold text-white">{item.healthScore}/100</td>
          <td className="py-3 px-4">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                item.riskLevel === "LOW"
                  ? "bg-emerald-950/80 text-emerald-300"
                  : item.riskLevel === "MEDIUM"
                  ? "bg-amber-950/80 text-amber-300"
                  : "bg-red-950/80 text-red-300"
              }`}
            >
              {item.riskLevel}
            </span>
          </td>
          <td className="py-3 px-4 font-mono">{item.productivityPrediction ? `${item.productivityPrediction} kg` : "—"}</td>
          <td className="py-3 px-4 font-mono">{item.productivityConfidence ? `${(Number(item.productivityConfidence) * 100).toFixed(0)}%` : "—"}</td>
        </>
      );
    case "lineage":
      return (
        <>
          <td className="py-3 px-4 font-mono text-teal-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 font-bold text-stone-200">{item.nodeType}</td>
          <td className="py-3 px-4 font-mono text-[11px] text-stone-400 truncate max-w-[120px]">{item.dataHash ? `${item.dataHash.slice(0, 14)}...` : "—"}</td>
          <td className="py-3 px-4 text-stone-400 font-mono text-[11px]">{item.parent ? `#${item.parent.id} (${item.parent.nodeType})` : "Root (Origin)"}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.jarSerial || "—"}</td>
        </>
      );
    case "batchHives":
      return (
        <>
          <td className="py-3 px-4 font-mono text-amber-300">{item.batch?.batchId}</td>
          <td className="py-3 px-4 font-mono text-emerald-300">{item.hive?.hiveCode}</td>
          <td className="py-3 px-4 font-mono text-stone-200">{item.weightKg ? `${item.weightKg} kg` : "—"}</td>
        </>
      );
    case "feedback":
      return (
        <>
          <td className="py-3 px-4 font-mono text-stone-300">{item.alertKey}</td>
          <td className="py-3 px-4 font-mono text-emerald-300">{item.hive?.hiveCode}</td>
          <td className="py-3 px-4">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              item.outcome === "CONFIRMED" ? "bg-red-950/80 text-red-300 border border-red-800" : "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
            }`}>
              {item.outcome}
            </span>
          </td>
          <td className="py-3 px-4 text-stone-400 truncate max-w-[200px]">{item.note || "—"}</td>
          <td className="py-3 px-4 text-stone-400 font-mono text-[11px]">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}</td>
        </>
      );
    case "chatSessions":
      return (
        <>
          <td className="py-3 px-4 font-mono text-[11px] text-indigo-300 truncate max-w-[100px]">{item.id ? `${item.id.slice(0, 8)}...` : "—"}</td>
          <td className="py-3 px-4 text-white font-medium">{item.user?.name}</td>
          <td className="py-3 px-4 text-stone-200">{item.title}</td>
          <td className="py-3 px-4 font-mono text-emerald-300">{item.hiveCode}</td>
          <td className="py-3 px-4 font-mono text-stone-400">{item._count?.messages || 0} messages</td>
        </>
      );
    case "encryptedChats":
      return (
        <>
          <td className="py-3 px-4 text-white font-medium">{item.user?.name}</td>
          <td className="py-3 px-4 font-mono text-stone-300">{item.role}</td>
          <td className="py-3 px-4 font-mono text-emerald-300">{item.hiveCode}</td>
          <td className="py-3 px-4 font-mono text-[11px] text-stone-400 truncate max-w-[160px]">{item.encryptedText ? `${item.encryptedText.slice(0, 24)}...` : "—"}</td>
          <td className="py-3 px-4 font-mono text-[11px] text-stone-500 truncate max-w-[80px]">{item.tag}</td>
        </>
      );
    default:
      return null;
  }
}

function renderEditFormFields(tab: EntityKey, item: any, setItem: (item: any) => void) {
  const updateField = (field: string, val: any) => {
    setItem({ ...item, [field]: val });
  };

  switch (tab) {
    case "users":
      return (
        <>
          <div>
            <label className="block text-stone-400 mb-1">Full Name</label>
            <input
              type="text"
              value={item.name || ""}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Email Address</label>
            <input
              type="email"
              value={item.email || ""}
              onChange={(e) => updateField("email", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Role</label>
            <select
              value={item.role || "BEEKEEPER"}
              onChange={(e) => updateField("role", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="BEEKEEPER">BEEKEEPER</option>
              <option value="PROCESSOR">PROCESSOR</option>
              <option value="LAB_OFFICER">LAB_OFFICER</option>
              <option value="DISTRIBUTOR">DISTRIBUTOR</option>
              <option value="WHOLESALER">WHOLESALER</option>
              <option value="RETAILER">RETAILER</option>
              <option value="ADMIN">ADMIN (KVIC)</option>
            </select>
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Phone Number</label>
            <input
              type="text"
              value={item.phone || ""}
              onChange={(e) => updateField("phone", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Wallet Address</label>
            <input
              type="text"
              value={item.walletAddress || ""}
              onChange={(e) => updateField("walletAddress", e.target.value)}
              placeholder="0x..."
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">
              Reset Password (leave blank to keep unchanged)
            </label>
            <input
              type="password"
              placeholder="Enter new password (will be bcrypt hashed)"
              onChange={(e) => updateField("password", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </>
      );

    case "batches":
      return (
        <>
          <div>
            <label className="block text-stone-400 mb-1">Batch ID Code</label>
            <input
              type="text"
              value={item.batchId || ""}
              onChange={(e) => updateField("batchId", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Honey Floral Type</label>
            <input
              type="text"
              value={item.honeyType || ""}
              onChange={(e) => updateField("honeyType", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Harvest Quantity (kg)</label>
            <input
              type="number"
              step="0.01"
              value={item.quantity || 0}
              onChange={(e) => updateField("quantity", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Lifecycle Status</label>
            <select
              value={item.status || "HARVESTED"}
              onChange={(e) => updateField("status", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="HARVESTED">HARVESTED</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="TESTED">TESTED</option>
              <option value="PACKAGED">PACKAGED</option>
              <option value="DISTRIBUTED">DISTRIBUTED</option>
              <option value="RETAIL">RETAIL</option>
              <option value="FLAGGED">FLAGGED</option>
            </select>
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Beekeeper ID</label>
            <input
              type="number"
              value={item.beekeeperId || ""}
              onChange={(e) => updateField("beekeeperId", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Hive ID</label>
            <input
              type="number"
              value={item.hiveId || ""}
              onChange={(e) => updateField("hiveId", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Blockchain Tx Hash</label>
            <input
              type="text"
              value={item.blockchainTx || ""}
              onChange={(e) => updateField("blockchainTx", e.target.value)}
              placeholder="0x..."
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
        </>
      );

    case "hives":
      return (
        <>
          <div>
            <label className="block text-stone-400 mb-1">Hive Code</label>
            <input
              type="text"
              value={item.hiveCode || ""}
              onChange={(e) => updateField("hiveCode", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Location / Flora</label>
            <input
              type="text"
              value={item.location || ""}
              onChange={(e) => updateField("location", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Beekeeper ID</label>
            <input
              type="number"
              value={item.beekeeperId || ""}
              onChange={(e) => updateField("beekeeperId", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">Cluster ID</label>
            <input
              type="number"
              value={item.clusterId || ""}
              onChange={(e) => updateField("clusterId", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-400 mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={item.latitude || ""}
                onChange={(e) => updateField("latitude", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-stone-400 mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={item.longitude || ""}
                onChange={(e) => updateField("longitude", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>
        </>
      );

    case "clusters":
      return (
        <>
          <div>
            <label className="block text-stone-400 mb-1">Cluster Name</label>
            <input
              type="text"
              value={item.name || ""}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">District</label>
            <input
              type="text"
              value={item.district || ""}
              onChange={(e) => updateField("district", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-stone-400 mb-1">State</label>
            <input
              type="text"
              value={item.state || ""}
              onChange={(e) => updateField("state", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-400 mb-1">Total Beekeepers</label>
              <input
                type="number"
                value={item.totalBeekeepers || 0}
                onChange={(e) => updateField("totalBeekeepers", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-stone-400 mb-1">Total Hives</label>
              <input
                type="number"
                value={item.totalHives || 0}
                onChange={(e) => updateField("totalHives", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>
        </>
      );

    case "qualityTests":
      return (
        <>
          <div>
            <label className="block text-stone-400 mb-1">Result</label>
            <select
              value={item.result || "PASSED"}
              onChange={(e) => updateField("result", e.target.value)}
              className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white"
            >
              <option value="PASSED">PASSED</option>
              <option value="FAILED">FAILED</option>
              <option value="PENDING">PENDING</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-400 mb-1">Moisture (%)</label>
              <input
                type="number"
                step="0.1"
                value={item.moisture || 0}
                onChange={(e) => updateField("moisture", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-stone-400 mb-1">Sucrose (%)</label>
              <input
                type="number"
                step="0.1"
                value={item.sucrose || 0}
                onChange={(e) => updateField("sucrose", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-stone-400 mb-1">Fructose (%)</label>
              <input
                type="number"
                step="0.1"
                value={item.fructose || 0}
                onChange={(e) => updateField("fructose", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
            <div>
              <label className="block text-stone-400 mb-1">HMF (mg/kg)</label>
              <input
                type="number"
                step="0.1"
                value={item.hfmContent || 0}
                onChange={(e) => updateField("hfmContent", e.target.value)}
                className="w-full bg-stone-800 border border-stone-700 rounded-lg px-3 py-2 text-white font-mono"
              />
            </div>
          </div>
        </>
      );

    default:
      return (
        <div className="text-stone-400 text-xs">
          Generic editing for this entity is not configured. Direct mutations should be done through specific fields.
        </div>
      );
  }
}
