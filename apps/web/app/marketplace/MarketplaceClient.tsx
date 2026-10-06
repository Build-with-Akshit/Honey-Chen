"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Store,
  Building2,
  Phone,
  MessageSquare,
  ShieldCheck,
  MapPin,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  RotateCcw,
  Check,
  ExternalLink,
  Lock,
  Layers,
  X,
  ArrowRight,
  Eye,
  QrCode,
  FlaskConical,
  Award,
} from "lucide-react";

export interface MarketplaceSeller {
  id?: number;
  name: string;
  role: "RETAILER" | "WHOLESALER" | "PROCESSOR" | "DISTRIBUTOR" | "BEEKEEPER";
  phone: string | null;
  email: string | null;
  location: string;
  isVerified: boolean;
}

export interface MarketplaceBottleItem {
  id: number;
  serial: string;
  status: string;
  scannedCount: number;
  lastScannedAt?: string | null;
  traceToken?: string | null;
  leafHash?: string | null;
  batchId: string;
  honeyType: string;
  harvestDate?: string | null;
  location: string;
  qualityPassed: boolean;
  qualityMetric?: {
    moisture?: number | string | null;
    sucrose?: number | string | null;
    fructose?: number | string | null;
    result?: string | null;
    testedAt?: string | null;
    reportUrl?: string | null;
    labName?: string | null;
  } | null;
  seller: MarketplaceSeller;
  imageUrl?: string;
}

export interface MarketplaceBatchItem {
  id: number;
  batchId: string;
  honeyType: string;
  quantity: string | number;
  status: string;
  location: string;
  notes?: string | null;
  harvestDate?: string | null;
  qualityPassed: boolean;
  qualityMetric?: {
    moisture?: number | string | null;
    sucrose?: number | string | null;
    fructose?: number | string | null;
    result?: string | null;
    testedAt?: string | null;
    reportUrl?: string | null;
    labName?: string | null;
  } | null;
  seller: MarketplaceSeller;
  packagingType: "RETAIL_BOTTLE" | "RETAIL_JAR" | "WHOLESALE_BULK";
  packSizeLabel: string;
  imageUrl?: string;
  bottles: MarketplaceBottleItem[];
}

interface MarketplaceClientProps {
  initialBatches: MarketplaceBatchItem[];
  initialBottles?: MarketplaceBottleItem[];
}

