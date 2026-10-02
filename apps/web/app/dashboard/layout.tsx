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
import { useEffect, useState } from "react";
import type { UserRole } from "@/lib/contracts";
import Link from "next/link";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import Footer from "@/components/Footer";
import BeekeeperVoiceButton from "@/components/ui/BeekeeperVoiceButton";
import WalletGuideModal from "@/components/wallet/WalletGuideModal";
import MetaMaskIcon from "@/components/icons/MetaMaskIcon";
import BeeBot from "@/components/beekeeper/beebot";
import BeeLoader from "@/components/ui/BeeLoader";
import {
  House,
  Hexagon,
  Droplets,
  Cpu,
  Brain,
  LayoutDashboard,
  MapPin,
  Users,
  Activity,
  Package,
  Boxes,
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
  ChevronsRight,
  LogOut,
  Menu,
  X,
  Heart,
  QrCode,
  AlertTriangle,
  FileCheck,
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
    { label: "Organizations", labelKey: "nav.organizations", path: "/dashboard/admin/organizations", icon: Building2 },
    { label: "Clusters", labelKey: "nav.clusters", path: "/dashboard/admin/clusters", icon: MapPin },
    { label: "All Batches", labelKey: "nav.allBatches", path: "/dashboard/admin/batches", icon: Package },
    { label: "IoT Monitoring", labelKey: "nav.iotMonitoring", path: "/dashboard/admin/iot-monitoring", icon: Cpu },
    { label: "Verifications", labelKey: "nav.verifications", path: "/dashboard/admin/verifications", icon: BadgeCheck },
    { label: "QR Analytics", labelKey: "nav.qrAnalytics", path: "/dashboard/admin/qr-analytics", icon: QrCode },
    { label: "Alerts & Fraud", labelKey: "nav.alerts", path: "/dashboard/admin/alerts", icon: AlertTriangle },
    { label: "Blockchain Audit", labelKey: "nav.blockchain", path: "/dashboard/admin/blockchain", icon: FileCheck },
  ],
  BEEKEEPER: [
    { label: "Home", labelKey: "nav.home", path: "/dashboard/beekeeper", icon: House },
    { label: "My Hives", labelKey: "nav.hives", path: "/dashboard/beekeeper/hives", icon: Hexagon },
    { label: "Harvest Honey", labelKey: "nav.harvest", path: "/dashboard/beekeeper/harvest", icon: Droplets },
    { label: "Harvested Batches", labelKey: "nav.batches", path: "/dashboard/beekeeper/batches", icon: Package },
    { label: "Sensor Data", labelKey: "nav.iot", path: "/dashboard/beekeeper/iot", icon: Cpu },
    { label: "AI Advisor", labelKey: "nav.ai", path: "/dashboard/beekeeper/ai", icon: Brain },
  ],
  PROCESSOR: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Raw Honey", labelKey: "nav.incomingRaw", path: "/dashboard/supply-chain/incoming", icon: Package },
    { label: "Processing Queue", labelKey: "nav.processingQueue", path: "/dashboard/supply-chain/processing", icon: Factory },
    { label: "Bottling Studio", labelKey: "nav.bottlingStudio", path: "/dashboard/supply-chain/processed", icon: CheckCircle2 },
    { label: "Packaged Inventory & Dispatch", labelKey: "nav.packagedInventory", path: "/dashboard/supply-chain/packaged", icon: Boxes },
  ],
  LAB: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Pending Tests", labelKey: "nav.pendingTests", path: "/dashboard/supply-chain/pending", icon: FlaskConical },
    { label: "Test Results", labelKey: "nav.testResults", path: "/dashboard/supply-chain/results", icon: FileText },
  ],
  DISTRIBUTOR: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Shipments", labelKey: "nav.incomingShipments", path: "/dashboard/supply-chain/incoming", icon: Package },
    { label: "Warehouse Stock", labelKey: "nav.warehouseStock", path: "/dashboard/supply-chain/warehouse", icon: Building2 },
    { label: "In Transit", labelKey: "nav.inTransit", path: "/dashboard/supply-chain/transit", icon: Truck },
    { label: "Dispatch History", labelKey: "nav.dispatchHistory", path: "/dashboard/supply-chain/dispatch", icon: Send },
  ],
  WHOLESALER: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Purchases", labelKey: "nav.purchases", path: "/dashboard/supply-chain/purchases", icon: ShoppingBasket },
    { label: "Warehouse Inventory", labelKey: "nav.warehouseInventory", path: "/dashboard/supply-chain/inventory", icon: Building2 },
    { label: "Retailer Transfers", labelKey: "nav.transfers", path: "/dashboard/supply-chain/transfers", icon: ArrowRightLeft },
  ],
  RETAILER: [
    { label: "Overview", labelKey: "nav.overview", path: "/dashboard/supply-chain", icon: LayoutDashboard },
    { label: "Incoming Shipments", labelKey: "nav.receivedShipments", path: "/dashboard/supply-chain/received", icon: Package },
    { label: "Store Inventory", labelKey: "nav.storeInventory", path: "/dashboard/supply-chain/inventory", icon: Store },
    { label: "Sold Products", labelKey: "nav.soldProducts", path: "/dashboard/supply-chain/sold", icon: CheckCircle2 },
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
  // Desktop sidebar: open/expanded by default on laptop
  const [desktopExpanded, setDesktopExpanded] = useState(true);
  // Mobile drawer: collapsed/hidden by default on mobile
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setMobileOpen(false);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isExpanded = isMobile ? mobileOpen : desktopExpanded;

  // Clear optimistic nav state once pathname matches
  useEffect(() => {
    if (navigatingTo && pathname === navigatingTo) {
      setNavigatingTo(null);
    }
  }, [pathname, navigatingTo]);

  // Fallback timer to reset navigatingTo in case navigation is aborted
  useEffect(() => {
    if (!navigatingTo) return;
    const t = setTimeout(() => setNavigatingTo(null), 3000);
    return () => clearTimeout(t);
  }, [navigatingTo]);

  const isBeekeeper = user?.role === "BEEKEEPER";
  const isBeekeeperView = isBeekeeper || pathname.startsWith("/dashboard/beekeeper");

  // In production, prefetch dashboard routes into browser cache. In dev mode, skip mass-prefetch to prevent dev-server bottleneck.
  useEffect(() => {
    if (!user || process.env.NODE_ENV === "development") return;
    const items = NAV_ITEMS[user.role as UserRole] || [];
    // Small delay so initial page render isn't contested
    const timeout = setTimeout(() => {
      items.forEach((item) => {
        try {
          router.prefetch(item.path);
        } catch (e) { }
      });
      try {
        router.prefetch("/dashboard/profile");
      } catch (e) { }
      if (isBeekeeper && typeof window !== "undefined" && window.innerWidth < 768) {
        BK_TABS.forEach((tab) => {
          try {
            router.prefetch(tab.path);
          } catch (e) { }
        });
      }
    }, 150);
    return () => clearTimeout(timeout);
  }, [user, isBeekeeper, router]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  // Removed silent auto-linking useEffect so wallet connection is purely manual and non-intrusive.

  // Keyboard shortcuts
  useEffect(() => {
    if (!user) return;
    const items = (NAV_ITEMS[user.role as UserRole] || []).filter(
      (item) => !item.hideOnDesktop
    );
    if (items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && !e.altKey && !e.getModifierState?.("AltGraph") && e.key === "\\") {
        e.preventDefault();
        if (typeof window !== "undefined" && window.innerWidth < 768) {
          setMobileOpen((prev) => !prev);
        } else {
          setDesktopExpanded((prev) => !prev);
        }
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

  /* ── Loading: Pure Animated Bee Loader ── */
  if (isLoading || !user) {
    return <BeeLoader message="Loading Dashboard..." />;
  }


  /* ═══════════ Desktop roles: sidebar (until Phase 3) ═══════════ */
  // Profile settings belongs beside the user identity, not in the primary
  // operational navigation. This keeps the task-oriented sidebar focused.
  const navItems = (NAV_ITEMS[user.role] || []).filter((item) => item.path !== "/dashboard/profile");

  return (
    <div className="min-h-screen w-full flex flex-col bg-[var(--page)] print:bg-white print:min-h-0 print:block">
      {/* Workspace Row: Sidebar + Main Content */}
      <div className="flex flex-1 w-full min-w-0 print:block">
        {/* Sidebar Overlay (Mobile) */}
        {mobileOpen && (
          <div className="fixed inset-0 z-30 bg-black/25 backdrop-blur-xs md:hidden no-print print:hidden" onClick={() => setMobileOpen(false)} />
        )}

        {/* Sidebar */}
        <aside
          className={`${mobileOpen ? "translate-x-0" : "-translate-x-full"
            } md:translate-x-0 ${desktopExpanded ? "md:w-64" : "md:w-[72px]"
            } w-64 sidebar no-print print:hidden fixed inset-y-0 left-0 z-40 md:sticky md:top-0 md:h-screen md:self-start flex min-w-0 shrink-0 flex-col transition-[transform,width] duration-300`}
        >
          {/* Logo & Sidebar Toggle Header */}
          <div
            className="group flex items-center gap-3 border-b p-4 transition-colors hover:bg-amber-500/5 select-none"
            style={{ borderColor: "var(--line)", cursor: "pointer" }}
            onClick={() => {
              if (isMobile) {
                setMobileOpen(false);
              } else {
                setDesktopExpanded((prev) => !prev);
              }
            }}
            title={
              isExpanded
                ? language === "hi"
                  ? "साइडबार छुपाएं (Ctrl + \\)"
                  : "Collapse Sidebar (Ctrl + \\)"
                : language === "hi"
                  ? "साइडबार खोलें (Ctrl + \\)"
                  : "Expand Sidebar (Ctrl + \\)"
            }
          >
            {/* Logo / 3-Bar Toggle Icon */}
            <div
              className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm border border-amber-500/30 bg-amber-500/10 group-hover:border-amber-500 group-hover:bg-amber-100/90 transition-all duration-200"
              style={{ cursor: "pointer" }}
            >
              {/* Normal State: Favicon Logo */}
              <div className="relative h-full w-full flex items-center justify-center transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 pointer-events-none select-none">
                <Image
                  src="/favicon.png"
                  alt="HoneyChain Logo"
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                  priority
                />
              </div>

              {/* Hover State: 3-Bar Toggle Icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 pointer-events-none text-[#6c3e1e]">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2.5" y="4" width="15" height="2.5" rx="1.25" fill="currentColor" />
                  <rect x="2.5" y="8.75" width="15" height="2.5" rx="1.25" fill="currentColor" />
                  <rect x="2.5" y="13.5" width="15" height="2.5" rx="1.25" fill="currentColor" />
                </svg>
              </div>
            </div>

            {isExpanded && (
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-bold leading-tight text-[var(--ink)]">{t("app.name")}</h1>
                <p className="-mt-0.5 text-[10px] font-semibold uppercase tracking-widest" style={{ color: "var(--ink-mute)" }}>
                  {user.role === "BEEKEEPER" ? t("dashboardTitle") : ROLE_NAMES[user.role]}
                </p>
              </div>
            )}
          </div>

          {/* User Badge & Quick Settings */}
          <div className="border-b p-3" style={{ borderColor: "var(--line)" }}>
            <Link
              href="/dashboard/profile"
              prefetch={true}
              onClick={() => {
                if (pathname !== "/dashboard/profile") {
                  setNavigatingTo("/dashboard/profile");
                }
                if (isMobile) {
                  setMobileOpen(false);
                }
              }}
              title={
                isExpanded
                  ? language === "hi"
                    ? "सेटिंग्स व प्रोफ़ाइल (Alt + 0)"
                    : "Settings & Profile (Alt + 0)"
                  : `${user.name} - ${language === "hi" ? "सेटिंग्स व प्रोफ़ाइल (Alt + 0)" : "Settings & Profile (Alt + 0)"}`
              }
              className={`group flex items-center gap-2.5 rounded-xl p-1.5 transition-all duration-200 cursor-pointer ${isExpanded ? "w-full hover:bg-[var(--bg-muted)]" : "justify-center w-full hover:bg-[var(--bg-muted)]"
                } ${(navigatingTo ? navigatingTo === "/dashboard/profile" : pathname === "/dashboard/profile")
                  ? "bg-amber-100/80 border border-amber-300/80 shadow-2xs"
                  : ""
                }`}
            >
              {/* Avatar / Settings Morph Container */}
              <div
                className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden text-sm font-bold shadow-2xs transition-all duration-200 group-hover:scale-105 group-hover:shadow-md group-hover:ring-2 group-hover:ring-amber-500/50"
                style={{
                  background: "var(--ink)",
                  color: "var(--paper)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                {/* Normal State: User Initial */}
                <span className="relative flex items-center justify-center transition-all duration-200 group-hover:opacity-0 group-hover:scale-75 select-none">
                  {user.name.charAt(0).toUpperCase()}
                </span>

                {/* Hover State: Settings Icon */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 text-amber-400">
                  <Settings size={18} className="transition-transform duration-300 group-hover:rotate-90" />
                </div>
              </div>

              {isExpanded && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="truncate text-xs font-bold text-[var(--ink)] leading-tight group-hover:text-amber-900 transition-colors">
                      {user.name}
                    </p>
                    <span className="opacity-0 group-hover:opacity-100 text-[10px] text-amber-700 font-semibold transition-opacity duration-200 shrink-0">
                      {language === "hi" ? "सेटिंग्स" : "Settings"}
                    </span>
                  </div>
                  {wallet.isConnected && user.walletAddress && wallet.address?.toLowerCase() === user.walletAddress.toLowerCase() ? (
                    <div
                      className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-700 bg-emerald-50 border-emerald-200"
                    >
                      <AppIcon name="check" size={11} ariaLabel="" /> On-Chain Linked
                    </div>
                  ) : wallet.isConnected && !user.walletAddress ? (
                    <div
                      className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-700 bg-amber-50 border-amber-200"
                    >
                      <AppIcon name="pending" size={11} ariaLabel="" /> Connected (Unbound)
                    </div>
                  ) : wallet.isConnected && user.walletAddress && wallet.address?.toLowerCase() !== user.walletAddress.toLowerCase() ? (
                    <div
                      className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold text-rose-700 bg-rose-50 border-rose-200"
                    >
                      <AppIcon name="warn" size={11} ariaLabel="" /> Wallet Mismatch
                    </div>
                  ) : !wallet.isConnected && user.walletAddress ? (
                    <div
                      className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold text-stone-600 bg-stone-100 border-stone-200"
                    >
                      <AppIcon name="wallet" size={11} ariaLabel="" /> Bound (Disconnected)
                    </div>
                  ) : (
                    <div
                      className="mt-1 flex w-fit items-center gap-1 rounded border px-1.5 py-0.5 text-[9.5px] font-semibold text-stone-400 bg-stone-50 border-stone-200"
                    >
                      <AppIcon name="pending" size={11} ariaLabel="" /> No Wallet Linked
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
                  prefetch={true}
                  onMouseEnter={() => {
                    try { router.prefetch(item.path); } catch (e) { }
                  }}
                  onTouchStart={() => {
                    try { router.prefetch(item.path); } catch (e) { }
                  }}
                  onClick={() => {
                    if (item.path !== pathname) {
                      setNavigatingTo(item.path);
                    }
                    if (isMobile) {
                      setMobileOpen(false);
                    }
                  }}
                  title={!isExpanded ? label : undefined}
                  className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-100 ${item.hideOnDesktop ? "md:hidden" : ""
                    } ${isActive ? "font-bold shadow-xs" : "font-medium hover:bg-amber-950/5"
                    }`}
                  style={
                    isActive
                      ? { background: "var(--bg-muted)", color: "var(--ink)" }
                      : { color: "var(--ink-soft)" }
                  }
                >
                  <Icon
                    size={19}
                    className={`shrink-0 transition-colors ${isActive ? "text-amber-600" : "text-[var(--ink-mute)] group-hover:text-amber-600"
                      }`}
                    aria-hidden="true"
                  />
                  {isExpanded && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </nav>

          {/* Footer controls */}
          <div className="border-t p-3" style={{ borderColor: "var(--line)" }}>
            {isExpanded ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  className="group flex flex-1 items-center justify-center gap-2 rounded-xl border py-2 px-2.5 text-xs font-semibold whitespace-nowrap transition-all hover:bg-amber-50 hover:border-amber-300 hover:text-amber-900"
                  style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
                  title={language === "hi" ? "मुख्य पृष्ठ (/)" : "Home (/)"}
                >
                  <House size={15} className="shrink-0 text-[var(--ink-mute)] group-hover:text-amber-600 transition-colors" />
                  <span>{language === "hi" ? "होम" : "Home"}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="group flex flex-1 items-center justify-center gap-2 rounded-xl border py-2 px-2.5 text-xs font-semibold whitespace-nowrap transition-all hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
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
                  onClick={() => setDesktopExpanded(true)}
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
        <main className="flex min-w-0 w-full flex-1 flex-col bg-honey-pattern overflow-x-hidden print:bg-white print:block print:w-full print:m-0 print:p-0">
          {/* Top bar */}
          <header
            className="sticky top-0 z-20 flex flex-col shrink-0 border-b bg-white/95 backdrop-blur-md shadow-xs no-print print:hidden w-full min-w-0"
            style={{ borderColor: "var(--line)" }}
          >
            {/* Slim route-transition progress bar */}
            {navigatingTo && (
              <div className="h-[2.5px] w-full bg-gray-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-300 animate-[navprogress_1.2s_ease-in-out_infinite] rounded-full" style={{ width: '40%' }} />
              </div>
            )}
            <div className="flex h-14 sm:h-16 items-center justify-between gap-1 sm:gap-4 px-2 sm:px-6 lg:px-8 w-full min-w-0">
              <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-gray-100 md:hidden shrink-0 cursor-pointer text-[var(--ink-soft)]"
                  aria-label="Toggle sidebar"
                >
                  {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                {user.role != "BEEKEEPER" && (
                  <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-gray-50/90 text-xs font-medium text-gray-700">
                    <span className="text-gray-500">{t("wallet.network")}:</span>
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

              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {isBeekeeper && <BeekeeperVoiceButton />}

                <button
                  type="button"
                  onClick={() => cycleLanguage()}
                  className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-gray-200 bg-white px-1.5 sm:px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs shrink-0 cursor-pointer"
                  aria-label={t("language")}
                >
                  <AppIcon name="language" size={13} ariaLabel="" />
                  <span className="text-[10px] sm:text-[12px] font-bold">{t("lang.toggle")}</span>
                </button>
                {/* ── Web3 Wallet Action in Top Bar (Strictly Account-Bound Context) ── */}
                {!user?.walletAddress ? (
                  // Case 1: Account has NO wallet bound yet
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <Link
                      href="/dashboard/profile#bind-wallet"
                      onClick={(e) => {
                        if (pathname === "/dashboard/profile") {
                          e.preventDefault();
                          const el = document.getElementById("bind-wallet");
                          if (el) {
                            el.scrollIntoView({ behavior: "smooth", block: "center" });
                            el.classList.add("ring-3", "ring-amber-500", "ring-offset-2");
                            setTimeout(() => el.classList.remove("ring-3", "ring-amber-500", "ring-offset-2"), 2500);
                          }
                        }
                      }}
                      className={`inline-flex h-8 sm:h-9 items-center justify-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-3 text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${wallet.isConnected
                          ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                          : "bg-amber-500 hover:bg-amber-600 text-white border-amber-600/30 shadow-xs"
                        }`}
                      title={
                        wallet.isConnected
                          ? `MetaMask is active (${wallet.shortAddress}), but not bound to your HoneyChain account. Click to bind.`
                          : "No wallet bound to your account. Click to setup and link MetaMask."
                      }
                    >
                      <MetaMaskIcon size={14} className="shrink-0" />
                      <span className="text-[10px] sm:text-[12px]">
                        {wallet.isConnected ? (
                          <>
                            <span className="sm:hidden">{language === "hi" ? "लिंक करें" : "Bind"}</span>
                            <span className="hidden sm:inline">
                              {language === "hi" ? `अनबाउन्ड: ${wallet.shortAddress} (लिंक करें)` : `Unbound: ${wallet.shortAddress} (Bind)`}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="sm:hidden">{language === "hi" ? "वॉलेट जोड़ें" : "Bind"}</span>
                            <span className="hidden sm:inline">{language === "hi" ? "वॉलेट लिंक करें" : "Bind Wallet"}</span>
                          </>
                        )}
                      </span>
                    </Link>
                  </div>
                ) : !wallet.isConnected ? (
                  // Case 2: Account has bound wallet, but MetaMask is disconnected
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!wallet.hasMetaMask || wallet.isConnecting) {
                          wallet.openModal();
                          return;
                        }
                        try {
                          await wallet.connect();
                        } catch (err) {
                          console.error("Wallet connect error:", err);
                        }
                      }}
                      className={`inline-flex h-8 sm:h-9 items-center justify-center gap-1 sm:gap-2 rounded-lg px-2 sm:px-3 text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${wallet.isConnecting
                          ? "bg-amber-100 border-amber-300 text-amber-900 hover:bg-amber-200 active:scale-[0.98] shadow-xs"
                          : "bg-stone-800 hover:bg-stone-900 text-white shadow-xs hover:shadow-sm active:scale-[0.98] border-stone-950"
                        }`}
                      title={`Connect bound wallet (${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)})`}
                    >
                      {wallet.isConnecting ? (
                        <>
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-600" />
                          </span>
                          <span className="text-[10px] sm:text-xs">{t("wallet.connecting")}</span>
                        </>
                      ) : (
                        <>
                          <MetaMaskIcon size={15} className="shrink-0 drop-shadow-xs" />
                          <span className="text-[10px] sm:text-[12px] font-bold">
                            <span className="sm:hidden">{language === "hi" ? "कनेक्ट" : "Connect"}</span>
                            <span className="hidden sm:inline">
                              {language === "hi"
                                ? `कनेक्ट (${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)})`
                                : `Connect (${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)})`}
                            </span>
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                ) : wallet.address?.toLowerCase() === user.walletAddress.toLowerCase() ? (
                  // Case 3: Connected & Bound Matching Wallet
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={wallet.openModal}
                      className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-1.5 sm:px-2.5 text-xs font-mono font-semibold text-emerald-900 shadow-xs transition-colors cursor-pointer max-w-[110px] min-[360px]:max-w-[140px] sm:max-w-none shrink-0"
                      title={wallet.isCorrectNetwork ? "Verified On-Chain Wallet (Active & Linked)" : "Connected Wallet (Click to manage or switch network)"}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${wallet.isCorrectNetwork ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                      <MetaMaskIcon size={14} className="shrink-0" />
                      <span className="truncate text-[10px] sm:text-xs">{wallet.shortAddress}</span>
                    </button>
                  </div>
                ) : (
                  // Case 4: Connected, but Mismatched with bound wallet
                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={wallet.openModal}
                      className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 px-1.5 sm:px-3 text-xs font-semibold text-rose-800 shadow-xs transition-colors cursor-pointer max-w-[110px] min-[360px]:max-w-[140px] sm:max-w-none shrink-0"
                      title={`Active wallet (${wallet.shortAddress}) does not match bound wallet (${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)})`}
                    >
                      <AppIcon name="warn" size={13} ariaLabel="" />
                      <span className="truncate text-[10px] sm:text-xs">
                        <span className="sm:hidden">{language === "hi" ? "बेमेल" : "Mismatch"}</span>
                        <span className="hidden sm:inline">
                          {language === "hi" ? `वॉलेट बेमेल (${wallet.shortAddress})` : `Mismatch (${wallet.shortAddress})`}
                        </span>
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page content */}
          <div className={`p-3 sm:p-6 lg:p-8 flex-1 w-full max-w-full min-w-0 box-border print:p-0 print:m-0 print:block ${isBeekeeper ? "pb-24 md:pb-12 print:pb-0" : ""}`}>
            <div className="mx-auto w-full max-w-6xl min-w-0 print:max-w-none print:w-full print:p-0">{children}</div>
          </div>
        </main>
      </div>

      {/* Full-Width Screen Bottom Footer */}
      <div className="no-print print:hidden">
        <Footer isBeekeeper={isBeekeeper} />
      </div>

      {/* Web3 Wallet Assistant & Guidance Modal */}
      <div className="no-print print:hidden">
        <WalletGuideModal />
      </div>

      {/* Bee Bot Floating AI Assistant across all Beekeeper pages */}
      {isBeekeeperView && (
        <div className="no-print print:hidden">
          <BeeBot />
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Beekeeper quick-access on mobile) */}
      {isBeekeeper && (
        <nav
          id="app-mobile-nav"
          className="fixed bottom-0 inset-x-0 z-30 flex h-16 items-center justify-around border-t border-gray-200 bg-white/95 backdrop-blur-md px-2 md:hidden shadow-lg no-print print:hidden"
          aria-label={t("dashboardTitle")}
        >
          {BK_TABS.map((tab) => {
            const effectivePath = navigatingTo || pathname;
            const isActive = tab.path === "/dashboard/beekeeper" ? effectivePath === tab.path : effectivePath.startsWith(tab.path);
            return (
              <Link
                key={tab.path}
                href={tab.path}
                prefetch={true}
                onMouseEnter={() => {
                  try { router.prefetch(tab.path); } catch (e) { }
                }}
                onTouchStart={() => {
                  try { router.prefetch(tab.path); } catch (e) { }
                }}
                onClick={() => {
                  if (tab.path !== pathname) {
                    setNavigatingTo(tab.path);
                  }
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
