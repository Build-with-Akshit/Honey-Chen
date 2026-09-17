"use client";

/**
 * Dashboard layout — v2 responsive (architecture.md §3).
 * BEEKEEPER gets BOTH compositions, same tokens:
 *   < lg  : mobile app shell — 56px header + content + bottom tab bar
 *           with raised center Scan (design.md §4.2)
 *   ≥ lg  : desktop shell — 240px sidebar + topbar (wallet/network/lang)
 *           content up to max-w-[1100px]
 * Other roles keep the desktop sidebar at all sizes until Phase 3.
 * Auth redirect + wallet auto-link behavior unchanged (frozen backend).
 */

import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useTransition, useCallback } from "react";
import type { UserRole } from "@/lib/contracts";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import Footer from "@/components/Footer";
import BeekeeperVoiceButton from "@/components/ui/BeekeeperVoiceButton";
import {
  House,
  Hexagon,
  Droplets,
  Cpu,
  Brain,
  Stethoscope,
  QrCode,
  LayoutDashboard,
  MapPin,
  Users,
  Activity,
  Package,
  Factory,
  FlaskConical,
  CheckCircle2,
  FileText,
  BadgeCheck,
  Truck,
  Building2,
  Send,
  ShoppingBasket,
  ArrowRightLeft,
  Store,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Menu,
  X,
  Heart,
  Settings,
  type LucideIcon,
} from "lucide-react";

/* ── Beekeeper nav (shared by mobile tabs + desktop sidebar, architecture.md §3) ── */
const BK_TABS: { icon: IconKey; path: string; key: string }[] = [
  { icon: "home", path: "/dashboard/beekeeper", key: "tab.home" },
  { icon: "hives", path: "/dashboard/beekeeper/hives", key: "tab.hives" },
  { icon: "scan", path: "/dashboard/beekeeper/scan", key: "tab.scan" }, // mobile: center, raised
  { icon: "iot", path: "/dashboard/beekeeper/iot", key: "tab.iot" },
  { icon: "profile", path: "/dashboard/profile", key: "tab.profile" },
];

const NAV_ITEMS: Record<
  UserRole,
  { label: string; labelKey?: string; path: string; icon: LucideIcon; hideOnDesktop?: boolean }[]