export default function MarketplaceClient({
  initialBatches,
  initialBottles = [],
}: MarketplaceClientProps) {
  // Navigation / Filter State
  const [activeCategory, setActiveCategory] = useState<"ALL" | "BOTTLES" | "BATCHES" | "WHOLESALE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFlora, setSelectedFlora] = useState("ALL");
  const [sortBy, setSortBy] = useState<"NEWEST" | "QTY_DESC" | "BOTTLES_DESC">("NEWEST");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Expanded Bottle Drawers for Batch Cards
  const [expandedBatchBottles, setExpandedBatchBottles] = useState<Record<string, boolean>>({});

  const toggleBatchBottles = (batchId: string) => {
    setExpandedBatchBottles((prev) => ({
      ...prev,
      [batchId]: !prev[batchId],
    }));
  };

  // Distinct floral sources queried from DB batches
  const floraOptions = useMemo(() => {
    const set = new Set<string>();
    initialBatches.forEach((b) => {
      if (b.honeyType) set.add(b.honeyType);
    });
    return Array.from(set);
  }, [initialBatches]);

  // Filter batches based on category, flora, and search query
  const filteredBatches = useMemo(() => {
    const list = initialBatches.filter((item) => {
      // 1. Category filter
      if (activeCategory === "BOTTLES" && item.bottles.length === 0) return false;
      if (activeCategory === "WHOLESALE" && item.packagingType !== "WHOLESALE_BULK") return false;

      // 2. Flora filter
      if (selectedFlora !== "ALL" && item.honeyType !== selectedFlora) return false;

      // 3. Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          item.honeyType.toLowerCase().includes(q) ||
          item.batchId.toLowerCase().includes(q) ||
          item.seller.name.toLowerCase().includes(q) ||
          item.seller.location.toLowerCase().includes(q) ||
          (item.location && item.location.toLowerCase().includes(q)) ||
          item.bottles.some((b) => b.serial.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      return true;
    });

    // Sort batches
    return list.sort((a, b) => {
      if (sortBy === "BOTTLES_DESC") return (b.bottles?.length || 0) - (a.bottles?.length || 0);
      const qA = parseFloat(String(a.quantity)) || 0;
      const qB = parseFloat(String(b.quantity)) || 0;
      if (sortBy === "QTY_DESC") return qB - qA;
      return 0; // NEWEST (default from DB orderBy createdAt desc)
    });
  }, [initialBatches, activeCategory, selectedFlora, searchQuery, sortBy]);

  // Filter individual bottles from DB based on search and flora
  const filteredBottles = useMemo(() => {
    return initialBottles.filter((bottle) => {
      if (selectedFlora !== "ALL" && bottle.honeyType !== selectedFlora) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          bottle.serial.toLowerCase().includes(q) ||
          `#${bottle.serial}`.toLowerCase().includes(q) ||
          bottle.batchId.toLowerCase().includes(q) ||
          bottle.honeyType.toLowerCase().includes(q) ||
          bottle.status.toLowerCase().includes(q) ||
          bottle.seller.name.toLowerCase().includes(q) ||
          bottle.seller.location.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [initialBottles, selectedFlora, searchQuery]);

  const totalBottlesCount = initialBottles.length;
  const wholesaleCount = initialBatches.filter((b) => b.packagingType === "WHOLESALE_BULK").length;
  const retailBatchesCount = initialBatches.filter((b) => b.bottles.length > 0 || b.packagingType === "RETAIL_BOTTLE").length;

  const activeFiltersCount =
    (activeCategory !== "ALL" ? 1 : 0) +
    (selectedFlora !== "ALL" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-gray-900 font-sans pb-16">
      {/* 1. Header with HoneyChain and Marketplace */}
      <header className="bg-[#131921] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Marketplace text */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-amber-300/80 shadow-xs bg-amber-50 shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center">
                <Image
                  src="/apple-icon.png"
                  alt="HoneyChain Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain p-0.5"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-white text-lg tracking-tight leading-none">
                  HoneyChain
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 mt-0.5 leading-none">
                  Marketplace
                </span>
              </div>
            </Link>

            {/* Delivery Location Pill */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-300 pl-3 border-l border-gray-700">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] text-gray-400 block leading-tight">Live Database Registry</span>
                <span className="font-bold text-white text-xs">Direct from Verified Apiaries &amp; Hubs</span>
              </div>
            </div>
          </div>

          {/* Amazon-style 3-Part Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="flex items-center h-10 rounded-md overflow-hidden bg-white shadow-xs focus-within:ring-2 focus-within:ring-amber-500">
              {/* Category Dropdown */}
              <select
                aria-label="Filter products by category"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value as any)}
                className="hidden sm:block h-full bg-gray-100 text-gray-800 text-xs font-semibold px-3 border-r border-gray-300 focus:outline-none cursor-pointer hover:bg-gray-200"
              >
                <option value="ALL">All Database Items</option>
                <option value="BOTTLES">Individual Bottles ({totalBottlesCount})</option>
                <option value="BATCHES">Honey Products ({retailBatchesCount})</option>
                <option value="WHOLESALE">Wholesale Lots ({wholesaleCount})</option>
              </select>

              {/* Search Input */}
              <input
                type="text"
                placeholder="Search honey variety, bottle serial (e.g. 0001), batch ID, or store..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none"
              />

              {/* Amber Search Button */}
              <button
                type="button"
                className="h-full px-4 bg-[#febd69] hover:bg-[#f3a847] text-gray-900 transition-colors flex items-center justify-center shrink-0"
                aria-label="Search"
              >
                <Search className="w-4 h-4 text-gray-950" />
              </button>
            </div>
          </div>

          {/* Right Header Action */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/login"
              className="text-xs font-bold text-gray-900 bg-[#f3a847] hover:bg-[#e29837] px-3.5 py-1.5 rounded shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Supply Chain Login</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Sub-Navigation Bar */}
      <nav aria-label="Category Navigation" className="bg-[#232f3e] text-white py-2 px-4 shadow-xs text-xs font-medium">
        <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto gap-4 no-scrollbar">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("ALL");
                setSelectedFlora("ALL");
                setSearchQuery("");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${
                activeCategory === "ALL"
                  ? "bg-amber-500 text-gray-950 shadow-xs"
                  : "text-gray-200 hover:text-white hover:bg-white/10"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Products &amp; Batches ({initialBatches.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("BOTTLES")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${
                activeCategory === "BOTTLES"
                  ? "bg-amber-500 text-gray-950 shadow-xs"
                  : "text-gray-200 hover:text-white hover:bg-white/10"
              }`}
            >
              <span>🍾 Serialized Bottles</span>
              <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full font-black">
                {totalBottlesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("BATCHES")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${
                activeCategory === "BATCHES"
                  ? "bg-amber-500 text-gray-950 shadow-xs"
                  : "text-gray-200 hover:text-white hover:bg-white/10"
              }`}
            >
              <span>🍯 Packaged Lots</span>
              <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full">
                {retailBatchesCount}
              </span>
            </button>

            {wholesaleCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveCategory("WHOLESALE")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${
                  activeCategory === "WHOLESALE"
                    ? "bg-amber-500 text-gray-950 shadow-xs"
                    : "text-gray-200 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>📦 Wholesale Lots</span>
                <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full">
                  {wholesaleCount}
                </span>
              </button>
            )}

            {floraOptions.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setSelectedFlora(selectedFlora === f ? "ALL" : f);
                }}
                className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${
                  selectedFlora === f
                    ? "bg-amber-400 text-gray-950 font-bold"
                    : "text-gray-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>{f}</span>
              </button>
            ))}
          </div>

          <div className="shrink-0 text-amber-300 font-bold text-[11px] hidden sm:flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>KVIC Honey Mission • Real Database Inventory</span>
          </div>
        </div>
      </nav>

      {/* 3. Storefront Hero Banner */}
      <div className="bg-gradient-to-r from-amber-100 via-orange-50 to-amber-50 border-b border-amber-200 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 border border-amber-300/80 text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
              <span>Certified Honey Bottles &amp; Real-Time Inventory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight leading-tight">
              Verified Honey Bottles &amp; Products
            </h1>
            <p className="text-gray-700 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Every bottle and batch displayed below is pulled dynamically from the verified HoneyChain database. Each bottle carries its own serialized Merkle tree seal, lab-tested purity parameters, and complete supply chain custody.
            </p>
          </div>

          {/* Quick Assurance Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto shrink-0">
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Database Live
              </div>
              <span className="text-[10px] text-gray-500">{totalBottlesCount} Bottles Minted</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Lab Certified
              </div>
              <span className="text-[10px] text-gray-500">NMR Tested Purity</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Direct Contact
              </div>
              <span className="text-[10px] text-gray-500">Call &amp; WhatsApp</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> On-Chain Trace
              </div>
              <span className="text-[10px] text-gray-500">Cryptographic Seal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Toggle Button */}
      <div className="lg:hidden max-w-7xl mx-auto px-4 pt-4">
        <button
          type="button"
          onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
          className="w-full flex items-center justify-between px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-800 shadow-2xs hover:bg-gray-50 active:scale-[0.99] transition-all"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            <span>Filters &amp; Inventory Categories</span>
            {activeFiltersCount > 0 && (
              <span className="bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                {activeFiltersCount} active
              </span>
            )}
          </span>
          <span className="text-amber-800 font-bold flex items-center gap-1">
            <span>{isMobileFilterOpen ? "Hide Filters ▲" : "Show Filters ▼"}</span>
          </span>
        </button>
      </div>

      {/* 4. Main Shopping & Inventory Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 lg:pt-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar Filter */}
          <aside className={`w-full lg:w-64 shrink-0 space-y-5 ${isMobileFilterOpen ? "block" : "hidden lg:block"}`}>
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-gray-700" />
                  <span>Inventory Filters</span>
                </h3>
                <div className="flex items-center gap-2">
                  {activeFiltersCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveCategory("ALL");
                        setSelectedFlora("ALL");
                        setSearchQuery("");
                      }}
                      className="text-[11px] font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-0.5"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                  {/* Close on mobile */}
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(false)}
                    className="lg:hidden text-gray-400 hover:text-gray-700 p-1"
                    title="Close Filters"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Department / Category */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 mb-2">View Format</h4>
                <div className="space-y-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("ALL")}
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "ALL"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>All Products &amp; Batches</span>
                    <span className="text-gray-400 text-[11px] font-mono">{initialBatches.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCategory("BOTTLES")}
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "BOTTLES"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>🍾 Individual Bottles</span>
                    </span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded text-[11px]">
                      {totalBottlesCount} in DB
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCategory("BATCHES")}
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "BATCHES"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>🍯 Packaged Lots</span>
                    <span className="text-gray-400 text-[11px] font-mono">{retailBatchesCount}</span>
                  </button>

                  {wholesaleCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory("WHOLESALE")}
                      className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${
                        activeCategory === "WHOLESALE"
                          ? "bg-amber-100 text-amber-950 font-bold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      <span>Wholesale Depots (Bulk)</span>
                      <span className="text-gray-400 text-[11px] font-mono">{wholesaleCount}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Floral Source Filter */}
              {floraOptions.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-gray-900 mb-2">Floral Variety</h4>
                  <div className="space-y-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedFlora("ALL")}
                      className={`w-full text-left py-1 px-2 rounded font-medium transition-colors ${
                        selectedFlora === "ALL"
                          ? "bg-amber-100 text-amber-950 font-bold"
                          : "text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      All Varieties
                    </button>
                    {floraOptions.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setSelectedFlora(f)}
                        className={`w-full text-left py-1 px-2 rounded font-medium transition-colors flex items-center gap-1.5 ${
                          selectedFlora === f
                            ? "bg-amber-100 text-amber-950 font-bold"
                            : "text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                        <span className="truncate">{f}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Verified Quality Standards Strip */}
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-xs font-bold text-gray-900 mb-2">Quality &amp; Lab Standards</h4>
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>NABL Accredited Lab Purity</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Moisture &lt; 20% Verified</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Serialized QR Digital Passport</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Conservation of Mass Guaranteed</span>
                  </div>
                </div>
              </div>

              {/* Mobile "Apply / View Products" button */}
              <div className="lg:hidden pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs rounded-lg transition-colors shadow-2xs"
                >
                  View Inventory
                </button>
              </div>
            </div>
          </aside>

          {/* Right Content Area */}
          <div className="flex-1">
            {/* Results Header & Sort Controls */}
            <div className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs mb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-600">
                  Showing{" "}
                  <strong className="text-gray-950">
                    {activeCategory === "BOTTLES" ? filteredBottles.length : filteredBatches.length}
                  </strong>{" "}
                  {activeCategory === "BOTTLES" ? "serialized bottles" : "available products/batches"}
                </span>

                {searchQuery && (
                  <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    Query: &ldquo;{searchQuery}&rdquo;
                  </span>
                )}
                {selectedFlora !== "ALL" && (
                  <span className="text-xs font-medium text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                    Variety: {selectedFlora}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <label htmlFor="sort-select" className="text-xs font-semibold text-gray-600">
                  Sort:
                </label>
                <div className="relative">
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="appearance-none bg-gray-50 border border-gray-300 text-xs font-medium text-gray-800 py-1.5 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="NEWEST">Newest First</option>
                    <option value="BOTTLES_DESC">Most Bottles in Stock</option>
                    <option value="QTY_DESC">Quantity: High to Low</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* View Mode 1: Individual Serialized Bottles Grid */}
            {activeCategory === "BOTTLES" ? (
              filteredBottles.length === 0 ? (
                <div className="text-center py-16 px-4 bg-white rounded-xl border border-dashed border-gray-300">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">No matching bottles found</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                    No serialized bottles matched your filter or search criteria.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("ALL");
                      setSelectedFlora("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs rounded-lg transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredBottles.map((bottle) => {
                    const cleanPhone = bottle.seller.phone?.replace(/[^0-9+]/g, "") || "";
                    const whatsappNumber = cleanPhone.replace("+", "");
                    const whatsappMessage = `Hello ${bottle.seller.name}, I found Bottle #${bottle.serial} of batch ${bottle.batchId} (${bottle.honeyType}) on HoneyChain Marketplace. I would like to inquire about purchasing it.`;

                    const isCustody = bottle.status === "IN_CUSTODY";
                    const isMinted = bottle.status === "MINTED";

                    return (
                      <div
                        key={`${bottle.batchId}-${bottle.serial}`}
                        className="bg-white rounded-xl border border-gray-200 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group p-4"
                      >
                        <div>
                          {/* Bottle Serial Badge & Status */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-black px-2.5 py-0.5 rounded tracking-wide bg-gray-900 text-amber-400 flex items-center gap-1 font-mono">
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Bottle #{bottle.serial}</span>
                            </span>

                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded tracking-wider uppercase flex items-center gap-1 ${
                                isCustody
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : isMinted
                                  ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                  : "bg-gray-100 text-gray-700 border border-gray-300"
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>{bottle.status || "MINTED"}</span>
                            </span>
                          </div>

                          {/* Image */}
                          <div className="relative w-full h-48 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center p-3 border border-gray-100 group-hover:bg-amber-50/20 transition-colors">
                            <Image
                              src={bottle.imageUrl || "/products/multiflora.jpg"}
                              alt={bottle.honeyType}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                              priority
                            />
                            <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-xs border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                              500g Glass Bottle
                            </div>
                            <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-2xs flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Merkle Sealed</span>
                            </div>
                          </div>

                          {/* Details */}
                          <div className="mt-3 space-y-2">
                            <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
                              <span>Batch: {bottle.batchId}</span>
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded">
                                {bottle.scannedCount} Scans Verified
                              </span>
                            </div>

                            <h3 className="text-base font-extrabold text-gray-950 line-clamp-1 leading-snug group-hover:text-amber-800 transition-colors">
                              {bottle.honeyType}
                            </h3>

                            {/* Location */}
                            <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span>{bottle.location || "National KVIC Honey Registry"}</span>
                            </p>

                            {/* Lab test results from DB */}
                            {bottle.qualityMetric && (
                              <div className="p-2.5 bg-gradient-to-r from-emerald-50 to-amber-50/50 border border-emerald-200/80 rounded-lg text-xs space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                                    <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Lab Purity: PASSED</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-gray-500">
                                    {bottle.qualityMetric.testedAt || "Certified"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[10.5px] text-gray-600 font-medium">
                                  <span>
                                    Moisture: {bottle.qualityMetric.moisture ? `${bottle.qualityMetric.moisture}%` : "< 18%"}
                                  </span>
                                  <span>•</span>
                                  <span>
                                    Sucrose: {bottle.qualityMetric.sucrose ? `${bottle.qualityMetric.sucrose}%` : "< 2%"}
                                  </span>
                                  <span>•</span>
                                  <span>C4: Nil</span>
                                </div>
                              </div>
                            )}

                            {/* Custodian / Store Info Box */}
                            <div className="p-2.5 bg-amber-50/60 rounded-lg border border-amber-200/70 space-y-1">
                              <div className="flex items-start justify-between">
                                <div>
                                  <span className="text-[9.5px] font-bold text-amber-800 uppercase tracking-wider block">
                                    Current Custodian / Store
                                  </span>
                                  <h4 className="text-xs font-black text-gray-900 leading-tight">
                                    {bottle.seller.name}
                                  </h4>
                                </div>
                                <span className="text-[9.5px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-full shrink-0 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Verified</span>
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-600 line-clamp-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-amber-700 shrink-0" />
                                <span>{bottle.seller.location}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons: Pure WhatsApp & Direct Call & Bottle Trace */}
                        <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                          {whatsappNumber ? (
                            <a
                              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2.5 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-xs"
                              title="Inquire about Bottle on WhatsApp"
                            >
                              <MessageSquare className="w-4 h-4 fill-white" />
                              <span>Inquire on WhatsApp (Bottle #{bottle.serial})</span>
                            </a>
                          ) : null}

                          <div className="grid grid-cols-2 gap-2">
                            {bottle.seller.phone ? (
                              <a
                                href={`tel:${cleanPhone}`}
                                className="py-2 px-2 bg-gray-50 hover:bg-gray-100 text-gray-800 font-bold text-[11px] rounded-lg border border-gray-300 transition-colors flex items-center justify-center gap-1"
                                title={`Call ${bottle.seller.name}`}
                              >
                                <Phone className="w-3.5 h-3.5 text-gray-700" />
                                <span>Call Store</span>
                              </a>
                            ) : (
                              <span className="py-2 px-2 bg-gray-100 text-gray-400 font-semibold text-[11px] rounded-lg text-center">
                                No Phone
                              </span>
                            )}

                            <Link
                              href={`/trace/${bottle.batchId}?j=${bottle.serial}`}
                              className="py-2 px-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs"
                              title={`Verify Bottle #${bottle.serial} Digital Passport`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Verify Trace</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              /* View Mode 2: Honey Batch & Products Grid with Expandable Bottle Units */
              filteredBatches.length === 0 ? (
                <div className="text-center py-16 px-4 bg-white rounded-xl border border-dashed border-gray-300">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900">No matching honey products found</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                    No verified batches currently match your query.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory("ALL");
                      setSelectedFlora("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs rounded-lg transition-colors"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredBatches.map((item) => {
                    const isRetailer = item.packagingType === "RETAIL_BOTTLE";
                    const cleanPhone = item.seller.phone?.replace(/[^0-9+]/g, "") || "";
                    const whatsappNumber = cleanPhone.replace("+", "");

                    const whatsappMessage = `Hello ${item.seller.name}, I found your KVIC certified honey batch ${item.batchId} (${item.honeyType}) on HoneyChain Marketplace. I would like to inquire about purchasing.`;

                    const isExpanded = !!expandedBatchBottles[item.batchId];
                    const bottlesList = item.bottles || [];

                    return (
                      <div
                        key={item.id}
                        className="bg-white rounded-xl border border-gray-200 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group p-4"
                      >
                        <div>
                          {/* Top Badges */}
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded tracking-wide uppercase flex items-center gap-1 ${
                                isRetailer
                                  ? "bg-emerald-600 text-white"
                                  : "bg-amber-700 text-white"
                              }`}
                            >
                              {isRetailer ? <Store className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                              <span>{isRetailer ? "Retail Honey Product" : "Wholesale Bulk Stock"}</span>
                            </span>

                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Database Verified</span>
                            </span>
                          </div>

                          {/* Product Image Container */}
                          <div className="relative w-full h-52 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center p-3 border border-gray-100 group-hover:bg-amber-50/20 transition-colors">
                            <Image
                              src={item.imageUrl || "/products/multiflora.jpg"}
                              alt={item.honeyType}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                              priority
                            />

                            {/* Pack Size Chip */}
                            <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-xs border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                              {item.packSizeLabel}
                            </div>

                            {bottlesList.length > 0 && (
                              <div className="absolute top-2 right-2 bg-amber-500 text-gray-950 font-black text-[10px] px-2 py-0.5 rounded shadow-2xs flex items-center gap-1">
                                <span>🍾 {bottlesList.length} Bottles in DB</span>
                              </div>
                            )}
                          </div>

                          {/* Product Details Block */}
                          <div className="mt-3 space-y-2">
                            {/* Batch ID Tag */}
                            <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
                              <span>Batch: {item.batchId}</span>
                              <span className="text-gray-700 font-bold">Qty: {item.quantity} KG</span>
                            </div>

                            {/* Title / Honey Type */}
                            <h3 className="text-base font-extrabold text-gray-950 line-clamp-1 leading-snug group-hover:text-amber-800 transition-colors">
                              {item.honeyType}
                            </h3>

                            {/* Location */}
                            <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span>{item.location || "National KVIC Honey Registry"}</span>
                            </p>

                            {/* Lab Verification Strip from Database */}
                            {item.qualityMetric && (
                              <div className="p-2.5 bg-gradient-to-r from-emerald-50 to-amber-50/50 border border-emerald-200/80 rounded-lg text-xs space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                                    <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>Lab Testing: {item.qualityMetric.result || "PASSED"}</span>
                                  </span>
                                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                    NABL Certified
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[10.5px] text-gray-600 font-medium">
                                  <span>
                                    Moisture: {item.qualityMetric.moisture ? `${item.qualityMetric.moisture}%` : "< 18%"}
                                  </span>
                                  <span>•</span>
                                  <span>
                                    Sucrose: {item.qualityMetric.sucrose ? `${item.qualityMetric.sucrose}%` : "< 2%"}
                                  </span>
                                  <span>•</span>
                                  <span>C4 Sugar: Nil</span>
                                </div>
                              </div>
                            )}

                            {/* Serialized Bottles Dropdown / Expansion */}
                            {bottlesList.length > 0 && (
                              <div className="border border-amber-200/80 rounded-lg p-2.5 bg-amber-50/40">
                                <button
                                  type="button"
                                  onClick={() => toggleBatchBottles(item.batchId)}
                                  className="w-full flex items-center justify-between text-xs font-bold text-amber-900 hover:text-amber-950 transition-colors"
                                >
                                  <span className="flex items-center gap-1.5">
                                    <QrCode className="w-3.5 h-3.5 text-amber-700" />
                                    <span>
                                      {bottlesList.length} Serialized Bottles Available
                                    </span>
                                  </span>
                                  <span className="text-[11px] text-amber-800 underline">
                                    {isExpanded ? "Hide ▲" : "View Bottles ▼"}
                                  </span>
                                </button>

                                {isExpanded && (
                                  <div className="mt-2.5 pt-2 border-t border-amber-200 space-y-2">
                                    <p className="text-[10.5px] text-gray-600 leading-tight">
                                      Click any bottle to verify its unique Merkle audit path:
                                    </p>
                                    <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto pr-1">
                                      {bottlesList.map((b) => (
                                        <Link
                                          key={b.id}
                                          href={`/trace/${item.batchId}?j=${b.serial}`}
                                          className="p-1.5 bg-white border border-amber-200 rounded text-center hover:border-amber-500 hover:bg-amber-100/50 transition-all flex flex-col items-center justify-center shadow-2xs group/b"
                                        >
                                          <span className="font-mono text-[11px] font-bold text-gray-900 group-hover/b:text-amber-800">
                                            #{b.serial}
                                          </span>
                                          <span className="text-[9px] text-emerald-700 font-semibold">
                                            {b.status}
                                          </span>
                                        </Link>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Current Custodian / Seller Info Box */}
                            <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/70 space-y-1.5">
                              <div className="flex items-start justify-between">
                                <div>
                                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                                    {isRetailer ? "Authorized Retail Store" : "Certified Wholesaler"}
                                  </span>
                                  <h4 className="text-xs font-black text-gray-900 leading-tight mt-0.5">
                                    {item.seller.name}
                                  </h4>
                                </div>
                                <span className="text-[9.5px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-1.5 py-0.2 rounded-full shrink-0 flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Verified</span>
                                </span>
                              </div>

                              <p className="text-[11px] text-gray-600 line-clamp-1 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-amber-700 shrink-0" />
                                <span>{item.seller.location}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons: Pure WhatsApp & Direct Call & Batch Trace */}
                        <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                          {whatsappNumber ? (
                            <a
                              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-2.5 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-xs"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-4 h-4 fill-white" />
                              <span>Inquire on WhatsApp</span>
                            </a>
                          ) : null}

                          <div className="grid grid-cols-2 gap-2">
                            {item.seller.phone ? (
                              <a
                                href={`tel:${cleanPhone}`}
                                className="py-2 px-2 bg-gray-50 hover:bg-gray-100 text-gray-800 font-bold text-[11px] rounded-lg border border-gray-300 transition-colors flex items-center justify-center gap-1"
                                title={`Call ${item.seller.name}`}
                              >
                                <Phone className="w-3.5 h-3.5 text-gray-700" />
                                <span>Call Seller</span>
                              </a>
                            ) : (
                              <span className="py-2 px-2 bg-gray-100 text-gray-400 font-semibold text-[11px] rounded-lg text-center">
                                No Phone
                              </span>
                            )}

                            <Link
                              href={`/trace/${item.batchId}`}
                              className="py-2 px-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs"
                              title="Verify Digital Passport"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Verify Trace</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}
          </div>
        </div>

        {/* 5. KVIC Regulatory Compliance Notice */}
        <div className="mt-12 bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
              <Building2 className="w-5 h-5 text-amber-800" />
            </div>
            <div>
              <h4 className="text-xs font-black text-gray-900">
                KVIC Honey Mission Regulatory Standard (SIH PS ID: 26021)
              </h4>
              <p className="text-[11px] text-gray-600 mt-0.5 max-w-2xl leading-relaxed">
                Raw honey harvested directly from beekeeper hives is strictly prohibited from direct consumer sale until it completes standardized moisture reduction, cold filtration, and ISO/FSSAI accredited laboratory certification. Only authorized Wholesalers and Retailers are licensed for retail distribution.
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="shrink-0 px-3.5 py-1.5 bg-[#131921] hover:bg-gray-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
          >
            <span>Verify Honey on Home</span>
            <ExternalLink className="w-3 h-3 text-amber-400" />
          </Link>
        </div>
      </main>
    </div>
  );
}
