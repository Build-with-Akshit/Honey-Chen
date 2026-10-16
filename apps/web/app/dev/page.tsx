"use client";

import { useEffect, useState, useRef, useMemo, useTransition } from "react";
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
  EyeOff,
  Wallet,
  Copy,
  Key,
  Edit3,
  Trash2,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  X,
  Check,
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
  CheckSquare,
  Square,
  ChevronDown,
  ShieldAlert,
  LogIn,
  Unlock,
  Wifi,
  WifiOff,
  Radio,
  Power,
} from "lucide-react";
import { useWallet } from "@/hooks/useWallet";
import { formatPhoneInput, formatPhoneDisplay } from "@/lib/phone";
import { honeyApi } from "@/lib/api";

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
  { key: "jars", label: "Honey Bottles", icon: Layers, description: "Serialized consumer honey bottles & packaging units", color: "from-amber-600 to-yellow-600" },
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
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Real-time Live Sync State (3.5s auto-polling from PostgreSQL)
  const [isLiveSync, setIsLiveSync] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Dev Master Key & Admin Gate State
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [enteredPassword, setEnteredPassword] = useState("");
  const [showMasterPassword, setShowMasterPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  // Row-wise Inline Editing State
  const [editingRowId, setEditingRowId] = useState<number | string | null>(null);
  const [inlineRowData, setInlineRowData] = useState<any>({});
  const [savingRow, setSavingRow] = useState(false);

  // Multi-Select & Bulk Actions State
  const [selectedIds, setSelectedIds] = useState<Set<number | string>>(new Set());
  const [bulkRole, setBulkRole] = useState("BEEKEEPER");
  const [bulkActing, setBulkActing] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<"delete" | "unlink" | "role" | null>(null);
  const [deletingRowId, setDeletingRowId] = useState<number | string | null>(null);

  // MetaMask & Password Sync State
  const wallet = useWallet();
  const [showPasswordMap, setShowPasswordMap] = useState<Record<number, boolean>>({});
  const toggleShowPassword = (id: number) => {
    setShowPasswordMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 24/7 Simulator Biological & IoT Fleet Management State
  const [fleetStatus, setFleetStatus] = useState<Record<string, any>>({});
  const [togglingHive, setTogglingHive] = useState<string | null>(null);
  const [togglingIot, setTogglingIot] = useState<string | null>(null);
  const [togglingNet, setTogglingNet] = useState<string | null>(null);

  useEffect(() => {
    if (!isUnlocked || (activeTab !== "hives" && activeTab !== "sensors")) return;
    let isMounted = true;

    const fetchFleet = async () => {
      try {
        const res = await honeyApi.getSimulatorFleetStatus();
        if (isMounted && res?.hives) {
          setFleetStatus(res.hives);
        }
      } catch (e) {}
    };

    fetchFleet();
    const timer = setInterval(fetchFleet, 3000);
    return () => {
      isMounted = false;
      clearInterval(timer);
    };
  }, [isUnlocked, activeTab]);

  const handleToggleHiveBiology = async (hiveCode: string, active: boolean) => {
    // 1. Instant optimistic state update (0ms response)
    setFleetStatus((prev) => {
      const next: Record<string, any> = { ...prev };
      if (hiveCode === "ALL") {
        Object.keys(next).forEach((c) => {
          next[c] = { ...next[c], hiveBiologicalActive: active };
        });
        items.forEach((it) => {
          const c = it.hive?.hiveCode || it.hiveCode;
          if (c) next[c] = { ...(next[c] || {}), hiveCode: c, hiveBiologicalActive: active };
        });
      } else {
        next[hiveCode] = { ...(next[hiveCode] || {}), hiveCode, hiveBiologicalActive: active };
      }
      return next;
    });

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "honeychain:sim_sync",
          JSON.stringify({ hiveCode, hiveBiologicalActive: active, t: Date.now() })
        );
        window.dispatchEvent(
          new CustomEvent("honeychain:simulator-sync", {
            detail: { hiveCode, hiveBiologicalActive: active },
          })
        );
      } catch (err) {}
    }

    setTogglingHive(hiveCode);
    try {
      const res = await honeyApi.toggleHiveBiology(hiveCode, active);
      if (res?.success) {
        setStatusMessage({
          type: "success",
          text: `Biological simulation for ${hiveCode}: ${active ? "Active (Living Colony)" : "Biology Paused"}.`,
        });
      } else {
        setStatusMessage({ type: "error", text: res?.error || "Failed to toggle hive biology." });
        const fleetRes = await honeyApi.getSimulatorFleetStatus();
        if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Failed to contact simulator." });
      const fleetRes = await honeyApi.getSimulatorFleetStatus();
      if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
    } finally {
      setTogglingHive(null);
    }
  };

  const handleToggleIotDevice = async (hiveCode: string, enabled: boolean) => {
    // 1. Instant optimistic state update (0ms response)
    setFleetStatus((prev) => {
      const next: Record<string, any> = { ...prev };
      if (hiveCode === "ALL") {
        Object.keys(next).forEach((c) => {
          next[c] = { ...next[c], iotDeviceEnabled: enabled, ...(enabled ? { networkConnected: true } : {}) };
        });
        items.forEach((it) => {
          const c = it.hive?.hiveCode || it.hiveCode;
          if (c) next[c] = { ...(next[c] || {}), hiveCode: c, iotDeviceEnabled: enabled, ...(enabled ? { networkConnected: true } : {}) };
        });
      } else {
        next[hiveCode] = { ...(next[hiveCode] || {}), hiveCode, iotDeviceEnabled: enabled };
      }
      return next;
    });

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "honeychain:sim_sync",
          JSON.stringify({ hiveCode, iotDeviceEnabled: enabled, t: Date.now() })
        );
        window.dispatchEvent(
          new CustomEvent("honeychain:simulator-sync", {
            detail: { hiveCode, iotDeviceEnabled: enabled },
          })
        );
      } catch (err) {}
    }

    setTogglingIot(hiveCode);
    try {
      const res = await honeyApi.toggleIotDevice(hiveCode, enabled);
      if (res?.success) {
        setStatusMessage({
          type: "success",
          text: `Virtual IoT device for ${hiveCode}: ${enabled ? "Hardware Active (Sensing)" : "Power Disabled"}.`,
        });
      } else {
        setStatusMessage({ type: "error", text: res?.error || "Failed to toggle IoT hardware." });
        const fleetRes = await honeyApi.getSimulatorFleetStatus();
        if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Failed to contact simulator." });
      const fleetRes = await honeyApi.getSimulatorFleetStatus();
      if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
    } finally {
      setTogglingIot(null);
    }
  };

  const handleToggleNetwork = async (hiveCode: string, connected: boolean) => {
    // 1. Instant optimistic state update (0ms response)
    setFleetStatus((prev) => {
      const next: Record<string, any> = { ...prev };
      if (hiveCode === "ALL") {
        Object.keys(next).forEach((c) => {
          next[c] = { ...next[c], networkConnected: connected };
        });
        items.forEach((it) => {
          const c = it.hive?.hiveCode || it.hiveCode;
          if (c) next[c] = { ...(next[c] || {}), hiveCode: c, networkConnected: connected };
        });
      } else {
        next[hiveCode] = { ...(next[hiveCode] || {}), hiveCode, networkConnected: connected };
      }
      return next;
    });

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "honeychain:sim_sync",
          JSON.stringify({ hiveCode, networkConnected: connected, t: Date.now() })
        );
        window.dispatchEvent(
          new CustomEvent("honeychain:simulator-sync", {
            detail: { hiveCode, networkConnected: connected },
          })
        );
      } catch (err) {}
    }

    setTogglingNet(hiveCode);
    try {
      const res = await honeyApi.toggleNetwork(hiveCode, connected);
      if (res?.success) {
        setStatusMessage({
          type: "success",
          text: `Hive ${hiveCode} WiFi link: ${connected ? "Connected (Live Sync)" : "Disconnected (Edge Buffer Mode)"}.`,
        });
      } else {
        setStatusMessage({ type: "error", text: res?.error || "Failed to toggle network link." });
        const fleetRes = await honeyApi.getSimulatorFleetStatus();
        if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Failed to contact simulator." });
      const fleetRes = await honeyApi.getSimulatorFleetStatus();
      if (fleetRes?.hives) setFleetStatus(fleetRes.hives);
    } finally {
      setTogglingNet(null);
    }
  };

  const checkDevAuth = async () => {
    setAuthChecking(true);
    try {
      const res = await fetch("/api/dev/auth");
      const data = await res.json();
      if (data.authenticated) {
        setSessionUser(data.user);
        if (data.isAdmin && data.unlocked) {
          setIsUnlocked(true);
        } else {
          setIsUnlocked(false);
        }
      } else {
        setSessionUser(null);
        setIsUnlocked(false);
      }
    } catch (err) {
      console.error("Dev auth check error:", err);
      setIsUnlocked(false);
    } finally {
      setAuthChecking(false);
    }
  };

  useEffect(() => {
    checkDevAuth();
  }, []);

  // Restore last selected tab from URL or localStorage across page reloads
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlTab = params.get("tab") as EntityKey;
      if (urlTab && ENTITY_CONFIGS.some((c) => c.key === urlTab)) {
        setActiveTab(urlTab);
      } else {
        const savedTab = localStorage.getItem("honeychain_dev_active_tab") as EntityKey;
        if (savedTab && ENTITY_CONFIGS.some((c) => c.key === savedTab)) {
          setActiveTab(savedTab);
          const url = new URL(window.location.href);
          url.searchParams.set("tab", savedTab);
          window.history.replaceState({}, "", url.toString());
        }
      }
    }
  }, []);

  const handleTabChange = (key: EntityKey) => {
    setActiveTab(key);
    setSearchQuery("");
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("honeychain_dev_active_tab", key);
        const url = new URL(window.location.href);
        url.searchParams.set("tab", key);
        window.history.replaceState({}, "", url.toString());
      } catch {}
    }
  };

  // Keyboard Shortcuts: Alt + 1..9 (and Alt+0) for direct tabs, Alt + Up / Alt + Down for cycling
  useEffect(() => {
    if (!isUnlocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Must hold Alt key without Ctrl or Meta
      if (!e.altKey || e.ctrlKey || e.metaKey) return;

      const currentIndex = ENTITY_CONFIGS.findIndex((c) => c.key === activeTab);

      // Alt + ArrowUp: Navigate to previous tab
      if (e.key === "ArrowUp" || e.code === "ArrowUp") {
        e.preventDefault();
        const prevIndex = (currentIndex - 1 + ENTITY_CONFIGS.length) % ENTITY_CONFIGS.length;
        handleTabChange(ENTITY_CONFIGS[prevIndex].key);
        return;
      }

      // Alt + ArrowDown: Navigate to next tab
      if (e.key === "ArrowDown" || e.code === "ArrowDown") {
        e.preventDefault();
        const nextIndex = (currentIndex + 1) % ENTITY_CONFIGS.length;
        handleTabChange(ENTITY_CONFIGS[nextIndex].key);
        return;
      }

      // Alt + 1 to 9: Direct jump to tabs 1-9
      if (e.key >= "1" && e.key <= "9") {
        const targetIdx = parseInt(e.key, 10) - 1;
        if (targetIdx < ENTITY_CONFIGS.length) {
          e.preventDefault();
          handleTabChange(ENTITY_CONFIGS[targetIdx].key);
        }
        return;
      }

      // Alt + 0: Direct jump to tab 10
      if (e.key === "0" && ENTITY_CONFIGS.length >= 10) {
        e.preventDefault();
        handleTabChange(ENTITY_CONFIGS[9].key);
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isUnlocked, activeTab]);

  const handleUnlockMasterGate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enteredPassword.trim()) {
      setAuthError("Please enter the Master Developer Password.");
      return;
    }

    setUnlocking(true);
    setAuthError(null);

    try {
      const res = await fetch("/api/dev/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: enteredPassword }),
      });
      const data = await res.json();

      if (res.ok && data.unlocked) {
        setIsUnlocked(true);
        setEnteredPassword("");
        setAuthError(null);
      } else {
        setAuthError(data.error || "Incorrect Master Security Key.");
      }
    } catch (err: any) {
      setAuthError("Network error while validating Master Key.");
    } finally {
      setUnlocking(false);
    }
  };

  const handleLockDev = async () => {
    try {
      await fetch("/api/dev/auth", { method: "DELETE" });
    } catch (err) {}
    setIsUnlocked(false);
    setItems([]);
    setEnteredPassword("");
    setAuthError(null);
  };

  const handleSyncMetaMaskToUser = async (userItem: any) => {
    let currentAddress = wallet?.address;
    if (!wallet?.isConnected || !currentAddress) {
      try {
        if (wallet?.connect) {
          await wallet.connect();
          currentAddress = wallet.address || (typeof window !== "undefined" ? (window as any)?.ethereum?.selectedAddress : null);
        }
      } catch (err: any) {
        setStatusMessage({ type: "error", text: err?.message || "Failed to connect MetaMask." });
        return;
      }
    }
    currentAddress = currentAddress || (typeof window !== "undefined" ? (window as any)?.ethereum?.selectedAddress : null);
    if (!currentAddress) {
      setStatusMessage({
        type: "error",
        text: "Please connect & unlock MetaMask in your browser first.",
      });
      return;
    }

    try {
      const res = await fetch("/api/dev/entities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "users",
          id: userItem.id,
          data: { walletAddress: currentAddress },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: `MetaMask wallet (${currentAddress.slice(0, 6)}...${currentAddress.slice(-4)}) synced to ${userItem.name} in PostgreSQL!`,
        });
        setItems((prev) =>
          prev.map((u) => (u.id === userItem.id ? { ...u, walletAddress: currentAddress } : u))
        );
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to sync MetaMask wallet." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Failed to update wallet." });
    }
  };

  // ---------------- Multi-Select & Record Identifier Helpers ---------------- //

  const getItemIdentifier = (item: any): number | string => {
    if (activeTab === "batchHives") return `${item.batchId}_${item.hiveId}`;
    return item.id !== undefined ? item.id : item.batchId;
  };

  // Refs to avoid stale closures in real-time background sync interval
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;
  const searchQueryRef = useRef(searchQuery);
  searchQueryRef.current = searchQuery;
  const editingRowIdRef = useRef(editingRowId);
  editingRowIdRef.current = editingRowId;
  const inlineRowDataRef = useRef(inlineRowData);
  inlineRowDataRef.current = inlineRowData;
  const savingRowRef = useRef(savingRow);
  savingRowRef.current = savingRow;
  const isLiveSyncRef = useRef(isLiveSync);
  isLiveSyncRef.current = isLiveSync;

  const fetchEntities = async (
    tab: EntityKey,
    search = "",
    preserveStatus = false,
    isBackground = false
  ) => {
    // When manual click or tab change, show skeleton loader and reset row selections
    if (!isBackground) {
      setLoading(true);
      setItems([]);
      if (!preserveStatus) {
        setStatusMessage(null);
      }
      setEditingRowId(null);
      setSelectedIds(new Set());
    } else {
      setIsSyncing(true);
    }

    try {
      const url = new URL("/api/dev/entities", window.location.origin);
      url.searchParams.set("entity", tab);
      if (search.trim()) url.searchParams.set("search", search.trim());

      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = await res.json();

      if (res.status === 423 || data.locked) {
        setIsUnlocked(false);
        if (!isBackground) {
          setStatusMessage({ type: "error", text: "Dev Control Center is locked. Master Security Key required." });
        }
        return;
      }

      if (data.success) {
        const freshData = data.data || [];
        setItems((prev) => {
          // If background sync happens while editing a row inline, preserve active edited fields
          if (isBackground && editingRowIdRef.current !== null) {
            return freshData.map((item: any) =>
              getItemIdentifier(item) === editingRowIdRef.current
                ? { ...item, ...inlineRowDataRef.current }
                : item
            );
          }
          return freshData;
        });
      } else if (!isBackground) {
        const friendlyError = data.error?.includes("Can't reach database server")
          ? "Supabase Database Connection Timeout: Connection pooler port 6543 took longer to respond. Click the refresh button to reconnect."
          : data.error || "Failed to fetch entity records.";
        setStatusMessage({ type: "error", text: friendlyError });
      }
    } catch (e: any) {
      if (!isBackground) {
        setStatusMessage({ type: "error", text: e.message || "Network error fetching records." });
      }
    } finally {
      if (!isBackground) {
        setLoading(false);
      } else {
        setIsSyncing(false);
      }
    }
  };

  // Immediate fetch when tab changes or Dev Console unlocks
  useEffect(() => {
    if (isUnlocked) {
      fetchEntities(activeTab, searchQuery);
    }
  }, [activeTab, isUnlocked]);

  // Real-time live polling loop (every 3.5s) & Window Focus/Sync
  useEffect(() => {
    if (!isUnlocked) return;

    const timer = setInterval(() => {
      if (isLiveSyncRef.current && !savingRowRef.current) {
        fetchEntities(activeTabRef.current, searchQueryRef.current, true, true);
      }
    }, 3500);

    const handleFocusSync = () => {
      if (isLiveSyncRef.current && !savingRowRef.current) {
        fetchEntities(activeTabRef.current, searchQueryRef.current, true, true);
      }
    };

    window.addEventListener("focus", handleFocusSync);
    window.addEventListener("honeychain:data-sync", handleFocusSync);
    document.addEventListener("visibilitychange", handleFocusSync);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", handleFocusSync);
      window.removeEventListener("honeychain:data-sync", handleFocusSync);
      document.removeEventListener("visibilitychange", handleFocusSync);
    };
  }, [isUnlocked]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchEntities(activeTab, searchQuery);
  };

  // ---------------- Multi-Select Controls & Group Selection ---------------- //

  const [showSelectMenu, setShowSelectMenu] = useState(false);
  const selectMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showSelectMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (selectMenuRef.current && !selectMenuRef.current.contains(e.target as Node)) {
        setShowSelectMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showSelectMenu]);

  // Extract dynamic grouping chips for current tab (e.g. Hives for sensors/hives, Roles for users, etc.)
  const entityGroups = useMemo(() => {
    if (items.length === 0) return [];

    if (activeTab === "sensors" || activeTab === "hives") {
      const map = new Map<string, (string | number)[]>();
      items.forEach((item) => {
        const code = activeTab === "sensors" ? (item.hive?.hiveCode || item.hiveCode) : item.hiveCode;
        if (!code) return;
        const id = getItemIdentifier(item);
        if (!map.has(code)) map.set(code, []);
        map.get(code)!.push(id);
      });
      return Array.from(map.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([key, ids]) => ({
          label: key,
          type: "hive",
          ids,
          count: ids.length,
          selectedCount: ids.filter((id) => selectedIds.has(id)).length,
        }));
    }

    if (activeTab === "users") {
      const map = new Map<string, (string | number)[]>();
      items.forEach((item) => {
        const role = item.role || "OTHER";
        const id = getItemIdentifier(item);
        if (!map.has(role)) map.set(role, []);
        map.get(role)!.push(id);
      });
      return Array.from(map.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .map(([key, ids]) => ({
          label: key,
          type: "role",
          ids,
          count: ids.length,
          selectedCount: ids.filter((id) => selectedIds.has(id)).length,
        }));
    }

    if (activeTab === "batches") {
      const map = new Map<string, (string | number)[]>();
      items.forEach((item) => {
        const type = item.honeyType || "Unknown";
        const id = getItemIdentifier(item);
        if (!map.has(type)) map.set(type, []);
        map.get(type)!.push(id);
      });
      return Array.from(map.entries())
        .sort((a, b) => b[1].length - a[1].length)
        .map(([key, ids]) => ({
          label: key,
          type: "honeyType",
          ids,
          count: ids.length,
          selectedCount: ids.filter((id) => selectedIds.has(id)).length,
        }));
    }

    return [];
  }, [items, activeTab, selectedIds]);

  // Logical per-reading network status & buffer sequence index for sensors tab
  const sensorRowMetadataMap = useMemo(() => {
    if (activeTab !== "sensors" || items.length === 0) {
      return new Map<number | string, { isNetConnected: boolean; bufferCount: number }>();
    }

    const map = new Map<number | string, { isNetConnected: boolean; bufferCount: number }>();

    // Group sensor items by hiveCode
    const hiveGroups: Record<string, any[]> = {};
    for (const it of items) {
      const code = it.hive?.hiveCode || it.hiveCode || "UNKNOWN";
      if (!hiveGroups[code]) hiveGroups[code] = [];
      hiveGroups[code].push(it);
    }

    for (const [code, groupItems] of Object.entries(hiveGroups)) {
      const hiveSim = fleetStatus?.[code];
      const liveBufferCount = hiveSim?.bufferCount || 0;
      const liveNetConnected = hiveSim?.networkConnected ?? true;

      // Consistent Edge Node State: A hive has a single network interface.
      // Every record of the hive uniformly reflects the hive's actual live connection status:
      // - If WiFi Online: All records show clean WiFi Online (buffer 0).
      // - If WiFi Offline: All records show WiFi Offline with the live edge buffer count.
      groupItems.forEach((rec) => {
        const recId = rec.id !== undefined ? rec.id : getItemIdentifier(rec);
        map.set(recId, {
          isNetConnected: liveNetConnected,
          bufferCount: !liveNetConnected ? liveBufferCount : 0,
        });
      });
    }

    return map;
  }, [items, activeTab, fleetStatus]);

  const toggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      const allIds = new Set<number | string>();
      items.forEach((item) => allIds.add(getItemIdentifier(item)));
      setSelectedIds(allIds);
    }
  };

  const toggleGroupSelection = (ids: (number | string)[]) => {
    const next = new Set(selectedIds);
    const allSelected = ids.every((id) => next.has(id));

    if (allSelected) {
      ids.forEach((id) => next.delete(id));
    } else {
      ids.forEach((id) => next.add(id));
    }
    setSelectedIds(next);
  };

  const selectOnlyGroup = (ids: (number | string)[]) => {
    setSelectedIds(new Set(ids));
  };

  const toggleSelectRow = (id: number | string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // ---------------- Inline Row Editing Controls ---------------- //

  const startInlineEdit = (item: any) => {
    const id = getItemIdentifier(item);
    setEditingRowId(id);
    setInlineRowData({ ...item });
  };

  const cancelInlineEdit = () => {
    setEditingRowId(null);
    setInlineRowData({});
  };

  const updateInlineField = (field: string, val: any) => {
    setInlineRowData((prev: any) => ({ ...prev, [field]: val }));
  };

  const saveInlineRow = async (id: number | string) => {
    setSavingRow(true);
    try {
      const res = await fetch("/api/dev/entities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: activeTab,
          id,
          data: inlineRowData,
        }),
      });
      const data = await res.json();
      if (data.success) {
        const isUserSync = activeTab === "users" && (inlineRowData.walletAddress || inlineRowData.role);
        setStatusMessage({
          type: "success",
          text: isUserSync
            ? `User #${id} updated in PostgreSQL & on-chain smart contract role synced in background!`
            : `Row #${id} updated directly in PostgreSQL!`,
        });
        setEditingRowId(null);
        // Live update item in local array without full reload for instant snappy feel
        setItems((prev) =>
          prev.map((it) => (getItemIdentifier(it) === id ? { ...it, ...inlineRowData } : it))
        );

        // Keep localStorage in sync if the edited record is the active user
        if (activeTab === "users") {
          try {
            const cachedStr = localStorage.getItem("honeychain_user");
            if (cachedStr) {
              const parsed = JSON.parse(cachedStr);
              if (parsed && Number(parsed.id) === Number(id)) {
                localStorage.setItem(
                  "honeychain_user",
                  JSON.stringify({ ...parsed, ...inlineRowData })
                );
              }
            }
          } catch (err) {}
        }
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to update record." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message || "Failed to save row changes." });
    } finally {
      setSavingRow(false);
    }
  };

  // ---------------- Bulk Actions ---------------- //

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const confirmDelete = confirm(
      `BULK DELETE: Are you sure you want to delete ${count} selected record(s) from "${activeTab}"?\n\nThis will safely cascade and clean up relations in PostgreSQL.`
    );
    if (!confirmDelete) return;

    setBulkActing(true);
    setBulkActionType("delete");
    try {
      const idList = Array.from(selectedIds);
      const res = await fetch(`/api/dev/entities`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: activeTab,
          ids: idList,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Successfully bulk deleted ${data.count} record(s) from ${activeTab}.` });
        await fetchEntities(activeTab, searchQuery, true);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Bulk deletion failed." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setBulkActing(false);
      setBulkActionType(null);
    }
  };

  const handleBulkUnlinkBlockchain = async () => {
    if (selectedIds.size === 0 || activeTab !== "batches") return;
    const confirmUnlink = confirm(
      `BULK UNLINK: Detach blockchain references from ${selectedIds.size} selected batch(es)?\n\nThis will set blockchainTx = null and metadataHash = null in PostgreSQL without modifying mined Sepolia blocks.`
    );
    if (!confirmUnlink) return;

    setBulkActing(true);
    setBulkActionType("unlink");
    try {
      const selectedBatches = items.filter((b) => selectedIds.has(getItemIdentifier(b)));
      const batchIds = selectedBatches.map((b) => b.batchId);

      const res = await fetch("/api/dev/unlink-blockchain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchIds }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: data.message });
        await fetchEntities(activeTab, searchQuery, true);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Bulk unlinking failed." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setBulkActing(false);
      setBulkActionType(null);
    }
  };

  const handleBulkChangeRole = async () => {
    if (selectedIds.size === 0 || activeTab !== "users") return;
    const confirmRole = confirm(
      `BULK CHANGE ROLE: Change role to "${bulkRole}" for ${selectedIds.size} selected user(s)?`
    );
    if (!confirmRole) return;

    setBulkActing(true);
    setBulkActionType("role");
    try {
      const ids = Array.from(selectedIds).map(Number);
      const res = await fetch("/api/dev/entities", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "users",
          ids,
          data: { role: bulkRole },
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: `Successfully updated role to ${bulkRole} for ${data.count} users & syncing smart contract roles on Sepolia in background.`,
        });
        await fetchEntities(activeTab, searchQuery, true);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Bulk role update failed." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setBulkActing(false);
      setBulkActionType(null);
    }
  };

  // ---------------- Single Item Actions ---------------- //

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
      `This will cleanly detach the transaction reference from the database. ` +
      `The immutable block on Ethereum nodes remains untouched.`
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

  const handleDeleteItem = async (entity: EntityKey, id: number | string) => {
    if (!confirm(`DELETE record #${id} from ${entity}?\n\nCascading cleanup will safely detach or remove dependent links in the database.`)) {
      return;
    }
    setDeletingRowId(id);
    try {
      const res = await fetch(`/api/dev/entities?entity=${entity}&id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Successfully deleted #${id} from ${entity}.` });
        await fetchEntities(activeTab, searchQuery, true);
      } else {
        setStatusMessage({ type: "error", text: data.error || "Failed to delete record." });
      }
    } catch (e: any) {
      setStatusMessage({ type: "error", text: e.message });
    } finally {
      setDeletingRowId(null);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 text-stone-100 font-sans">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-500/20 text-black font-black text-3xl mb-6 animate-pulse">
          🍯
        </div>
        <h2 className="text-lg font-bold tracking-tight text-white mb-2">HoneyChain Dev Control Center</h2>
        <p className="text-xs text-stone-400 font-mono flex items-center gap-2">
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
          Verifying Super Admin clearance...
        </p>
      </div>
    );
  }

  if (!sessionUser || (sessionUser.role !== "ADMIN" && !sessionUser.impersonatedBy)) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 sm:p-6 text-stone-100 font-sans relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-md w-full bg-stone-900/90 border border-red-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-center space-y-5 relative">
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-400 shadow-lg shadow-red-500/10">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">KVIC Admin Clearance Required</h2>
            <p className="text-xs text-stone-400 mt-2 leading-relaxed">
              The Dev Control Center contains internal multi-tenant database tables and blockchain management controls. You must be signed in with an authorized <strong className="text-stone-200">KVIC Admin</strong> account to access this plane.
            </p>
          </div>

          {sessionUser && (
            <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-left text-xs font-mono text-stone-400">
              <div className="text-[10px] uppercase text-stone-500 font-semibold mb-1">Current Session:</div>
              <div className="text-stone-200 font-medium truncate">{sessionUser.name} ({sessionUser.email})</div>
              <div className="text-amber-400 text-[11px] mt-0.5">Role: {sessionUser.role} (Elevation Required)</div>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2.5">
            <a
              href="/login?redirect=/dev"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-stone-950 font-bold text-xs tracking-wide shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all"
            >
              <LogIn className="w-4 h-4" /> Sign In as KVIC Admin
            </a>
            <a
              href="/dashboard/supply-chain"
              className="w-full py-2 px-4 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium transition-colors"
            >
              Return to Public Portal
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-4 sm:p-6 text-stone-100 font-sans relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full bg-stone-900/90 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-amber-500/5 backdrop-blur-2xl space-y-6 text-center relative">
          <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center shadow-xl shadow-amber-500/10">
            <Lock className="w-8 h-8 text-amber-400 animate-pulse" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500"></span>
            </span>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono uppercase tracking-wider mb-2">
              <Shield className="w-3 h-3" /> Super Admin Security Gate
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">DEV CONTROL CENTER</h2>
            <p className="text-xs text-stone-400 mt-2 leading-relaxed">
              Enter your Master Developer Password to decrypt and access the HoneyChain Universal Data & Blockchain Control Plane.
            </p>
          </div>

          {sessionUser && (
            <div className="bg-stone-950/80 border border-stone-800 rounded-xl p-3 text-left text-xs font-mono text-stone-300">
              <div className="text-[10px] uppercase text-stone-500 font-semibold mb-1 flex items-center justify-between">
                <span>Verified KVIC Admin</span>
                <span className="flex items-center gap-1 text-emerald-400 font-sans">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Authenticated
                </span>
              </div>
              <div className="font-semibold text-white truncate">{sessionUser.name}</div>
              <div className="text-stone-400 text-[11px] truncate">{sessionUser.email}</div>
            </div>
          )}

          <form onSubmit={handleUnlockMasterGate} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center justify-between">
                <span>Master Security Key</span>
                <span className="text-[10px] font-normal text-stone-500 lowercase">zero-knowledge protected</span>
              </label>
              <div className="relative">
                <Key className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showMasterPassword ? "text" : "password"}
                  value={enteredPassword}
                  onChange={(e) => {
                    setEnteredPassword(e.target.value);
                    setAuthError(null);
                  }}
                  autoFocus
                  placeholder="Enter master developer password..."
                  className="w-full bg-stone-950 border border-stone-700/80 rounded-xl pl-10 pr-10 py-3 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/50 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowMasterPassword(!showMasterPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 transition-colors p-1"
                  tabIndex={-1}
                  title={showMasterPassword ? "Hide password" : "Show password"}
                >
                  {showMasterPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-300 text-xs font-medium">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={unlocking || !enteredPassword.trim()}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-stone-950 font-bold text-xs tracking-wide shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {unlocking ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Master Key...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>Unlock Dev Control Center</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
            <a
              href="/login?redirect=/dev"
              className="hover:text-amber-400 transition-colors flex items-center gap-1"
            >
              <LogIn className="w-3.5 h-3.5" /> Switch Account
            </a>
            <a
              href="/dashboard/admin"
              className="hover:text-amber-400 transition-colors flex items-center gap-1"
            >
              Admin Dashboard <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const currentTabConfig = ENTITY_CONFIGS.find((c) => c.key === activeTab)!;
  const allSelected = items.length > 0 && selectedIds.size === items.length;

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

          <button
            onClick={handleLockDev}
            title="Lock Dev Control Center"
            className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg border border-red-500/30 text-xs font-semibold transition-all shadow-sm active:scale-95"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Lock Dev</span>
          </button>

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
          <div className="px-2 py-1.5 flex items-center justify-between text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            <span>Entities & Tables ({ENTITY_CONFIGS.length})</span>
            <span className="text-[9px] font-mono text-stone-500 lowercase tracking-normal">Alt+↑ / Alt+↓</span>
          </div>
          {ENTITY_CONFIGS.map((config, idx) => {
            const Icon = config.icon;
            const isActive = activeTab === config.key;
            return (
              <button
                key={config.key}
                onClick={() => handleTabChange(config.key)}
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
                    <div className="font-semibold flex items-center gap-1.5">
                      <span>{config.label}</span>
                      {idx < 9 ? (
                        <span
                          className={`text-[9px] font-mono px-1 py-0.5 rounded border ${
                            isActive
                              ? "bg-stone-900/60 border-stone-600 text-amber-400"
                              : "bg-stone-900/40 border-stone-800 text-stone-500"
                          }`}
                          title={`Alt + ${idx + 1}`}
                        >
                          Alt+{idx + 1}
                        </span>
                      ) : idx === 9 ? (
                        <span
                          className={`text-[9px] font-mono px-1 py-0.5 rounded border ${
                            isActive
                              ? "bg-stone-900/60 border-stone-600 text-amber-400"
                              : "bg-stone-900/40 border-stone-800 text-stone-500"
                          }`}
                          title="Alt + 0"
                        >
                          Alt+0
                        </span>
                      ) : null}
                    </div>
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
          <div className="p-3.5 lg:px-6 border-b border-stone-800 bg-stone-900/30 flex items-center justify-between gap-4 flex-wrap lg:flex-nowrap">
            <div className="flex items-center gap-3 shrink-0">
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

            <div className="flex items-center gap-2 justify-end shrink-0 flex-nowrap ml-auto">
              {/* Quick Fleet Actions for Hives */}
              {activeTab === "hives" && (
                <div className="flex items-center gap-1.5 shrink-0 bg-stone-900/60 p-0.5 rounded-xl border border-stone-800 shadow-inner">
                  <button
                    type="button"
                    disabled={togglingHive === "ALL"}
                    onClick={() => handleToggleHiveBiology("ALL", true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-950/60 text-sky-300 border border-sky-600/40 hover:bg-sky-900/60 hover:border-sky-500/60 hover:text-white transition-all cursor-pointer whitespace-nowrap active:scale-95 disabled:opacity-50"
                    title="Activate Biological Simulation for All Hives"
                  >
                    {togglingHive === "ALL" ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-400" />
                    ) : (
                      <Activity className="w-3.5 h-3.5 text-sky-400" />
                    )}
                    <span>Activate All (Bio)</span>
                  </button>
                  <button
                    type="button"
                    disabled={togglingHive === "ALL"}
                    onClick={() => handleToggleHiveBiology("ALL", false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-stone-400 border border-stone-800 hover:text-rose-300 hover:bg-rose-950/40 hover:border-rose-900/50 transition-all cursor-pointer whitespace-nowrap active:scale-95 disabled:opacity-50"
                    title="Pause Biological Simulation for All Hives"
                  >
                    {togglingHive === "ALL" ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-400" />
                    ) : (
                      <Power className="w-3.5 h-3.5 text-stone-500" />
                    )}
                    <span>Pause All (Bio)</span>
                  </button>
                </div>
              )}

              {/* Quick Fleet Actions for Sensors */}
              {activeTab === "sensors" && (
                <div className="flex items-center gap-1.5 shrink-0 bg-stone-900/60 p-0.5 rounded-xl border border-stone-800 shadow-inner">
                  <button
                    type="button"
                    disabled={togglingIot === "ALL"}
                    onClick={async () => {
                      await handleToggleIotDevice("ALL", true);
                      await handleToggleNetwork("ALL", true);
                      setTimeout(() => fetchEntities("sensors", searchQuery, true, true), 800);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-950/60 text-sky-300 border border-sky-600/40 hover:bg-sky-900/60 hover:border-sky-500/60 hover:text-white transition-all cursor-pointer whitespace-nowrap active:scale-95 disabled:opacity-50"
                    title="Enable All Virtual IoT Sensor Devices & Uplinks (Power ON)"
                  >
                    {togglingIot === "ALL" ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-400" />
                    ) : (
                      <Power className="w-3.5 h-3.5 text-sky-400" />
                    )}
                    <span>Enable All (IoT)</span>
                  </button>
                  <button
                    type="button"
                    disabled={togglingIot === "ALL"}
                    onClick={() => handleToggleIotDevice("ALL", false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-stone-400 border border-stone-800 hover:text-rose-300 hover:bg-rose-950/40 hover:border-rose-900/50 transition-all cursor-pointer whitespace-nowrap active:scale-95 disabled:opacity-50"
                    title="Disable All Virtual IoT Sensor Devices (Power OFF)"
                  >
                    {togglingIot === "ALL" ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-400" />
                    ) : (
                      <Power className="w-3.5 h-3.5 text-stone-500" />
                    )}
                    <span>Disable All (IoT)</span>
                  </button>
                </div>
              )}

              <form onSubmit={handleSearchSubmit} className="relative w-44 sm:w-56 md:w-64 shrink-0">
                <Search className="w-4 h-4 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${currentTabConfig.label}...`}
                  className="w-full bg-stone-900 border border-stone-700/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-stone-200 placeholder-stone-500 focus:outline-none focus:border-amber-500/80 transition-colors"
                />
              </form>
              {/* Real-time Live Sync Indicator & Toggle */}
              <button
                type="button"
                onClick={() => setIsLiveSync((prev) => !prev)}
                title={
                  isLiveSync
                    ? "Live Real-time Sync is ON (auto-syncs every 3.5s from Supabase). Click to pause."
                    : "Live Real-time Sync is PAUSED. Click to resume auto-sync."
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer shrink-0 select-none ${
                  isLiveSync
                    ? "bg-emerald-950/60 border-emerald-600/50 text-emerald-300 hover:bg-emerald-900/50 shadow-sm"
                    : "bg-stone-900 border-stone-700 text-stone-400 hover:bg-stone-800 hover:text-stone-300"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isLiveSync
                      ? "bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                      : "bg-stone-500"
                  }`}
                />
                <span className="hidden sm:inline">
                  {isLiveSync ? (isSyncing ? "Syncing..." : "Live Sync: ON") : "Sync: Paused"}
                </span>
              </button>

              <button
                onClick={() => fetchEntities(activeTab, searchQuery)}
                disabled={loading}
                title="Refresh from PostgreSQL"
                className="p-2 rounded-lg bg-stone-900 border border-stone-700 hover:bg-stone-800 text-stone-300 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${loading || isSyncing ? "animate-spin text-amber-400" : ""}`} />
              </button>
            </div>
          </div>

          {/* QUICK GROUP SELECT BAR (1-Click select all records of a specific Hive, Role, or Category) */}
          {entityGroups.length > 0 && !loading && (
            <div className="bg-stone-900/40 border-b border-stone-800/80 px-3.5 lg:px-6 py-2 flex items-center justify-between gap-3 flex-wrap text-xs animate-in fade-in">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <div className="flex items-center gap-1.5 text-stone-400 font-semibold uppercase tracking-wider text-[10px] shrink-0 select-none">
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Select by {activeTab === "sensors" || activeTab === "hives" ? "Hive" : activeTab === "users" ? "Role" : "Group"}:
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {entityGroups.map((group) => {
                    const isAllGroupSelected = group.selectedCount === group.count && group.count > 0;
                    const isSomeGroupSelected = group.selectedCount > 0 && !isAllGroupSelected;
                    return (
                      <button
                        key={group.label}
                        type="button"
                        onClick={() => toggleGroupSelection(group.ids)}
                        className={`group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                          isAllGroupSelected
                            ? "bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                            : isSomeGroupSelected
                            ? "bg-amber-950/40 border-amber-600/40 text-amber-300/90"
                            : "bg-stone-900/90 border-stone-700/70 text-stone-300 hover:bg-stone-800 hover:border-stone-500 hover:text-white"
                        }`}
                        title={
                          isAllGroupSelected
                            ? `Click to Deselect all ${group.count} records for ${group.label}`
                            : `Click to Select all ${group.count} records for ${group.label}`
                        }
                      >
                        {isAllGroupSelected ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                        ) : isSomeGroupSelected ? (
                          <span className="w-2 h-2 rounded-sm bg-amber-400" />
                        ) : (
                          <span className="w-2 h-2 rounded-full border border-stone-500 group-hover:border-amber-400" />
                        )}
                        <span className="font-mono">{group.label}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                            isAllGroupSelected
                              ? "bg-amber-500 text-stone-950 font-bold"
                              : isSomeGroupSelected
                              ? "bg-amber-900/60 text-amber-300 font-bold"
                              : "bg-stone-800 text-stone-400"
                          }`}
                        >
                          {group.selectedCount > 0 ? `${group.selectedCount}/${group.count}` : group.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedIds.size > 0 && (
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <span className="text-[11px] font-mono text-amber-400/90">
                    {selectedIds.size} of {items.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="text-[11px] text-stone-400 hover:text-rose-300 hover:underline transition-colors cursor-pointer"
                  >
                    Clear selection
                  </button>
                </div>
              )}
            </div>
          )}

          {/* BULK ACTION BAR (Appears when 1 or more rows are selected) */}
          {selectedIds.size > 0 && (
            <div className="bg-amber-950/70 border-b border-amber-500/40 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs animate-in slide-in-from-top-1">
              <div className="flex items-center gap-2.5 text-amber-200 font-medium">
                <span className="bg-amber-500 text-stone-950 font-bold px-2 py-0.5 rounded-full text-[11px] shadow-sm">
                  {selectedIds.size}
                </span>
                <span>items selected across {currentTabConfig.label}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Loader status indicator during bulk action */}
                {bulkActing && (
                  <div className="flex items-center gap-1.5 bg-black/50 text-amber-300 font-semibold px-2.5 py-1 rounded-lg border border-amber-500/30 text-xs shadow-inner">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span>
                      {bulkActionType === "delete"
                        ? `Deleting ${selectedIds.size} records...`
                        : bulkActionType === "unlink"
                        ? `Unlinking ${selectedIds.size} batches...`
                        : "Applying changes..."}
                    </span>
                  </div>
                )}

                {/* Bulk Role change if Users */}
                {activeTab === "users" && (
                  <div className="flex items-center gap-1.5 bg-stone-900 border border-amber-500/40 rounded-lg px-2 py-1">
                    <span className="text-[11px] text-stone-400">Set Role:</span>
                    <select
                      value={bulkRole}
                      onChange={(e) => setBulkRole(e.target.value)}
                      disabled={bulkActing}
                      className="bg-transparent text-amber-300 font-semibold focus:outline-none text-xs disabled:opacity-50"
                    >
                      <option value="BEEKEEPER">BEEKEEPER</option>
                      <option value="PROCESSOR">PROCESSOR</option>
                      <option value="LAB_OFFICER">LAB_OFFICER</option>
                      <option value="DISTRIBUTOR">DISTRIBUTOR</option>
                      <option value="WHOLESALER">WHOLESALER</option>
                      <option value="RETAILER">RETAILER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <button
                      onClick={handleBulkChangeRole}
                      disabled={bulkActing}
                      className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-black px-2 py-0.5 rounded text-[11px] font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {bulkActing && bulkActionType === "role" ? (
                        <RefreshCw className="w-3 h-3 animate-spin text-black" />
                      ) : null}
                      <span>Apply</span>
                    </button>
                  </div>
                )}

                {/* Bulk Unlink Chain if Batches */}
                {activeTab === "batches" && (
                  <button
                    onClick={handleBulkUnlinkBlockchain}
                    disabled={bulkActing}
                    className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold px-3 py-1 rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bulkActing && bulkActionType === "unlink" ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Link2Off className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {bulkActing && bulkActionType === "unlink"
                        ? `Unlinking (${selectedIds.size})...`
                        : `Unlink Chain (${selectedIds.size})`}
                    </span>
                  </button>
                )}

                {/* Bulk Delete */}
                <button
                  onClick={handleBulkDelete}
                  disabled={bulkActing}
                  className="flex items-center gap-1.5 bg-red-700 hover:bg-red-600 text-white font-semibold px-3 py-1 rounded-lg shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {bulkActing && bulkActionType === "delete" ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {bulkActing && bulkActionType === "delete"
                      ? `Deleting (${selectedIds.size})...`
                      : `Delete Selected (${selectedIds.size})`}
                  </span>
                </button>

                {/* Deselect All */}
                <button
                  onClick={() => setSelectedIds(new Set())}
                  disabled={bulkActing}
                  className="text-stone-400 hover:text-white px-2 py-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          )}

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
              <div className="relative border border-stone-800 rounded-xl overflow-hidden bg-stone-900/20 shadow-xl">
                {/* Overlay Loader during Bulk Action */}
                {bulkActing && (
                  <div className="absolute inset-0 bg-stone-950/75 backdrop-blur-[2px] z-30 flex flex-col items-center justify-center gap-3 animate-in fade-in duration-150">
                    <div className="bg-stone-900/95 border border-stone-700/80 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3.5 text-stone-200">
                      <RefreshCw className="w-5 h-5 animate-spin text-red-400 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {bulkActionType === "delete"
                            ? `Deleting ${selectedIds.size} record${selectedIds.size > 1 ? "s" : ""}...`
                            : bulkActionType === "unlink"
                            ? `Unlinking ${selectedIds.size} blockchain reference${selectedIds.size > 1 ? "s" : ""}...`
                            : "Updating selected records..."}
                        </p>
                        <p className="text-xs text-stone-400 mt-0.5">
                          {bulkActionType === "delete"
                            ? "Cascading database cleanup in progress, please wait"
                            : "Communicating with database, please wait"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-stone-900/70 border-b border-stone-800 text-stone-400 font-mono text-[11px] uppercase tracking-wider">
                      {/* Select All Checkbox with Dropdown Menu */}
                      <th className="py-3 px-2 w-14 text-center relative select-none">
                        <div className="inline-flex items-center justify-center gap-0.5">
                          <input
                            type="checkbox"
                            checked={items.length > 0 && selectedIds.size === items.length}
                            onChange={toggleSelectAll}
                            title="Select / Deselect All Rows"
                            className="w-3.5 h-3.5 rounded bg-stone-800 border-stone-700 accent-amber-500 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSelectMenu((prev) => !prev)}
                            className="p-0.5 hover:bg-stone-800 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                            title="Selection Options (by Hive / Category)"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>

                        {showSelectMenu && (
                          <div
                            ref={selectMenuRef}
                            className="absolute left-2 top-full mt-1 w-56 bg-stone-900 border border-stone-700 rounded-xl shadow-2xl p-1.5 z-40 text-left normal-case font-sans animate-in fade-in zoom-in-95 duration-100"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                toggleSelectAll();
                                setShowSelectMenu(false);
                              }}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-stone-200 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <span>Select All ({items.length})</span>
                              <CheckSquare className="w-3.5 h-3.5 text-stone-400" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedIds(new Set());
                                setShowSelectMenu(false);
                              }}
                              className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs text-stone-400 hover:text-stone-200 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                            >
                              <span>Deselect All</span>
                              <Square className="w-3.5 h-3.5 text-stone-500" />
                            </button>

                            {entityGroups.length > 0 && (
                              <>
                                <div className="my-1 border-t border-stone-800" />
                                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                  Select by {activeTab === "sensors" || activeTab === "hives" ? "Hive" : activeTab === "users" ? "Role" : "Group"}
                                </div>
                                <div className="max-h-48 overflow-y-auto space-y-0.5">
                                  {entityGroups.map((group) => {
                                    const allInGroup = group.selectedCount === group.count && group.count > 0;
                                    return (
                                      <button
                                        key={group.label}
                                        type="button"
                                        onClick={() => {
                                          toggleGroupSelection(group.ids);
                                          setShowSelectMenu(false);
                                        }}
                                        className="w-full flex items-center justify-between px-2 py-1 text-xs text-stone-300 hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                                      >
                                        <div className="flex items-center gap-1.5 truncate">
                                          {allInGroup ? (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                          ) : (
                                            <span className="w-2 h-2 rounded-full border border-stone-500 shrink-0" />
                                          )}
                                          <span className="font-mono">{group.label}</span>
                                        </div>
                                        <span
                                          className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                                            allInGroup
                                              ? "bg-amber-500 text-stone-950 font-bold"
                                              : "bg-stone-800 text-stone-400"
                                          }`}
                                        >
                                          {group.count}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </th>
                      <th className="py-3 px-3 w-16"># ID</th>
                      {renderTableHeaders(activeTab)}
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-800/60 font-sans">
                    {items.map((item) => {
                      const id = getItemIdentifier(item);
                      const isEditing = editingRowId === id;
                      const isSelected = selectedIds.has(id);

                      return (
                        <tr
                          key={String(id)}
                          className={`transition-colors group ${
                            isEditing
                              ? "bg-amber-950/30 border-l-2 border-l-amber-500"
                              : isSelected
                              ? "bg-amber-500/10"
                              : "hover:bg-stone-800/40"
                          }`}
                        >
                          {/* Row Checkbox */}
                          <td className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleSelectRow(id)}
                              className="w-3.5 h-3.5 rounded bg-stone-800 border-stone-700 accent-amber-500 cursor-pointer"
                            />
                          </td>

                          {/* Record ID */}
                          <td className="py-2.5 px-3 font-mono text-stone-400 text-[11px]">
                            #{id}
                          </td>

                          {/* Dynamic Row: Inline Inputs if Editing, otherwise Normal Read-only Cells */}
                          {isEditing
                            ? renderInlineEditCells(activeTab, inlineRowData, updateInlineField, {
                                walletAddress: wallet?.address,
                              })
                            : renderTableCells(activeTab, item, {
                                showPassword: !!showPasswordMap[item.id],
                                onTogglePassword: () => toggleShowPassword(item.id),
                                onSyncMetaMask: () => handleSyncMetaMaskToUser(item),
                                fleetStatus,
                                sensorRowMetadata: sensorRowMetadataMap,
                                togglingHive,
                                togglingIot,
                                togglingNet,
                                onToggleHiveBiology: handleToggleHiveBiology,
                                onToggleIotDevice: handleToggleIotDevice,
                                onToggleNetwork: handleToggleNetwork,
                                onSelectGroup: (groupKey: string) => {
                                  const group = entityGroups.find((g) => g.label === groupKey);
                                  if (group) toggleGroupSelection(group.ids);
                                },
                                isHiveFullySelected: (groupKey: string) => {
                                  const group = entityGroups.find((g) => g.label === groupKey);
                                  return group ? group.selectedCount === group.count && group.count > 0 : false;
                                },
                              })}

                          {/* Actions Column */}
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            {isEditing ? (
                              /* Inline Save / Cancel buttons */
                              <div className="inline-flex items-center gap-1.5 animate-in fade-in">
                                <button
                                  onClick={() => saveInlineRow(id)}
                                  disabled={savingRow}
                                  title="Save changes to PostgreSQL"
                                  className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2.5 py-1 rounded text-xs shadow-md transition-all disabled:opacity-50"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{savingRow ? "Saving..." : "Save"}</span>
                                </button>
                                <button
                                  onClick={cancelInlineEdit}
                                  title="Cancel editing"
                                  className="flex items-center gap-1 bg-stone-800 hover:bg-stone-700 text-stone-300 px-2 py-1 rounded text-xs transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Cancel</span>
                                </button>
                              </div>
                            ) : (
                              /* Normal Row Actions */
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
                                    <span>Unlink</span>
                                  </button>
                                )}

                                {/* Inline Edit Button (Turns this row into editable inputs!) */}
                                <button
                                  onClick={() => startInlineEdit(item)}
                                  title="Edit row directly in table"
                                  className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 transition-colors"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                {/* Delete Button */}
                                <button
                                  onClick={() => handleDeleteItem(activeTab, id)}
                                  disabled={deletingRowId === id || bulkActing}
                                  title="Delete record with cascading cleanup"
                                  className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-800 text-red-400 hover:text-white border border-red-800/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {deletingRowId === id ? (
                                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-red-400" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

// ---------------- Helper Render Functions for Headers, Normal Cells & Inline Edit Cells ---------------- //

function renderTableHeaders(tab: EntityKey) {
  switch (tab) {
    case "users":
      return (
        <>
          <th className="py-3 px-3">Name</th>
          <th className="py-3 px-3">Email</th>
          <th className="py-3 px-3">Role</th>
          <th className="py-3 px-3">Phone</th>
          <th className="py-3 px-3">Password</th>
          <th className="py-3 px-3">MetaMask Wallet</th>
          <th className="py-3 px-3">Counts</th>
        </>
      );
    case "batches":
      return (
        <>
          <th className="py-3 px-3">Batch ID</th>
          <th className="py-3 px-3">Honey Type</th>
          <th className="py-3 px-3">Beekeeper</th>
          <th className="py-3 px-3">Qty (kg)</th>
          <th className="py-3 px-3">Status</th>
          <th className="py-3 px-3">Blockchain Anchor</th>
        </>
      );
    case "hives":
      return (
        <>
          <th className="py-3 px-3">Hive Code</th>
          <th className="py-3 px-3">Status</th>
          <th className="py-3 px-3">Biological Twin (24/7)</th>
          <th className="py-3 px-3">Beekeeper</th>
          <th className="py-3 px-3">Cluster</th>
          <th className="py-3 px-3">Location</th>
          <th className="py-3 px-3">Telemetry</th>
        </>
      );
    case "clusters":
      return (
        <>
          <th className="py-3 px-3">Cluster Name</th>
          <th className="py-3 px-3">District</th>
          <th className="py-3 px-3">State</th>
          <th className="py-3 px-3">Beekeepers</th>
          <th className="py-3 px-3">Hives</th>
        </>
      );
    case "qualityTests":
      return (
        <>
          <th className="py-3 px-3">Batch</th>
          <th className="py-3 px-3">Moisture</th>
          <th className="py-3 px-3">Sucrose</th>
          <th className="py-3 px-3">Fructose</th>
          <th className="py-3 px-3">HMF</th>
          <th className="py-3 px-3">Result</th>
        </>
      );
    case "events":
      return (
        <>
          <th className="py-3 px-3">Batch</th>
          <th className="py-3 px-3">Stage</th>
          <th className="py-3 px-3">Actor</th>
          <th className="py-3 px-3">Location</th>
          <th className="py-3 px-3">Tx Hash</th>
          <th className="py-3 px-3">Timestamp</th>
        </>
      );
    case "jars":
      return (
        <>
          <th className="py-3 px-3">Bottle Serial</th>
          <th className="py-3 px-3">Batch</th>
          <th className="py-3 px-3">Net Wt</th>
          <th className="py-3 px-3">Scans</th>
          <th className="py-3 px-3">State</th>
        </>
      );
    case "scans":
      return (
        <>
          <th className="py-3 px-3">Batch</th>
          <th className="py-3 px-3">Location</th>
          <th className="py-3 px-3">Device</th>
          <th className="py-3 px-3">IP Address</th>
          <th className="py-3 px-3">Scanned At</th>
        </>
      );
    case "sensors":
      return (
        <>
          <th className="py-3 px-3">Hive</th>
          <th className="py-3 px-3">Virtual IoT Hardware</th>
          <th className="py-3 px-3">Network & Buffer</th>
          <th className="py-3 px-3">Temp</th>
          <th className="py-3 px-3">Humidity</th>
          <th className="py-3 px-3">Weight</th>
          <th className="py-3 px-3">Activity</th>
          <th className="py-3 px-3">Battery</th>
          <th className="py-3 px-3">Timestamp</th>
        </>
      );
    case "ai":
      return (
        <>
          <th className="py-3 px-3">Hive</th>
          <th className="py-3 px-3">Health Score</th>
          <th className="py-3 px-3">Risk Level</th>
          <th className="py-3 px-3">Yield Forecast</th>
          <th className="py-3 px-3">Confidence</th>
        </>
      );
    case "lineage":
      return (
        <>
          <th className="py-3 px-3">Batch ID</th>
          <th className="py-3 px-3">Node Type</th>
          <th className="py-3 px-3">Data Hash</th>
          <th className="py-3 px-3">Parent Node</th>
          <th className="py-3 px-3">Jar Serial</th>
        </>
      );
    case "batchHives":
      return (
        <>
          <th className="py-3 px-3">Batch ID</th>
          <th className="py-3 px-3">Hive Code</th>
          <th className="py-3 px-3">Contribution Weight</th>
        </>
      );
    case "feedback":
      return (
        <>
          <th className="py-3 px-3">Alert Key</th>
          <th className="py-3 px-3">Hive</th>
          <th className="py-3 px-3">Outcome</th>
          <th className="py-3 px-3">Beekeeper Note</th>
          <th className="py-3 px-3">Logged At</th>
        </>
      );
    case "chatSessions":
      return (
        <>
          <th className="py-3 px-3">Session UUID</th>
          <th className="py-3 px-3">User</th>
          <th className="py-3 px-3">Session Title</th>
          <th className="py-3 px-3">Hive Code</th>
          <th className="py-3 px-3">Message Count</th>
        </>
      );
    case "encryptedChats":
      return (
        <>
          <th className="py-3 px-3">User</th>
          <th className="py-3 px-3">Role</th>
          <th className="py-3 px-3">Hive</th>
          <th className="py-3 px-3">AES-256 Ciphertext</th>
          <th className="py-3 px-3">Auth Tag</th>
        </>
      );
    default:
      return null;
  }
}

function renderTableCells(
  tab: EntityKey,
  item: any,
  options?: {
    showPassword?: boolean;
    onTogglePassword?: () => void;
    onSyncMetaMask?: () => void;
    fleetStatus?: Record<string, any>;
    sensorRowMetadata?: Map<number | string, { isNetConnected: boolean; bufferCount: number }>;
    togglingHive?: string | null;
    togglingIot?: string | null;
    togglingNet?: string | null;
    onToggleHiveBiology?: (hiveCode: string, active: boolean) => void;
    onToggleIotDevice?: (hiveCode: string, enabled: boolean) => void;
    onToggleNetwork?: (hiveCode: string, connected: boolean) => void;
    onSelectGroup?: (groupKey: string) => void;
    isHiveFullySelected?: (groupKey: string) => boolean;
  }
) {
  switch (tab) {
    case "users": {
      const isPassShown = !!options?.showPassword;
      return (
        <>
          <td className="py-2.5 px-3 font-semibold text-white">{item.name}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.email}</td>
          <td className="py-2.5 px-3">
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
          <td className="py-2.5 px-3 font-mono text-stone-300 whitespace-nowrap">{formatPhoneDisplay(item.phone)}</td>

          {/* Password (bcrypt hash) */}
          <td className="py-2.5 px-3">
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              {isPassShown ? (
                <span
                  className="text-amber-300 select-all font-mono text-[10px] bg-stone-900/90 px-1.5 py-0.5 rounded border border-stone-700 truncate max-w-[130px]"
                  title={item.password || "No password set"}
                >
                  {item.password ? `${item.password.slice(0, 14)}...` : "—"}
                </span>
              ) : (
                <span className="text-stone-400 tracking-wider font-bold text-xs">••••••••</span>
              )}
              <button
                type="button"
                onClick={options?.onTogglePassword}
                className="text-stone-500 hover:text-amber-400 p-0.5 transition-colors cursor-pointer"
                title={isPassShown ? "Hide hash" : "Reveal bcrypt hash"}
              >
                {isPassShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </td>

          {/* Registered MetaMask Wallet */}
          <td className="py-2.5 px-3 font-mono text-[11px]">
            {item.walletAddress ? (
              <div className="flex items-center gap-1.5">
                <a
                  href={`https://sepolia.etherscan.io/address/${item.walletAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/70 transition-colors font-mono text-[11px]"
                  title={`Sepolia Etherscan: ${item.walletAddress}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {item.walletAddress.slice(0, 6)}...{item.walletAddress.slice(-4)}
                  <ExternalLink className="w-2.5 h-2.5 text-emerald-400/80" />
                </a>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span className="text-stone-500 italic text-[11px]">Unlinked</span>
                <button
                  type="button"
                  onClick={options?.onSyncMetaMask}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 transition-all cursor-pointer"
                  title="Link/Sync browser MetaMask wallet to this user in DB"
                >
                  <Wallet className="w-3 h-3 text-amber-400" />
                  Sync MM
                </button>
              </div>
            )}
          </td>

          <td className="py-2.5 px-3 text-stone-400 font-mono text-[11px]">
            {item.role === "BEEKEEPER"
              ? `${item._count?.honeyBatches || 0} batches · ${item._count?.hives || 0} hives`
              : item.role === "LAB"
                ? `${item._count?.qualityTests || 0} lab tests`
                : ["PROCESSOR", "DISTRIBUTOR", "RETAILER"].includes(item.role)
                  ? `${item._count?.supplyEvents || 0} supply events`
                  : `${item._count?.honeyBatches || 0} batches · ${item._count?.hives || 0} hives`}
          </td>
        </>
      );
    }
    case "batches":
      return (
        <>
          <td className="py-2.5 px-3 font-mono font-bold text-amber-300">{item.batchId}</td>
          <td className="py-2.5 px-3 text-stone-200">{item.honeyType}</td>
          <td className="py-2.5 px-3 text-stone-300">{item.beekeeper?.name || "—"}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.quantity} kg</td>
          <td className="py-2.5 px-3">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-800 text-stone-300 border border-stone-700">
              {item.status}
            </span>
          </td>
          <td className="py-2.5 px-3 font-mono text-[11px]">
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
    case "hives": {
      const hiveSim = options?.fleetStatus?.[item.hiveCode];
      const isBioActive = hiveSim !== undefined ? hiveSim.hiveBiologicalActive : true;
      const isToggling = options?.togglingHive === item.hiveCode;

      return (
        <>
          <td className="py-2.5 px-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                options?.onSelectGroup?.(item.hiveCode);
              }}
              className={`group/hive inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-bold transition-all border cursor-pointer ${
                options?.isHiveFullySelected?.(item.hiveCode)
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                  : "bg-emerald-950/40 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/60 hover:border-emerald-500 hover:text-white"
              }`}
              title={
                options?.isHiveFullySelected?.(item.hiveCode)
                  ? `Click to Deselect all records for ${item.hiveCode}`
                  : `Click to Select all records for ${item.hiveCode}`
              }
            >
              <span>{item.hiveCode}</span>
              <span className={`text-[10px] ${options?.isHiveFullySelected?.(item.hiveCode) ? "text-amber-400 font-bold" : "text-stone-400 group-hover/hive:text-emerald-300"}`}>
                {options?.isHiveFullySelected?.(item.hiveCode) ? "✓" : "+"}
              </span>
            </button>
          </td>
          <td className="py-2.5 px-3">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                item.status === "ACTIVE"
                  ? "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
                  : "bg-red-950/80 text-red-300 border border-red-800"
              }`}
            >
              {item.status || "ACTIVE"}
            </span>
          </td>
          <td className="py-2.5 px-3">
            <button
              type="button"
              disabled={isToggling}
              onClick={() => options?.onToggleHiveBiology?.(item.hiveCode, !isBioActive)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all border ${
                isBioActive
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-300 hover:bg-sky-500/25 active:scale-95"
                  : "bg-red-500/15 border-red-500/30 text-red-300 hover:bg-red-500/25 active:scale-95"
              } ${isToggling ? "opacity-60 cursor-wait" : "cursor-pointer"}`}
              title={isBioActive ? "Click to Pause Colony Activity" : "Click to Activate Colony Activity"}
            >
              <Activity className={`w-3 h-3 ${isBioActive ? "text-sky-400" : "text-rose-400"}`} />
              <span>{isBioActive ? "Colony Active" : "Colony Paused"}</span>
            </button>
          </td>
          <td className="py-2.5 px-3 text-stone-300">{item.beekeeper?.name || "Unassigned"}</td>
          <td className="py-2.5 px-3 text-stone-300">{item.cluster?.name || "None"}</td>
          <td className="py-2.5 px-3 text-stone-400">{item.location || "—"}</td>
          <td className="py-2.5 px-3 text-stone-400 font-mono text-[11px]">
            {item._count?.sensorReadings || 0} telemetry · {item._count?.aiPredictions || 0} AI
          </td>
        </>
      );
    }
    case "clusters":
      return (
        <>
          <td className="py-2.5 px-3 font-bold text-white">{item.name}</td>
          <td className="py-2.5 px-3 text-stone-300">{item.district}</td>
          <td className="py-2.5 px-3 text-stone-400">{item.state}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.totalBeekeepers}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.totalHives}</td>
        </>
      );
    case "qualityTests":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-cyan-300">{item.batch?.batchId}</td>
          <td className="py-2.5 px-3 font-mono">{item.moisture}%</td>
          <td className="py-2.5 px-3 font-mono">{item.sucrose}%</td>
          <td className="py-2.5 px-3 font-mono">{item.fructose}%</td>
          <td className="py-2.5 px-3 font-mono">{item.hfmContent} mg/kg</td>
          <td className="py-2.5 px-3">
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
          <td className="py-2.5 px-3 font-mono text-rose-300">{item.batch?.batchId}</td>
          <td className="py-2.5 px-3 font-bold text-stone-200">{item.stage}</td>
          <td className="py-2.5 px-3 text-stone-300">{item.actor?.name}</td>
          <td className="py-2.5 px-3 text-stone-400">{item.location || "—"}</td>
          <td className="py-2.5 px-3 font-mono text-[11px] text-stone-400 truncate max-w-[120px]">
            {item.txHash ? `${item.txHash.slice(0, 10)}...` : "—"}
          </td>
          <td className="py-2.5 px-3 font-mono text-[11px]">
            {item.timestamp ? (
              <div
                className="flex flex-col leading-tight cursor-default group/time"
                title={`Raw Backend DB ISO: ${new Date(item.timestamp).toISOString()}`}
              >
                <div className="flex items-center gap-1.5 text-stone-200 font-semibold whitespace-nowrap">
                  <span>
                    {new Date(item.timestamp).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-amber-400/90 font-normal">
                    {new Date(item.timestamp).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div className="text-[10px] text-stone-500 font-mono tracking-tight group-hover/time:text-stone-300 transition-colors whitespace-nowrap">
                  {new Date(item.timestamp).toISOString().replace("T", " ").slice(0, 19)} UTC
                </div>
              </div>
            ) : (
              <span className="text-stone-500">—</span>
            )}
          </td>
        </>
      );
    case "jars":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-amber-300">{item.serial || item.jarSerial || `#${item.id}`}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.batch?.batchId || "—"}</td>
          <td className="py-2.5 px-3 font-mono">{item.netWeightG || 500} g</td>
          <td className="py-2.5 px-3 font-mono">{item.scannedCount ?? 0}</td>
          <td className="py-2.5 px-3 font-semibold text-stone-300">{item.status || item.state || "MINTED"}</td>
        </>
      );
    case "scans":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-fuchsia-300">{item.batch?.batchId}</td>
          <td className="py-2.5 px-3 text-stone-300">{item.location || (item.city ? `${item.city}, ${item.state || "—"}` : "Localhost (Dev Scan)")}</td>
          <td className="py-2.5 px-3 text-stone-400">{item.device || (/mobile|android|iphone|ipad/i.test(item.userAgent || "") ? "Mobile" : "Desktop")}</td>
          <td className="py-2.5 px-3 font-mono text-[11px] text-stone-400">{item.ipAddress}</td>
          <td className="py-2.5 px-3 font-mono text-[11px]">
            {item.scannedAt ? (
              <div
                className="flex flex-col leading-tight cursor-default group/scantime"
                title={`Raw Backend DB ISO: ${new Date(item.scannedAt).toISOString()}`}
              >
                <div className="flex items-center gap-1.5 text-stone-200 font-semibold whitespace-nowrap">
                  <span>
                    {new Date(item.scannedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-amber-400/90 font-normal">
                    {new Date(item.scannedAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div className="text-[10px] text-stone-500 font-mono tracking-tight group-hover/scantime:text-stone-300 transition-colors whitespace-nowrap">
                  {new Date(item.scannedAt).toISOString().replace("T", " ").slice(0, 19)} UTC
                </div>
              </div>
            ) : (
              <span className="text-stone-500">—</span>
            )}
          </td>
        </>
      );
    case "sensors": {
      const hiveCode = item.hive?.hiveCode || item.hiveCode;
      const hiveSim = options?.fleetStatus?.[hiveCode];
      const isIotEnabled = hiveSim !== undefined ? hiveSim.iotDeviceEnabled : true;
      const currentFleetNet = hiveSim !== undefined ? hiveSim.networkConnected : true;

      const liveBufferCount = hiveSim?.bufferCount || 0;

      // Consistent Hardware & Network State:
      // A virtual hive has a single network uplink. All rows of that hive consistently
      // display the hive's actual live WiFi connection status and active edge buffer count.
      const isNetConnected = currentFleetNet;
      const bufferCount = !currentFleetNet ? liveBufferCount : 0;

      const isTogglingIot = options?.togglingIot === hiveCode;
      const isTogglingNet = options?.togglingNet === hiveCode;

      return (
        <>
          <td className="py-2.5 px-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                options?.onSelectGroup?.(hiveCode);
              }}
              className={`group/hive inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-mono text-xs font-bold transition-all border cursor-pointer ${
                options?.isHiveFullySelected?.(hiveCode)
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-[0_0_8px_rgba(245,158,11,0.25)]"
                  : "bg-sky-950/40 text-sky-300 border-sky-800/60 hover:bg-sky-900/60 hover:border-sky-500 hover:text-white"
              }`}
              title={
                options?.isHiveFullySelected?.(hiveCode)
                  ? `Click to Deselect all records for ${hiveCode}`
                  : `Click to Select all records for ${hiveCode}`
              }
            >
              <span>{hiveCode}</span>
              <span className={`text-[10px] ${options?.isHiveFullySelected?.(hiveCode) ? "text-amber-400 font-bold" : "text-stone-400 group-hover/hive:text-sky-300"}`}>
                {options?.isHiveFullySelected?.(hiveCode) ? "✓" : "+"}
              </span>
            </button>
          </td>
          <td className="py-2.5 px-3">
            <button
              type="button"
              disabled={isTogglingIot}
              onClick={() => options?.onToggleIotDevice?.(hiveCode, !isIotEnabled)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all border ${
                isIotEnabled
                  ? "bg-sky-500/15 border-sky-500/40 text-sky-300 hover:bg-sky-500/25 active:scale-95"
                  : "bg-red-500/15 border-red-500/30 text-red-300 hover:bg-red-500/25 active:scale-95"
              } ${isTogglingIot ? "opacity-60 cursor-wait" : "cursor-pointer"}`}
              title={isIotEnabled ? "Click to Disable Hardware Sensor Node" : "Click to Enable Hardware Sensor Node"}
            >
              <Power className={`w-3 h-3 ${isIotEnabled ? "text-sky-400" : "text-rose-400"}`} />
              <span>{isIotEnabled ? "Hardware Active" : "Power Disabled"}</span>
            </button>
          </td>
          <td className="py-2.5 px-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                disabled={isTogglingNet || !isIotEnabled}
                onClick={() => options?.onToggleNetwork?.(hiveCode, !currentFleetNet)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
                  !isIotEnabled
                    ? "bg-stone-900 text-stone-500 border-stone-800 cursor-not-allowed"
                    : isNetConnected
                    ? "bg-emerald-950/80 text-emerald-300 border-emerald-800 hover:bg-emerald-900 cursor-pointer"
                    : "bg-amber-950/80 text-amber-300 border-amber-800 hover:bg-amber-900 cursor-pointer"
                }`}
                title={
                  !isIotEnabled
                    ? "Hardware is disabled"
                    : currentFleetNet
                    ? "WiFi is currently Connected. Click to Disconnect (Switch to Offline Buffer)"
                    : `WiFi is currently Disconnected. Click to Reconnect WiFi (Sync Buffer to Cloud)`
                }
              >
                {isNetConnected ? <Wifi className="w-2.5 h-2.5 text-emerald-400" /> : <WifiOff className="w-2.5 h-2.5 text-amber-400" />}
                <span>{isNetConnected ? "WiFi Online" : "WiFi Offline"}</span>
              </button>
              {bufferCount > 0 && (
                <span 
                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                  title={`Packet #${bufferCount} in edge buffer sequence`}
                >
                  Buf: {bufferCount}
                </span>
              )}
            </div>
          </td>
          <td className="py-2.5 px-3 font-mono">{item.temperature}°C</td>
          <td className="py-2.5 px-3 font-mono">{item.humidity}%</td>
          <td className="py-2.5 px-3 font-mono">{item.weight} kg</td>
          <td className="py-2.5 px-3 font-mono">{item.beeActivity} hz</td>
          <td className="py-2.5 px-3 font-mono">{item.battery}%</td>
          <td className="py-2.5 px-3 font-mono text-[11px]">
            {item.timestamp ? (
              <div
                className="flex flex-col leading-tight cursor-default group/time"
                title={`Raw Backend DB ISO: ${new Date(item.timestamp).toISOString()}`}
              >
                <div className="flex items-center gap-1.5 text-stone-200 font-semibold whitespace-nowrap">
                  <span>
                    {new Date(item.timestamp).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-amber-400/90 font-normal">
                    {new Date(item.timestamp).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div className="text-[10px] text-stone-500 font-mono tracking-tight group-hover/time:text-stone-300 transition-colors whitespace-nowrap">
                  {new Date(item.timestamp).toISOString().replace("T", " ").slice(0, 19)} UTC
                </div>
              </div>
            ) : (
              <span className="text-stone-500">—</span>
            )}
          </td>
        </>
      );
    }
    case "ai":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-green-300">{item.hive?.hiveCode}</td>
          <td className="py-2.5 px-3 font-mono font-bold text-white">{item.healthScore}/100</td>
          <td className="py-2.5 px-3">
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
          <td className="py-2.5 px-3 font-mono">{item.productivityPrediction ? `${item.productivityPrediction} kg` : "—"}</td>
          <td className="py-2.5 px-3 font-mono">{item.productivityConfidence ? `${(Number(item.productivityConfidence) * 100).toFixed(0)}%` : "—"}</td>
        </>
      );
    case "lineage":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-teal-300">{item.batch?.batchId}</td>
          <td className="py-2.5 px-3 font-bold text-stone-200">{item.nodeType}</td>
          <td className="py-2.5 px-3 font-mono text-[11px] text-stone-400 truncate max-w-[120px]">{item.dataHash ? `${item.dataHash.slice(0, 14)}...` : "—"}</td>
          <td className="py-2.5 px-3 text-stone-400 font-mono text-[11px]">{item.parent ? `#${item.parent.id} (${item.parent.nodeType})` : "Root (Origin)"}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.jarSerial || "—"}</td>
        </>
      );
    case "batchHives":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-amber-300">{item.batch?.batchId}</td>
          <td className="py-2.5 px-3 font-mono text-emerald-300">{item.hive?.hiveCode}</td>
          <td className="py-2.5 px-3 font-mono text-stone-200">{item.weightKg ? `${item.weightKg} kg` : "—"}</td>
        </>
      );
    case "feedback":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.alertKey}</td>
          <td className="py-2.5 px-3 font-mono text-emerald-300">{item.hive?.hiveCode}</td>
          <td className="py-2.5 px-3">
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              item.outcome === "CONFIRMED" ? "bg-red-950/80 text-red-300 border border-red-800" : "bg-emerald-950/80 text-emerald-300 border border-emerald-800"
            }`}>
              {item.outcome}
            </span>
          </td>
          <td className="py-2.5 px-3 text-stone-400 truncate max-w-[200px]">{item.note || "—"}</td>
          <td className="py-2.5 px-3 font-mono text-[11px]">
            {item.createdAt ? (
              <div
                className="flex flex-col leading-tight cursor-default group/time"
                title={`Raw Backend DB ISO: ${new Date(item.createdAt).toISOString()}`}
              >
                <div className="flex items-center gap-1.5 text-stone-200 font-semibold whitespace-nowrap">
                  <span>
                    {new Date(item.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-amber-400/90 font-normal">
                    {new Date(item.createdAt).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div className="text-[10px] text-stone-500 font-mono tracking-tight group-hover/time:text-stone-300 transition-colors whitespace-nowrap">
                  {new Date(item.createdAt).toISOString().replace("T", " ").slice(0, 19)} UTC
                </div>
              </div>
            ) : (
              <span className="text-stone-500">—</span>
            )}
          </td>
        </>
      );
    case "chatSessions":
      return (
        <>
          <td className="py-2.5 px-3 font-mono text-[11px] text-indigo-300 truncate max-w-[100px]">{item.id ? `${item.id.slice(0, 8)}...` : "—"}</td>
          <td className="py-2.5 px-3 text-white font-medium">{item.user?.name}</td>
          <td className="py-2.5 px-3 text-stone-200">{item.title}</td>
          <td className="py-2.5 px-3 font-mono text-emerald-300">{item.hiveCode}</td>
          <td className="py-2.5 px-3 font-mono text-stone-400">{item._count?.messages || 0} messages</td>
        </>
      );
    case "encryptedChats":
      return (
        <>
          <td className="py-2.5 px-3 text-white font-medium">{item.user?.name}</td>
          <td className="py-2.5 px-3 font-mono text-stone-300">{item.role}</td>
          <td className="py-2.5 px-3 font-mono text-emerald-300">{item.hiveCode}</td>
          <td className="py-2.5 px-3 font-mono text-[11px] text-stone-400 truncate max-w-[160px]">{item.encryptedText ? `${item.encryptedText.slice(0, 24)}...` : "—"}</td>
          <td className="py-2.5 px-3 font-mono text-[11px] text-stone-500 truncate max-w-[80px]">{item.tag}</td>
        </>
      );
    default:
      return null;
  }
}

// ---------------- INLINE ROW EDITING CELLS GENERATOR ---------------- //

function renderInlineEditCells(
  tab: EntityKey,
  item: any,
  onChange: (field: string, val: any) => void,
  options?: { walletAddress?: string | null }
) {
  const inputClass =
    "bg-stone-800 border border-amber-500/80 rounded px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400 w-full";
  const selectClass =
    "bg-stone-800 border border-amber-500/80 rounded px-2 py-1 text-xs text-amber-300 font-semibold focus:outline-none focus:ring-1 focus:ring-amber-400 w-full";

  switch (tab) {
    case "users":
      return (
        <>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.name || ""}
              onChange={(e) => onChange("name", e.target.value)}
              className={inputClass}
              placeholder="Full Name"
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="email"
              value={item.email || ""}
              onChange={(e) => onChange("email", e.target.value)}
              className={`${inputClass} font-mono`}
              placeholder="Email"
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.role || "BEEKEEPER"}
              onChange={(e) => onChange("role", e.target.value)}
              className={selectClass}
            >
              <option value="BEEKEEPER">BEEKEEPER</option>
              <option value="PROCESSOR">PROCESSOR</option>
              <option value="LAB">LAB</option>
              <option value="DISTRIBUTOR">DISTRIBUTOR</option>
              <option value="WHOLESALER">WHOLESALER</option>
              <option value="RETAILER">RETAILER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.phone || ""}
              onChange={(e) => onChange("phone", formatPhoneInput(e.target.value))}
              className={`${inputClass} font-mono`}
              placeholder="+91 97192 97192"
              maxLength={16}
            />
          </td>
          {/* Inline Edit Password */}
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.newPassword || ""}
              onChange={(e) => onChange("newPassword", e.target.value)}
              className={`${inputClass} font-mono text-[11px]`}
              placeholder="New pass (blank=keep)"
              title="Enter new password to hash with bcrypt, or leave blank to keep existing"
            />
          </td>
          {/* Inline Edit MetaMask Wallet */}
          <td className="py-1.5 px-2">
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={item.walletAddress || ""}
                onChange={(e) => onChange("walletAddress", e.target.value)}
                className={`${inputClass} font-mono text-[11px] min-w-[130px]`}
                placeholder="0x... address"
              />
              {options?.walletAddress && (
                <button
                  type="button"
                  onClick={() => onChange("walletAddress", options.walletAddress)}
                  className="px-1.5 py-1 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 shrink-0 whitespace-nowrap cursor-pointer"
                  title={`Paste current connected MetaMask: ${options.walletAddress}`}
                >
                  My MM
                </button>
              )}
            </div>
          </td>
          <td className="py-1.5 px-2 text-stone-500 text-[11px] font-mono">
            {item.role === "BEEKEEPER"
              ? `${item._count?.honeyBatches || 0} batches · ${item._count?.hives || 0} hives`
              : item.role === "LAB"
                ? `${item._count?.qualityTests || 0} lab tests`
                : ["PROCESSOR", "DISTRIBUTOR", "RETAILER"].includes(item.role)
                  ? `${item._count?.supplyEvents || 0} supply events`
                  : `${item._count?.honeyBatches || 0} batches · ${item._count?.hives || 0} hives`}
          </td>
        </>
      );

    case "batches":
      return (
        <>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.batchId || ""}
              onChange={(e) => onChange("batchId", e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.honeyType || ""}
              onChange={(e) => onChange("honeyType", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2 text-stone-400 font-mono text-[11px]">
            Beekeeper #{item.beekeeperId || item.beekeeper?.id || "—"}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.quantity || 0}
              onChange={(e) => onChange("quantity", e.target.value)}
              className={`${inputClass} font-mono w-20`}
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.status || "HARVESTED"}
              onChange={(e) => onChange("status", e.target.value)}
              className={selectClass}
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
          </td>
          <td className="py-1.5 px-2 text-stone-400 font-mono text-[11px] truncate max-w-[120px]">
            {item.blockchainTx ? `${item.blockchainTx.slice(0, 8)}...` : "Not Anchored"}
          </td>
        </>
      );

    case "hives":
      return (
        <>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.hiveCode || ""}
              onChange={(e) => onChange("hiveCode", e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.status || "ACTIVE"}
              onChange={(e) => onChange("status", e.target.value)}
              className={selectClass}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="DELETED">DELETED</option>
            </select>
          </td>
          <td className="py-1.5 px-2 text-stone-400">
            {item.beekeeper?.name || `ID #${item.beekeeperId || "—"}`}
          </td>
          <td className="py-1.5 px-2 text-stone-400">
            {item.cluster?.name || `Cluster #${item.clusterId || "—"}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.location || ""}
              onChange={(e) => onChange("location", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2 text-stone-500 text-[11px] font-mono">
            {item._count?.sensorReadings || 0} telemetry
          </td>
        </>
      );

    case "clusters":
      return (
        <>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.name || ""}
              onChange={(e) => onChange("name", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.district || ""}
              onChange={(e) => onChange("district", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.state || ""}
              onChange={(e) => onChange("state", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              value={item.totalBeekeepers || 0}
              onChange={(e) => onChange("totalBeekeepers", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              value={item.totalHives || 0}
              onChange={(e) => onChange("totalHives", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
        </>
      );

    case "qualityTests":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-cyan-300">
            {item.batch?.batchId || `Batch #${item.batchId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.moisture || 0}
              onChange={(e) => onChange("moisture", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.sucrose || 0}
              onChange={(e) => onChange("sucrose", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.fructose || 0}
              onChange={(e) => onChange("fructose", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.hfmContent || 0}
              onChange={(e) => onChange("hfmContent", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.result || "PASSED"}
              onChange={(e) => onChange("result", e.target.value)}
              className={selectClass}
            >
              <option value="PASSED">PASSED</option>
              <option value="FAILED">FAILED</option>
              <option value="PENDING">PENDING</option>
            </select>
          </td>
        </>
      );

    case "ai":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-green-300">
            {item.hive?.hiveCode || `Hive #${item.hiveId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              value={item.healthScore || 0}
              onChange={(e) => onChange("healthScore", e.target.value)}
              className={`${inputClass} font-mono w-16`}
              min="0"
              max="100"
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.riskLevel || "LOW"}
              onChange={(e) => onChange("riskLevel", e.target.value)}
              className={selectClass}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.productivityPrediction || ""}
              onChange={(e) => onChange("productivityPrediction", e.target.value)}
              className={`${inputClass} font-mono w-20`}
              placeholder="kg"
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.01"
              value={item.productivityConfidence || ""}
              onChange={(e) => onChange("productivityConfidence", e.target.value)}
              className={`${inputClass} font-mono w-16`}
              placeholder="0.95"
            />
          </td>
        </>
      );

    case "events":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-rose-300">
            {item.batch?.batchId || `Batch #${item.batchId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.stage || ""}
              onChange={(e) => onChange("stage", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2 text-stone-400">
            {item.actor?.name || `Actor #${item.actorId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.location || ""}
              onChange={(e) => onChange("location", e.target.value)}
              className={inputClass}
            />
          </td>
          <td className="py-1.5 px-2 text-stone-500 font-mono text-[11px] truncate max-w-[100px]">
            {item.txHash || "—"}
          </td>
        </>
      );

    case "jars":
      return (
        <>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.serial || ""}
              onChange={(e) => onChange("serial", e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </td>
          <td className="py-1.5 px-2 font-mono text-stone-400">
            {item.batch?.batchId || `Batch #${item.batchId}`}
          </td>
          <td className="py-1.5 px-2 font-mono text-stone-300">
            500g
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              value={item.scannedCount || 0}
              onChange={(e) => onChange("scannedCount", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.status || "MINTED"}
              onChange={(e) => onChange("status", e.target.value)}
              className={selectClass}
            >
              <option value="MINTED">MINTED</option>
              <option value="SOLD">SOLD</option>
              <option value="FLAGGED">FLAGGED</option>
            </select>
          </td>
        </>
      );

    case "sensors":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-sky-300">
            {item.hive?.hiveCode || `Hive #${item.hiveId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.temperature || 0}
              onChange={(e) => onChange("temperature", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.humidity || 0}
              onChange={(e) => onChange("humidity", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.weight || 0}
              onChange={(e) => onChange("weight", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.beeActivity || 0}
              onChange={(e) => onChange("beeActivity", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              value={item.battery || 0}
              onChange={(e) => onChange("battery", e.target.value)}
              className={`${inputClass} font-mono w-16`}
            />
          </td>
        </>
      );

    case "lineage":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-teal-300">
            {item.batch?.batchId || `Batch #${item.batchId}`}
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.nodeType || "HARVEST"}
              onChange={(e) => onChange("nodeType", e.target.value)}
              className={selectClass}
            >
              <option value="HARVEST">HARVEST</option>
              <option value="TRANSFER_INITIATED">TRANSFER_INITIATED</option>
              <option value="TRANSFER_ACCEPTED">TRANSFER_ACCEPTED</option>
              <option value="FILTERED">FILTERED</option>
              <option value="LAB_SAMPLE">LAB_SAMPLE</option>
              <option value="LAB_REPORT">LAB_REPORT</option>
              <option value="PACKAGING">PACKAGING</option>
              <option value="BOTTLE">BOTTLE</option>
            </select>
          </td>
          <td className="py-1.5 px-2 text-stone-500 font-mono text-[11px] truncate max-w-[100px]">
            {item.dataHash?.slice(0, 12)}...
          </td>
          <td className="py-1.5 px-2 text-stone-400 font-mono text-[11px]">
            {item.parentId ? `#${item.parentId}` : "Root"}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="text"
              value={item.jarSerial || ""}
              onChange={(e) => onChange("jarSerial", e.target.value)}
              className={`${inputClass} font-mono`}
              placeholder="Serial"
            />
          </td>
        </>
      );

    case "batchHives":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-amber-300">
            {item.batch?.batchId || `Batch #${item.batchId}`}
          </td>
          <td className="py-1.5 px-2 font-mono text-emerald-300">
            {item.hive?.hiveCode || `Hive #${item.hiveId}`}
          </td>
          <td className="py-1.5 px-2">
            <input
              type="number"
              step="0.1"
              value={item.weightKg || 0}
              onChange={(e) => onChange("weightKg", e.target.value)}
              className={`${inputClass} font-mono w-24`}
            />
          </td>
        </>
      );

    case "feedback":
      return (
        <>
          <td className="py-1.5 px-2 font-mono text-stone-400">{item.alertKey}</td>
          <td className="py-1.5 px-2 font-mono text-emerald-300">
            {item.hive?.hiveCode || `Hive #${item.hiveId}`}
          </td>
          <td className="py-1.5 px-2">
            <select
              value={item.outcome || "CONFIRMED"}
              onChange={(e) => onChange("outcome", e.target.value)}
              className={selectClass}
            >
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="FALSE_ALARM">FALSE_ALARM</option>
              <option value="TREATED">TREATED</option>
            </select>
          </td>
          <td className="py-1.5 px-2" colSpan={2}>
            <input
              type="text"
              value={item.note || ""}
              onChange={(e) => onChange("note", e.target.value)}
              className={inputClass}
              placeholder="Beekeeper note..."
            />
          </td>
        </>
      );

    default:
      return (
        <td colSpan={5} className="py-1.5 px-2 text-stone-400 italic">
          Inline editing not configured for this entity.
        </td>
      );
  }
}