> = {
  ADMIN: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Clusters", labelKey: "nav.clusters", path: "/dashboard/admin/clusters", icon: MapPin },
    { label: "Beekeepers", labelKey: "nav.beekeepers", path: "/dashboard/admin/beekeepers", icon: Users },
    { label: "All Batches", labelKey: "nav.allBatches", path: "/dashboard/admin/batches", icon: Package },
    { label: "Analytics", labelKey: "nav.analytics", path: "/dashboard/admin/analytics", icon: Activity },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  BEEKEEPER: [
    { label: "Home", labelKey: "nav.home", path: "/dashboard/beekeeper", icon: House },
    { label: "My Hives", labelKey: "nav.hives", path: "/dashboard/beekeeper/hives", icon: Hexagon },
    { label: "Harvest Honey", labelKey: "nav.harvest", path: "/dashboard/beekeeper/harvest", icon: Droplets },
    { label: "Sensor Data", labelKey: "nav.iot", path: "/dashboard/beekeeper/iot", icon: Cpu },
    { label: "AI Advisor", labelKey: "nav.ai", path: "/dashboard/beekeeper/ai", icon: Brain },
    { label: "Bee Doctor", labelKey: "nav.doctor", path: "/dashboard/beekeeper/disease-guide", icon: Stethoscope },
    { label: "Scan QR", labelKey: "nav.scan", path: "/dashboard/beekeeper/scan", icon: QrCode, hideOnDesktop: true },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  PROCESSOR: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Raw Honey", labelKey: "nav.incomingRaw", path: "/dashboard/supply-chain/incoming", icon: Package },
    { label: "Processing Queue", labelKey: "nav.processingQueue", path: "/dashboard/supply-chain/processing", icon: Factory },
    { label: "Processed Batches", labelKey: "nav.processedBatches", path: "/dashboard/supply-chain/processed", icon: CheckCircle2 },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  LAB: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Pending Tests", labelKey: "nav.pendingTests", path: "/dashboard/supply-chain/pending", icon: FlaskConical },
    { label: "Test Results", labelKey: "nav.testResults", path: "/dashboard/supply-chain/results", icon: FileText },
    { label: "Certificates", labelKey: "nav.certificates", path: "/dashboard/supply-chain/certificates", icon: BadgeCheck },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  DISTRIBUTOR: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Shipments", labelKey: "nav.incomingShipments", path: "/dashboard/supply-chain/incoming", icon: Package },
    { label: "Warehouse Stock", labelKey: "nav.warehouseStock", path: "/dashboard/supply-chain/warehouse", icon: Building2 },
    { label: "In Transit", labelKey: "nav.inTransit", path: "/dashboard/supply-chain/transit", icon: Truck },
    { label: "Dispatch History", labelKey: "nav.dispatchHistory", path: "/dashboard/supply-chain/dispatch", icon: Send },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  WHOLESALER: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Purchases", labelKey: "nav.purchases", path: "/dashboard/supply-chain/purchases", icon: ShoppingBasket },
    { label: "Warehouse Inventory", labelKey: "nav.warehouseInventory", path: "/dashboard/supply-chain/inventory", icon: Building2 },
    { label: "Retailer Transfers", labelKey: "nav.transfers", path: "/dashboard/supply-chain/transfers", icon: ArrowRightLeft },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  RETAILER: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Shipments", labelKey: "nav.receivedShipments", path: "/dashboard/supply-chain/received", icon: Package },
    { label: "Store Inventory", labelKey: "nav.storeInventory", path: "/dashboard/supply-chain/inventory", icon: Store },
    { label: "Sold Products", labelKey: "nav.soldProducts", path: "/dashboard/supply-chain/sold", icon: CheckCircle2 },
    { label: "Settings", labelKey: "nav.settings", path: "/dashboard/profile", icon: Settings },
  ],
  NONE: [],
};

const ROLE_NAMES: Record<UserRole, string> = {
  ADMIN: "Admin Console",
  BEEKEEPER: "Beekeeper Portal",
  PROCESSOR: "Factory / Processor",
  LAB: "Quality Lab",
  DISTRIBUTOR: "Distributor",
  WHOLESALER: "Wholesaler",
  RETAILER: "Retailer",
  NONE: "",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout, linkWallet } = useAuth();
  const wallet = useWallet();
  const router = useRouter();
  const pathname = usePathname();
  const { language, setLanguage, cycleLanguage, t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  // Clear optimistic nav state once pathname matches
  useEffect(() => {
    if (navigatingTo && pathname === navigatingTo) {
      setNavigatingTo(null);
    }
  }, [pathname, navigatingTo]);

  // Instant nav helper — sets optimistic highlight + uses startTransition so UI stays responsive
  const navigateTo = useCallback(
    (path: string) => {
      if (path === pathname) return;
      setNavigatingTo(path);
      startTransition(() => {
        router.push(path);
      });
    },
    [pathname, router],
  );

  const isBeekeeper = user?.role === "BEEKEEPER";

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  // Auto-link wallet and guarantee on-chain role authorization (frozen behavior)
  useEffect(() => {
    if (wallet.isConnected && wallet.address && user) {
      if (!user.walletAddress || user.walletAddress.toLowerCase() !== wallet.address.toLowerCase()) {
        linkWallet(wallet.address).catch(console.error);
      }
    }
  }, [wallet.isConnected, wallet.address, user?.walletAddress, linkWallet]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!user) return;
    const items = NAV_ITEMS[user.role as UserRole] || [];
    if (items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.altKey && !e.getModifierState?.("AltGraph") && e.key === "\\") {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
        return;
      }

      const isAltPressed =
        e.altKey ||
        (e.getModifierState && e.getModifierState("AltGraph")) ||
        (e.getModifierState && e.getModifierState("Alt"));

      if (isAltPressed) {
        if (e.key === "`" || e.code === "Backquote") {
          e.preventDefault();
          router.push("/");
          return;
        }
        if (e.key === "0" || e.code === "Digit0" || e.code === "Numpad0") {
          e.preventDefault();
          router.push("/dashboard/profile");
          return;
        }
        if (e.key === "ArrowDown" || e.code === "ArrowDown") {
          e.preventDefault();
          const currentIndex = items.findIndex((item) => item.path === pathname);
          const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
          router.push(items[nextIndex].path);
          return;
        }
        if (e.key === "ArrowUp" || e.code === "ArrowUp") {
          e.preventDefault();
          const currentIndex = items.findIndex((item) => item.path === pathname);
          const prevIndex = currentIndex === -1 ? 0 : (currentIndex - 1 + items.length) % items.length;
          router.push(items[prevIndex].path);
          return;
        }

        let digit = -1;
        if (!isNaN(Number(e.key)) && e.key.trim() !== "") {
          digit = parseInt(e.key);
        } else if (e.code && e.code.startsWith("Digit")) {
          digit = parseInt(e.code.replace("Digit", ""));
        } else if (e.code && e.code.startsWith("Numpad")) {
          digit = parseInt(e.code.replace("Numpad", ""));
        }
        if (digit > 0 && digit <= items.length) {
          e.preventDefault();
          router.push(items[digit - 1].path);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user, router, pathname]);

  /* ── Loading: skeleton (design.md §5.8) ── */
  if (isLoading || !user) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4" aria-busy="true">
        <div className="skeleton h-8 w-40" />
        <div className="card mt-4 space-y-3">
          <div className="skeleton h-16 w-full" />
          <div className="skeleton h-16 w-full" />
          <div className="skeleton h-16 w-2/3" />
        </div>
      </div>
    );
  }


  /* ═══════════ Desktop roles: sidebar (until Phase 3) ═══════════ */
  const navItems = NAV_ITEMS[user.role] || [];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--page)]">
      {/* Workspace Row: Sidebar + Main Content */}
      <div className="flex flex-1 min-w-0">
        {/* Sidebar Overlay (Mobile) */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <aside
          className={`${sidebarOpen ? "translate-x-0 w-64" : "-translate-x-full w-64 md:translate-x-0 md:w-[72px]"
            } sidebar fixed inset-y-0 left-0 z-40 md:sticky md:top-0 md:h-screen flex min-w-0 shrink-0 flex-col transition-[transform,width] duration-300`}
        >
        {/* Logo */}
        <div className="flex items-center gap-3 border-b p-4" style={{ borderColor: "var(--line)" }}>
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg shadow-sm border border-amber-500/30 bg-amber-500/10 hover:border-amber-500 hover:bg-amber-500/20 active:scale-95 transition-all"
            title={sidebarOpen ? "Collapse Sidebar (Ctrl + \\)" : "Expand Sidebar (Ctrl + \\)"}
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
          >
            <Image
              src="/favicon.png"
              alt="HoneyChain Logo"
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          </button>
          {sidebarOpen && (
            <div
              className="cursor-pointer min-w-0"
              onClick={() => router.push(user.role === "BEEKEEPER" ? "/dashboard/beekeeper" : "/dashboard")}
              title="Dashboard Home"
            >
              <h1 className="text-lg font-bold leading-tight">{t("app.name")}</h1>
              <p className="-mt-0.5 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--ink-mute)" }}>
                {user.role === "BEEKEEPER" ? t("dashboardTitle") : ROLE_NAMES[user.role]}
              </p>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="border-b p-4" style={{ borderColor: "var(--line)" }}>
          <Link
            href="/dashboard/profile"
            title={!sidebarOpen ? `Profile - ${user.name} (Alt + 0)` : undefined}
            className="-m-2 flex cursor-pointer items-center gap-3 rounded-xl border border-transparent p-2 transition-colors hover:border-[var(--line)] hover:bg-[var(--bg-muted)]"
          >
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center text-lg font-bold"
              style={{ background: "var(--ink)", color: "var(--paper)", borderRadius: "var(--radius-md)" }}
            >
              {user.name.charAt(0)}
            </div>
            {sidebarOpen && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{user.name}</p>
                {user.walletAddress ? (
                  <div
                    className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
                  >
                    <AppIcon name="check" size={12} ariaLabel="" /> On-Chain Linked
                  </div>
                ) : (
                  <div
                    className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ borderColor: "var(--line)", color: "var(--ink-mute)" }}
                  >
                    <AppIcon name="pending" size={12} ariaLabel="" /> No Wallet Linked
                  </div>
                )}
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const isActive = (navigatingTo ? navigatingTo === item.path : pathname === item.path);
            const label = item.labelKey ? t(item.labelKey) : item.label;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                title={!sidebarOpen ? label : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(item.path);
                }}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-100 ${
                  item.hideOnDesktop ? "md:hidden" : ""
                } ${
                  isActive ? "font-bold shadow-xs" : "font-medium hover:bg-amber-950/5"
                }`}
                style={
                  isActive
                    ? { background: "var(--bg-muted)", color: "var(--ink)" }
                    : { color: "var(--ink-soft)" }
                }
              >
                <Icon
                  size={19}
                  className={`shrink-0 transition-colors ${
                    isActive ? "text-amber-600" : "text-[var(--ink-mute)] group-hover:text-amber-600"
                  }`}
                  aria-hidden="true"
                />
                {sidebarOpen && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer controls */}
        <div className="border-t p-3" style={{ borderColor: "var(--line)" }}>
          {sidebarOpen ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="group flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 px-2 text-xs font-semibold whitespace-nowrap transition-all hover:bg-[var(--bg-muted)]"
                style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
                title={language === "hi" ? "साइडबार छुपाएं (Ctrl + \\)" : "Collapse Sidebar (Ctrl + \\)"}
              >
                <ChevronsLeft size={15} className="shrink-0 text-[var(--ink-mute)] group-hover:text-amber-600 transition-colors" />
                <span>{language === "hi" ? "छुपाएं" : "Collapse"}</span>
              </button>
              <Link
                href="/"
                className="group flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-all hover:bg-amber-50 hover:border-amber-300 text-[var(--ink-mute)] hover:text-amber-600"
                style={{ borderColor: "var(--line)" }}
                title={language === "hi" ? "मुख्य पृष्ठ (/)" : "Home (/)"}
                aria-label="Home"
              >
                <House size={16} className="transition-colors" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="group flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 px-2 text-xs font-semibold whitespace-nowrap transition-all hover:bg-rose-50 hover:border-rose-200"
                style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                title={t("logout")}
              >
                <LogOut size={15} className="shrink-0 text-[var(--ink-mute)] group-hover:text-rose-600 transition-colors" />
                <span>{t("logout")}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="group flex h-10 w-10 items-center justify-center rounded-xl border bg-white shadow-2xs hover:bg-[var(--bg-muted)] hover:border-amber-400 text-[var(--ink-soft)] hover:text-amber-700 transition-all cursor-pointer"
                style={{ borderColor: "var(--line)" }}
                title={language === "hi" ? "साइडबार खोलें (Ctrl + \\)" : "Expand Sidebar (Ctrl + \\)"}
              >
                <ChevronsRight size={18} className="shrink-0 text-[var(--ink-mute)] group-hover:text-amber-600 transition-colors" />
              </button>
              <Link
                href="/"
                className="group flex h-9 w-9 items-center justify-center rounded-xl border border-transparent hover:bg-amber-50 hover:border-amber-200 text-[var(--ink-mute)] hover:text-amber-600 transition-all cursor-pointer"
                title="Home"
              >
                <House size={16} className="shrink-0" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="group flex h-9 w-9 items-center justify-center rounded-xl border border-transparent hover:bg-rose-50 hover:border-rose-200 text-[var(--ink-mute)] hover:text-rose-600 transition-all cursor-pointer"
                title={t("logout")}
              >
                <LogOut size={16} className="shrink-0" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header
          className="sticky top-0 z-20 flex flex-col shrink-0 border-b bg-white/95 backdrop-blur-md shadow-xs"
          style={{ borderColor: "var(--line)" }}
        >
          {/* Slim route-transition progress bar */}
          {(isPending || navigatingTo) && (
            <div className="h-[2.5px] w-full bg-gray-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-300 animate-[navprogress_1.2s_ease-in-out_infinite] rounded-full" style={{ width: '40%' }} />
            </div>
          )}
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 transition-colors hover:bg-gray-100 md:hidden"
              style={{ color: "var(--ink-soft)" }}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <h1 className="text-sm sm:text-base font-bold text-gray-900 truncate">
              {user.role === "BEEKEEPER" ? t("dashboardTitle") : ROLE_NAMES[user.role]}
            </h1>

            {user.role === "BEEKEEPER" ? (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-200 bg-emerald-50/90 text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>KVIC Sonipat Node · Active</span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50/90 text-xs font-medium text-gray-700">
                <span className="text-gray-500">{t("iotActive")}:</span>
                {wallet.isConnected ? (
                  wallet.isCorrectNetwork ? (
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      Sepolia
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 font-semibold text-rose-600">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      Wrong Network
                    </span>
                  )
                ) : (
                  <span className="flex items-center gap-1.5 font-medium text-gray-500">
                    <span className="h-2 w-2 rounded-full bg-gray-400" />
                    Disconnected
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {isBeekeeper && <BeekeeperVoiceButton />}

            <button
              type="button"
              onClick={() => cycleLanguage()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs shrink-0"
              aria-label={t("language")}
            >
              <AppIcon name="language" size={15} ariaLabel="" />
              <span>{t("lang.toggle")}</span>
            </button>
            {wallet.isConnected ? (
              <div className="flex items-center gap-2 shrink-0">
                {!wallet.isCorrectNetwork && (
                  <button
                    onClick={wallet.switchNetwork}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors shadow-xs"
                  >
                    <AppIcon name="warn" size={14} ariaLabel="" /> Switch Network
                  </button>
                )}
                <div className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 text-xs font-mono font-semibold text-gray-800 shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>{wallet.shortAddress}</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                {wallet.error && (
                  <span
                    className="hidden sm:inline-block max-w-[140px] truncate rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700"
                    title={wallet.error}
                  >
                    {wallet.error}
                  </span>
                )}
                <button
                  onClick={() => {
                    if (!wallet.hasMetaMask) {
                      window.open("https://metamask.io/download/", "_blank");
                    } else {
                      wallet.connect();
                    }
                  }}
                  disabled={wallet.isConnecting}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 px-4 text-xs font-bold text-white shadow-sm hover:shadow-md active:scale-[0.98] transition-all disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer border border-amber-600/30"
                >
                  <AppIcon name="wallet" size={15} ariaLabel="" />
                  <span>{wallet.isConnecting ? "Connecting..." : "Connect Wallet"}</span>
                </button>
              </div>
            )}
          </div>
          </div>
        </header>

        {/* Page content */}
        <div className={`p-4 sm:p-6 lg:p-8 flex-1 ${isBeekeeper ? "pb-24 md:pb-12" : ""}`}>
          <div className="mx-auto max-w-6xl min-w-0">{children}</div>
        </div>
      </main>
    </div>

    {/* Full-Width Screen Bottom Footer */}
    <Footer isBeekeeper={isBeekeeper} />

      {/* Mobile Bottom Navigation Bar (Beekeeper quick-access on mobile) */}
      {isBeekeeper && (
        <nav
          className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-gray-200 bg-white/95 backdrop-blur-md px-2 md:hidden shadow-lg"
          aria-label={t("dashboardTitle")}
        >
          {BK_TABS.map((tab) => {
            const effectivePath = navigatingTo || pathname;
            const isActive = tab.path === "/dashboard/beekeeper" ? effectivePath === tab.path : effectivePath.startsWith(tab.path);
            return (
              <Link
                key={tab.path}
                href={tab.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(tab.path);
                }}
                className={`flex flex-col items-center justify-center gap-1 flex-1 py-1 text-[11px] font-medium transition-colors duration-100 ${isActive ? "text-gray-900 font-bold" : "text-gray-500 hover:text-gray-800"
                  }`}
              >
                <AppIcon name={tab.icon} size={20} ariaLabel="" />
                <span>{t(tab.key)}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
