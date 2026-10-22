"use client";

import { useState, useMemo, useEffect } from "react";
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
  QrCode,
  FlaskConical,
  Award,
  LayoutGrid,
  List,
  Eye,
  Calendar,
  Package,
  FileText,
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

export interface QualityMetricData {
  moisture?: number | string | null;
  sucrose?: number | string | null;
  fructose?: number | string | null;
  glucose?: number | string | null;
  hmf?: number | string | null;
  result?: string | null;
  testedAt?: string | null;
  reportHash?: string | null;
  reportUrl?: string | null;
  labName?: string | null;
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
  qualityMetric?: QualityMetricData | null;
  seller: MarketplaceSeller;
  imageUrl?: string;
  unitWeightGrams?: number;
  price?: number;
  formattedPrice?: string;
  unitPriceLabel?: string;
  pricePerUnit?: string;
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
  qualityMetric?: QualityMetricData | null;
  seller: MarketplaceSeller;
  packagingType: "RETAIL_BOTTLE" | "RETAIL_JAR" | "WHOLESALE_BULK";
  packSizeLabel: string;
  unitWeightGrams?: number;
  imageUrl?: string;
  bottles: MarketplaceBottleItem[];
  price?: number;
  formattedPrice?: string;
  unitPriceLabel?: string;
  pricePerUnit?: string;
  pricingBasis?: string;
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
  const [sortBy, setSortBy] = useState<"NEWEST" | "PRICE_ASC" | "PRICE_DESC" | "BOTTLES_DESC" | "QTY_DESC">("NEWEST");
  const [viewMode, setViewMode] = useState<"GRID" | "LIST">("GRID");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Selected item for Detailed Modal (Opens on card click)
  const [selectedBatchForModal, setSelectedBatchForModal] = useState<MarketplaceBatchItem | null>(null);
  const [selectedBottleForModal, setSelectedBottleForModal] = useState<MarketplaceBottleItem | null>(null);

  // Escape key & Body scroll lock when modal is open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedBatchForModal(null);
        setSelectedBottleForModal(null);
      }
    };
    if (selectedBatchForModal || selectedBottleForModal) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedBatchForModal, selectedBottleForModal]);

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
      if (sortBy === "PRICE_ASC") return (a.price || 0) - (b.price || 0);
      if (sortBy === "PRICE_DESC") return (b.price || 0) - (a.price || 0);
      if (sortBy === "BOTTLES_DESC") return (b.bottles?.length || 0) - (a.bottles?.length || 0);
      const qA = parseFloat(String(a.quantity)) || 0;
      const qB = parseFloat(String(b.quantity)) || 0;
      if (sortBy === "QTY_DESC") return qB - qA;
      return 0; // NEWEST (default from DB orderBy createdAt desc)
    });
  }, [initialBatches, activeCategory, selectedFlora, searchQuery, sortBy]);

  // Filter individual bottles from DB based on search and flora
  const filteredBottles = useMemo(() => {
    const list = initialBottles.filter((bottle) => {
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

    return list.sort((a, b) => {
      if (sortBy === "PRICE_ASC") return (a.price || 0) - (b.price || 0);
      if (sortBy === "PRICE_DESC") return (b.price || 0) - (a.price || 0);
      return 0;
    });
  }, [initialBottles, selectedFlora, searchQuery, sortBy]);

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
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Marketplace text */}
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-amber-400/90 shadow-sm bg-[#120e09] shrink-0 group-hover:scale-105 transition-transform flex items-center justify-center p-0.5 ring-1 ring-amber-400/50">
                <Image
                  src="/apple-icon.png"
                  alt="HoneyChain Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-white text-lg tracking-tight leading-none">
                  HoneyChain
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#febd69] mt-0.5 leading-none">
                  MARKETPLACE
                </span>
              </div>
            </Link>

            {/* Delivery Location Pill */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-gray-300 pl-3 border-l border-gray-700">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] text-gray-400 block leading-tight">Verified Inventory Registry</span>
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
                <option value="ALL">All Products &amp; Batches</option>
                <option value="BOTTLES">Traceable Bottles ({totalBottlesCount})</option>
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
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between overflow-x-auto gap-4 no-scrollbar">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("ALL");
                setSelectedFlora("ALL");
                setSearchQuery("");
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${activeCategory === "ALL"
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${activeCategory === "BOTTLES"
                ? "bg-amber-500 text-gray-950 shadow-xs"
                : "text-gray-200 hover:text-white hover:bg-white/10"
                }`}
            >
              <span>🍾 Traceable Bottles</span>
              <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded-full font-black">
                {totalBottlesCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("BATCHES")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${activeCategory === "BATCHES"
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
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors font-bold ${activeCategory === "WHOLESALE"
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
                className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs transition-colors ${selectedFlora === f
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
            <span>KVIC Honey Mission • Live Verified Inventory</span>
          </div>
        </div>
      </nav>

      {/* 3. Storefront Hero Banner */}
      <div className="bg-gradient-to-r from-amber-100 via-orange-50 to-amber-50 border-b border-amber-200 py-6 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 border border-amber-300/80 text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
              <span>Certified Honey Bottles &amp; Live Apiary Inventory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight leading-tight">
              Verified Honey Bottles &amp; Products
            </h1>
            <p className="text-gray-700 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Verified honey sourced directly from registered apiaries and KVIC certified processing hubs, backed by accredited laboratory testing and cryptographic end-to-end traceability.
            </p>
          </div>

          {/* Quick Assurance Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto shrink-0">
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Verified Inventory
              </div>
              <span className="text-[10px] text-gray-500">{totalBottlesCount} Bottles Available</span>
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
      <div className="lg:hidden max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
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
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-6">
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
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${activeCategory === "ALL"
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
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${activeCategory === "BOTTLES"
                      ? "bg-amber-100 text-amber-950 font-bold"
                      : "text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span>🍾 Traceable Bottles</span>
                    </span>
                    <span className="text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.2 rounded text-[11px]">
                      {totalBottlesCount} Available
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCategory("BATCHES")}
                    className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${activeCategory === "BATCHES"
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
                      className={`w-full text-left py-1.5 px-2 rounded-lg font-medium transition-colors flex items-center justify-between ${activeCategory === "WHOLESALE"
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
                      className={`w-full text-left py-1 px-2 rounded font-medium transition-colors ${selectedFlora === "ALL"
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
                        className={`w-full text-left py-1 px-2 rounded font-medium transition-colors flex items-center gap-1.5 ${selectedFlora === f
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
          <div className="flex-1 min-w-0">
            {/* Results Header & Sort / View Controls */}
            <div className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs mb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-gray-600">
                  Showing{" "}
                  <strong className="text-gray-950 font-extrabold">
                    {activeCategory === "BOTTLES" ? filteredBottles.length : filteredBatches.length}
                  </strong>{" "}
                  {activeCategory === "BOTTLES"
                    ? (filteredBottles.length === 1 ? "traceable bottle" : "traceable bottles")
                    : (filteredBatches.length === 1 ? "verified honey product" : "verified honey products")}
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

              <div className="flex items-center gap-3 self-end sm:self-auto">
                {/* View Mode Toggle: Grid or List */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                  <button
                    type="button"
                    onClick={() => setViewMode("GRID")}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${viewMode === "GRID"
                      ? "bg-white text-gray-900 shadow-2xs"
                      : "text-gray-500 hover:text-gray-900"
                      }`}
                    title="Grid View"
                    aria-label="Grid View"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("LIST")}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${viewMode === "LIST"
                      ? "bg-white text-gray-900 shadow-2xs"
                      : "text-gray-500 hover:text-gray-900"
                      }`}
                    title="Detailed List View"
                    aria-label="Detailed List View"
                  >
                    <List className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-1.5">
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
                      <option value="PRICE_ASC">Price: Low to High</option>
                      <option value="PRICE_DESC">Price: High to Low</option>
                      <option value="BOTTLES_DESC">Most Bottles Available</option>
                      <option value="QTY_DESC">Quantity: High to Low</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* View Mode 1: Individual Serialized Bottles */}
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
                    className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div
                  className={
                    viewMode === "GRID"
                      ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6"
                      : "flex flex-col gap-4"
                  }
                >
                  {filteredBottles.map((bottle) => {
                    const cleanPhone = bottle.seller.phone?.replace(/[^0-9+]/g, "") || "";
                    const whatsappNumber = cleanPhone.replace("+", "");
                    const priceLabel = bottle.formattedPrice || "₹699";
                    const whatsappMessage = `Hello ${bottle.seller.name}, I found Bottle #${bottle.serial} (${bottle.honeyType}, Batch ${bottle.batchId}) listed at ${priceLabel} on HoneyChain Marketplace. I would like to inquire about purchasing it.`;

                    const isCustody = bottle.status === "IN_CUSTODY";
                    const isMinted = bottle.status === "MINTED";
                    const bottleKey = `${bottle.batchId}-${bottle.serial}`;

                    return (
                      <div
                        key={bottleKey}
                        onClick={() => setSelectedBottleForModal(bottle)}
                        className={`bg-white rounded-2xl border border-gray-200/90 hover:border-amber-400 hover:shadow-lg transition-all duration-200 overflow-hidden group p-4 flex flex-col justify-between cursor-pointer ${viewMode === "LIST" ? "md:flex-row md:items-center gap-5" : ""
                          }`}
                      >
                        {/* Top / Image Area */}
                        <div>
                          {/* Serial & Status Badge */}
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span className="text-xs font-black px-2.5 py-0.5 rounded-md tracking-wide bg-gray-900 text-amber-400 flex items-center gap-1 font-mono shadow-2xs">
                              <QrCode className="w-3.5 h-3.5" />
                              <span>Bottle #{bottle.serial}</span>
                            </span>

                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md tracking-wider uppercase flex items-center gap-1 ${isCustody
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
                          <div
                            className={`relative bg-gradient-to-b from-amber-50/30 to-amber-100/20 rounded-xl overflow-hidden flex items-center justify-center p-3 border border-amber-100/60 group-hover:bg-amber-50/40 transition-colors ${viewMode === "LIST" ? "w-full md:w-48 h-44 shrink-0" : "w-full h-48"
                              }`}
                          >
                            <Image
                              src={bottle.imageUrl || "/products/multiflora.jpg"}
                              alt={bottle.honeyType}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                              priority
                            />
                            <div className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-xs border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                              {bottle.unitWeightGrams || 250}g Glass Bottle
                            </div>
                            <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-2xs flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Merkle Sealed</span>
                            </div>
                          </div>

                          {/* Card Body */}
                          <div className="mt-3 space-y-1.5">
                            {/* Price */}
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-xl font-black text-gray-950 tracking-tight">
                                  {priceLabel}
                                </span>
                                <span className="text-xs text-gray-500 font-semibold">
                                  / {bottle.unitWeightGrams || 250}g bottle
                                </span>
                              </div>
                              <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>Certified</span>
                              </span>
                            </div>

                            {/* Honey Title & Location */}
                            <h3 className="text-base font-extrabold text-gray-950 line-clamp-1 leading-snug group-hover:text-amber-800 transition-colors">
                              {bottle.honeyType}
                            </h3>
                            <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                              <span>{bottle.location || "National KVIC Honey Registry"}</span>
                            </p>

                            {/* Trust Pill & Store summary */}
                            <div className="flex items-center justify-between text-[11px] text-gray-600 bg-stone-50 border border-stone-200/80 px-2.5 py-1.5 rounded-lg">
                              <span className="flex items-center gap-1 font-semibold text-emerald-800 truncate">
                                <FlaskConical className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Lab Purity: PASS</span>
                              </span>
                              <span className="text-[10px] font-mono text-gray-500">
                                #{bottle.serial}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Action Footer */}
                        <div
                          className="mt-3.5 pt-3 border-t border-gray-100 flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedBottleForModal(bottle)}
                            className="flex-1 py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold text-xs rounded-xl border border-amber-300/80 transition-colors flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-800" />
                            <span>Passport &amp; Info</span>
                          </button>

                          {whatsappNumber ? (
                            <a
                              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5 fill-white" />
                              <span>Inquire</span>
                            </a>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              /* View Mode 2: Clean Honey Batch & Products Grid */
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
                    className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div
                  className={
                    viewMode === "GRID"
                      ? filteredBatches.length === 1
                        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 max-w-3xl gap-6"
                        : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6"
                      : "flex flex-col gap-4"
                  }
                >
                  {filteredBatches.map((item) => {
                    const isRetailer = item.packagingType === "RETAIL_BOTTLE";
                    const cleanPhone = item.seller.phone?.replace(/[^0-9+]/g, "") || "";
                    const whatsappNumber = cleanPhone.replace("+", "");
                    const priceLabel = item.formattedPrice || "₹699";
                    const bottlesList = item.bottles || [];

                    const whatsappMessage = `Hello ${item.seller.name}, I found your KVIC certified honey batch ${item.batchId} (${item.honeyType}) listed at ${priceLabel} on HoneyChain Marketplace. I would like to inquire about purchasing.`;

                    return (
                      <div
                        key={item.id}
                        onClick={() => setSelectedBatchForModal(item)}
                        className={`bg-white rounded-2xl border border-gray-200/90 hover:border-amber-400 hover:shadow-lg transition-all duration-200 overflow-hidden group p-4 flex flex-col justify-between cursor-pointer ${viewMode === "LIST" ? "md:flex-row md:items-center gap-6" : ""
                          }`}
                      >
                        {/* Upper Content Area */}
                        <div>
                          {/* Top Badges */}
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <span
                              className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-md tracking-wide uppercase flex items-center gap-1 ${isRetailer
                                ? "bg-emerald-600 text-white"
                                : "bg-amber-700 text-white"
                                }`}
                            >
                              {isRetailer ? <Store className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                              <span>{isRetailer ? "Retail Honey Product" : "Wholesale Bulk Stock"}</span>
                            </span>

                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Verified Genuine</span>
                            </span>
                          </div>

                          {/* Product Image Container */}
                          <div
                            className={`relative bg-gradient-to-b from-amber-50/30 to-amber-100/20 rounded-xl overflow-hidden flex items-center justify-center p-3 border border-amber-100/60 group-hover:bg-amber-50/40 transition-colors ${viewMode === "LIST" ? "w-full md:w-56 h-48 shrink-0" : "w-full h-48 sm:h-52"
                              }`}
                          >
                            <Image
                              src={item.imageUrl || "/products/multiflora.jpg"}
                              alt={item.honeyType}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                              className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                              priority
                            />

                            {/* Pack Size Chip */}
                            <div className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-xs border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-2xs">
                              {item.packSizeLabel}
                            </div>

                            {bottlesList.length > 0 && (
                              <div className="absolute top-2.5 right-2.5 bg-amber-500 text-gray-950 font-black text-[10px] px-2 py-0.5 rounded-md shadow-2xs flex items-center gap-1">
                                <span>🍾 {bottlesList.length} Bottles Available</span>
                              </div>
                            )}
                          </div>

                          {/* Details Block */}
                          <div className="mt-3 space-y-2">
                            {/* Price Row */}
                            <div className="flex items-baseline justify-between gap-2">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-gray-950 tracking-tight">
                                  {priceLabel}
                                </span>
                                <span className="text-xs text-gray-500 font-semibold">
                                  / {isRetailer ? `${item.unitWeightGrams || 250}g bottle` : "lot"}
                                </span>
                              </div>
                              <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>KVIC Fair Rate</span>
                              </span>
                            </div>

                            {/* Honey Title & Location */}
                            <div>
                              <h3 className="text-base font-extrabold text-gray-950 line-clamp-1 leading-snug group-hover:text-amber-800 transition-colors">
                                {item.honeyType}
                              </h3>
                              <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                <span>{item.location || "National KVIC Honey Registry"}</span>
                              </p>
                            </div>

                            {/* Trust Strip */}
                            <div className="flex items-center justify-between text-[11px] text-gray-600 bg-stone-50 border border-stone-200/80 px-2.5 py-1.5 rounded-lg">
                              <span className="flex items-center gap-1 font-semibold text-emerald-800 truncate">
                                <FlaskConical className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Lab Purity: {item.qualityMetric?.result || "PASSED"}</span>
                              </span>
                              <span className="text-[10.5px] font-medium text-gray-500 truncate ml-2">
                                {item.seller.name}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Action Footer */}
                        <div
                          className="mt-3.5 pt-3 border-t border-gray-100 flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedBatchForModal(item)}
                            className="flex-1 py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-950 font-bold text-xs rounded-xl border border-amber-300/80 transition-colors flex items-center justify-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-amber-800" />
                            <span>More Details &amp; Bottles</span>
                          </button>

                          {whatsappNumber ? (
                            <a
                              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3.5 h-3.5 fill-white" />
                              <span>Inquire</span>
                            </a>
                          ) : null}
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
                KVIC Honey Mission Regulatory & Quality Standard (FSSAI Benchmark)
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

      {/* ========================================================================= */}
      {/* 6. COMPREHENSIVE PRODUCT DETAILS MODAL (Appears on clicking any card)      */}
      {/* ========================================================================= */}
      {selectedBatchForModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setSelectedBatchForModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200 p-5 sm:p-7 relative space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header & Close Button */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10.5px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    {selectedBatchForModal.packagingType === "RETAIL_BOTTLE" ? "Retail Honey Product" : "Wholesale Stock"}
                  </span>
                  <span className="text-xs font-mono text-gray-500">
                    Batch: {selectedBatchForModal.batchId}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight">
                  {selectedBatchForModal.honeyType}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{selectedBatchForModal.location}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBatchForModal(null)}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Top Showcase: Image + Pricing + Direct Buy CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center bg-stone-50/70 p-4 rounded-2xl border border-stone-200/80">
              <div className="relative w-full h-52 bg-white rounded-xl overflow-hidden flex items-center justify-center p-3 border border-stone-200">
                <Image
                  src={selectedBatchForModal.imageUrl || "/products/multiflora.jpg"}
                  alt={selectedBatchForModal.honeyType}
                  fill
                  sizes="350px"
                  className="object-contain p-2"
                  priority
                />
                <div className="absolute bottom-2 left-2 bg-white/95 border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                  {selectedBatchForModal.packSizeLabel}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                    Regulated Consumer Price
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-gray-950 tracking-tight">
                      {selectedBatchForModal.formattedPrice || "₹699"}
                    </span>
                    <span className="text-xs text-gray-500 font-semibold">
                      / {selectedBatchForModal.packagingType === "RETAIL_BOTTLE" ? `${selectedBatchForModal.unitWeightGrams || 250}g bottle` : "lot"}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-800 font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>KVIC Honey Mission Fair Price Benchmark</span>
                  </div>
                </div>

                <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-stone-200">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Available Stock:</span>
                    <strong className="text-gray-900 font-bold">
                      {selectedBatchForModal.bottles.length > 0
                        ? `${selectedBatchForModal.bottles.length} Traceable Bottles`
                        : `${selectedBatchForModal.quantity} KG Bulk Lot`}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Total Net Weight:</span>
                    <span className="text-gray-800 font-mono font-medium">{selectedBatchForModal.quantity} KG</span>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="space-y-2 pt-2">
                  {selectedBatchForModal.seller.phone ? (
                    <a
                      href={`https://wa.me/${selectedBatchForModal.seller.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `Hello ${selectedBatchForModal.seller.name}, I would like to inquire about purchasing ${selectedBatchForModal.honeyType} (Batch ${selectedBatchForModal.batchId}) listed at ${selectedBatchForModal.formattedPrice} on HoneyChain Marketplace.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 fill-white" />
                      <span>Inquire on WhatsApp ({selectedBatchForModal.formattedPrice})</span>
                    </a>
                  ) : null}

                  <div className="grid grid-cols-2 gap-2">
                    {selectedBatchForModal.seller.phone ? (
                      <a
                        href={`tel:${selectedBatchForModal.seller.phone.replace(/[^0-9+]/g, "")}`}
                        className="py-2 px-3 bg-white hover:bg-gray-100 text-gray-800 font-bold text-xs rounded-xl border border-gray-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Phone className="w-3.5 h-3.5 text-gray-700" />
                        <span>Call Store</span>
                      </a>
                    ) : (
                      <span className="py-2 px-3 bg-gray-100 text-gray-400 font-semibold text-xs rounded-xl text-center">
                        No Phone
                      </span>
                    )}

                    <Link
                      href={`/trace/${selectedBatchForModal.batchId}`}
                      className="py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verify Trace</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Deep Technical Spec 1: Laboratory Quality Testing Report */}
            {selectedBatchForModal.qualityMetric ? (
              <div className="bg-gradient-to-r from-emerald-50/70 to-amber-50/50 rounded-2xl p-4.5 border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-emerald-700" />
                    <div>
                      <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                        Laboratory Testing &amp; Purity Certificate
                      </h4>
                      <span className="text-[11px] text-emerald-800 font-medium">
                        {selectedBatchForModal.qualityMetric.labName || "National Quality Testing Lab"} • NABL ISO/IEC 17025
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black px-2.5 py-1 bg-emerald-600 text-white rounded-lg shadow-2xs">
                    RESULT: {selectedBatchForModal.qualityMetric.result || "PASSED"}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-emerald-200/80 text-xs">
                  {/* Parameter 1: Moisture Content */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">Moisture Content</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBatchForModal.qualityMetric.moisture ? `${selectedBatchForModal.qualityMetric.moisture}%` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 20% limit</span>
                  </div>

                  {/* Parameter 2: HMF Index */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">HMF Freshness</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBatchForModal.qualityMetric.hmf ? `${selectedBatchForModal.qualityMetric.hmf} mg/kg` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 80 mg/kg limit</span>
                  </div>

                  {/* Parameter 3: F/G Sugar Ratio */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">F/G Sugar Ratio</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBatchForModal.qualityMetric.fructose && selectedBatchForModal.qualityMetric.glucose && Number(selectedBatchForModal.qualityMetric.glucose) > 0
                        ? (Number(selectedBatchForModal.qualityMetric.fructose) / Number(selectedBatchForModal.qualityMetric.glucose)).toFixed(2)
                        : (selectedBatchForModal.qualityMetric.fructose ? `${selectedBatchForModal.qualityMetric.fructose}%` : "—")}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">
                      {selectedBatchForModal.qualityMetric.fructose && selectedBatchForModal.qualityMetric.glucose
                        ? `${selectedBatchForModal.qualityMetric.fructose}% F / ${selectedBatchForModal.qualityMetric.glucose}% G`
                        : "Ratio > 1.0 (Floral)"}
                    </span>
                  </div>

                  {/* Parameter 4: Sucrose Content */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">Sucrose Level</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBatchForModal.qualityMetric.sucrose ? `${selectedBatchForModal.qualityMetric.sucrose}%` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 5% limit (Pure)</span>
                  </div>
                </div>

                {/* Lab Footer: Tested Date, IPFS CID, and Clickable PDF Report */}
                <div className="pt-2 border-t border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-[11px] font-mono">
                      Tested: <strong className="text-gray-900">{selectedBatchForModal.qualityMetric.testedAt || "Certified"}</strong>
                    </span>
                    {selectedBatchForModal.qualityMetric.reportHash && (
                      <span className="text-[10px] font-mono text-purple-700 hidden sm:inline" title={selectedBatchForModal.qualityMetric.reportHash}>
                        • IPFS CID: {selectedBatchForModal.qualityMetric.reportHash.slice(0, 8)}...{selectedBatchForModal.qualityMetric.reportHash.slice(-6)}
                      </span>
                    )}
                  </div>

                  {selectedBatchForModal.qualityMetric.reportUrl ? (
                    <a
                      href={selectedBatchForModal.qualityMetric.reportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-[11px] rounded-lg border border-emerald-300 shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
                      title="Open verified NABL Spectrometry Report (PDF) on IPFS"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-700" />
                      <span>View Lab Report (PDF)</span>
                      <ExternalLink className="w-3 h-3 text-emerald-600" />
                    </a>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
                <FlaskConical className="w-4 h-4 text-stone-400" />
                <span>NABL Quality Laboratory chemical testing in progress for this harvest lot.</span>
              </div>
            )}

            {/* Deep Technical Spec 2: All Traceable Serialized Bottles */}
            {selectedBatchForModal.bottles.length > 0 && (
              <div className="bg-white rounded-2xl p-4.5 border border-amber-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-amber-700" />
                    <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">
                      {selectedBatchForModal.bottles.length} Traceable Serialized Bottles in this Batch
                    </h4>
                  </div>
                  <span className="text-[11px] text-gray-500">
                    Click any bottle to verify its unique Merkle passport:
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-44 overflow-y-auto pr-1 pt-1">
                  {selectedBatchForModal.bottles.map((b) => (
                    <Link
                      key={b.id}
                      href={
                        b.traceToken
                          ? `/trace/bottle/${b.traceToken}`
                          : `/trace/${selectedBatchForModal.batchId}`
                      }
                      className="p-2 bg-amber-50/50 hover:bg-amber-100 border border-amber-200 rounded-xl text-center transition-all flex flex-col items-center justify-center shadow-2xs group cursor-pointer"
                      title={`Verify Bottle #${b.serial}`}
                    >
                      <span className="font-mono text-xs font-black text-gray-900 group-hover:text-amber-800">
                        #{b.serial}
                      </span>
                      <span className="text-[9px] text-emerald-700 font-bold uppercase mt-0.5">
                        {b.status}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Deep Technical Spec 3: Current Custodian / Store Details */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                    Current Supply Chain Custodian / Retail Depot
                  </span>
                  <h4 className="text-sm font-black text-gray-950 mt-0.5">
                    {selectedBatchForModal.seller.name}
                  </h4>
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{selectedBatchForModal.seller.location}</span>
                  </p>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Custodian</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. INDIVIDUAL BOTTLE DETAILS MODAL                                        */}
      {/* ========================================================================= */}
      {selectedBottleForModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-fade-in"
          onClick={() => setSelectedBottleForModal(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-gray-200 p-5 sm:p-7 relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-3.5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-black font-mono px-2.5 py-0.5 rounded-md bg-gray-900 text-amber-400 shadow-2xs">
                    Bottle #{selectedBottleForModal.serial}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md tracking-wider uppercase flex items-center gap-1 ${
                      selectedBottleForModal.status === "IN_CUSTODY"
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>{selectedBottleForModal.status || "MINTED"}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const parentBatch = initialBatches.find(
                        (b) => b.batchId === selectedBottleForModal.batchId
                      );
                      if (parentBatch) {
                        setSelectedBottleForModal(null);
                        setSelectedBatchForModal(parentBatch);
                      }
                    }}
                    className="text-xs font-mono text-gray-500 hover:text-amber-800 hover:underline cursor-pointer flex items-center gap-1"
                    title="View parent batch details"
                  >
                    <span>Batch: {selectedBottleForModal.batchId}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-gray-950 tracking-tight">
                  {selectedBottleForModal.honeyType}
                </h2>
                <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>{selectedBottleForModal.location}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBottleForModal(null)}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Top Showcase: Image + Pricing + CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center bg-stone-50/70 p-4 rounded-2xl border border-stone-200/80">
              <div className="relative w-full h-52 bg-white rounded-xl overflow-hidden flex items-center justify-center p-3 border border-stone-200">
                <Image
                  src={selectedBottleForModal.imageUrl || "/products/multiflora.jpg"}
                  alt={selectedBottleForModal.honeyType}
                  fill
                  sizes="350px"
                  className="object-contain p-2"
                  priority
                />
                <div className="absolute bottom-2 left-2 bg-white/95 border border-gray-200 text-gray-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                  {selectedBottleForModal.unitWeightGrams || 250}g Glass Bottle
                </div>
                <div className="absolute top-2 right-2 bg-emerald-600 text-white text-[9.5px] font-bold px-2 py-0.5 rounded shadow-2xs flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Merkle Sealed</span>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                    Regulated Consumer Price
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-gray-950 tracking-tight">
                      {selectedBottleForModal.formattedPrice || "₹349"}
                    </span>
                    <span className="text-xs text-gray-500 font-semibold">
                      / {selectedBottleForModal.unitWeightGrams || 250}g bottle
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-800 font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>KVIC Honey Mission Fair Price Benchmark</span>
                  </div>
                </div>

                <div className="text-xs text-gray-600 space-y-1.5 pt-1 border-t border-stone-200">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bottle Serial:</span>
                    <strong className="text-gray-900 font-mono font-bold">#{selectedBottleForModal.serial}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Unit Weight:</span>
                    <span className="font-mono text-gray-900 font-bold">
                      {selectedBottleForModal.unitWeightGrams || 250} Grams
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Status:</span>
                    <strong className="text-emerald-800 font-bold">{selectedBottleForModal.status}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Scans Verified:</span>
                    <span className="font-mono text-gray-800">{selectedBottleForModal.scannedCount} times</span>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="space-y-2 pt-1">
                  {selectedBottleForModal.seller.phone ? (
                    <a
                      href={`https://wa.me/${selectedBottleForModal.seller.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `Hello ${selectedBottleForModal.seller.name}, I would like to inquire about purchasing Bottle #${selectedBottleForModal.serial} of batch ${selectedBottleForModal.batchId} (${selectedBottleForModal.honeyType}) listed at ${selectedBottleForModal.formattedPrice || "₹349"} on HoneyChain Marketplace.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4 fill-white" />
                      <span>Inquire on WhatsApp ({selectedBottleForModal.formattedPrice || "₹349"})</span>
                    </a>
                  ) : null}

                  <div className="grid grid-cols-2 gap-2">
                    {selectedBottleForModal.seller.phone ? (
                      <a
                        href={`tel:${selectedBottleForModal.seller.phone.replace(/[^0-9+]/g, "")}`}
                        className="py-2 px-3 bg-white hover:bg-gray-100 text-gray-800 font-bold text-xs rounded-xl border border-gray-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <Phone className="w-3.5 h-3.5 text-gray-700" />
                        <span>Call Store</span>
                      </a>
                    ) : (
                      <span className="py-2 px-3 bg-gray-100 text-gray-400 font-semibold text-xs rounded-xl text-center">
                        No Phone
                      </span>
                    )}

                    <Link
                      href={
                        selectedBottleForModal.traceToken
                          ? `/trace/bottle/${selectedBottleForModal.traceToken}`
                          : `/trace/${selectedBottleForModal.batchId}`
                      }
                      className="py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      title="Open standalone physical QR trace page"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verify Bottle QR</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Deep Technical Spec 1: Laboratory Quality Testing Report */}
            {selectedBottleForModal.qualityMetric ? (
              <div className="bg-gradient-to-r from-emerald-50/70 to-amber-50/50 rounded-2xl p-4.5 border border-emerald-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-emerald-700" />
                    <div>
                      <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide">
                        Laboratory Testing &amp; Purity Certificate
                      </h4>
                      <span className="text-[11px] text-emerald-800 font-medium">
                        {selectedBottleForModal.qualityMetric.labName || "National Quality Testing Lab"} • NABL ISO/IEC 17025
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black px-2.5 py-1 bg-emerald-600 text-white rounded-lg shadow-2xs">
                    RESULT: {selectedBottleForModal.qualityMetric.result || "PASSED"}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-emerald-200/80 text-xs">
                  {/* Parameter 1: Moisture Content */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">Moisture Content</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBottleForModal.qualityMetric.moisture ? `${selectedBottleForModal.qualityMetric.moisture}%` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 20% limit</span>
                  </div>

                  {/* Parameter 2: HMF Index */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">HMF Freshness</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBottleForModal.qualityMetric.hmf ? `${selectedBottleForModal.qualityMetric.hmf} mg/kg` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 80 mg/kg limit</span>
                  </div>

                  {/* Parameter 3: F/G Sugar Ratio */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">F/G Sugar Ratio</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBottleForModal.qualityMetric.fructose && selectedBottleForModal.qualityMetric.glucose && Number(selectedBottleForModal.qualityMetric.glucose) > 0
                        ? (Number(selectedBottleForModal.qualityMetric.fructose) / Number(selectedBottleForModal.qualityMetric.glucose)).toFixed(2)
                        : (selectedBottleForModal.qualityMetric.fructose ? `${selectedBottleForModal.qualityMetric.fructose}%` : "—")}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">
                      {selectedBottleForModal.qualityMetric.fructose && selectedBottleForModal.qualityMetric.glucose
                        ? `${selectedBottleForModal.qualityMetric.fructose}% F / ${selectedBottleForModal.qualityMetric.glucose}% G`
                        : "Ratio > 1.0 (Floral)"}
                    </span>
                  </div>

                  {/* Parameter 4: Sucrose Content */}
                  <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-gray-500 block">Sucrose Level</span>
                    <strong className="text-emerald-950 text-sm">
                      {selectedBottleForModal.qualityMetric.sucrose ? `${selectedBottleForModal.qualityMetric.sucrose}%` : "—"}
                    </strong>
                    <span className="text-[9.5px] text-emerald-700 font-semibold block">Max 5% limit (Pure)</span>
                  </div>
                </div>

                {/* Lab Footer: Tested Date, IPFS CID, and Clickable PDF Report */}
                <div className="pt-2 border-t border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-[11px] font-mono">
                      Tested: <strong className="text-gray-900">{selectedBottleForModal.qualityMetric.testedAt || "Certified"}</strong>
                    </span>
                    {selectedBottleForModal.qualityMetric.reportHash && (
                      <span className="text-[10px] font-mono text-purple-700 hidden sm:inline" title={selectedBottleForModal.qualityMetric.reportHash}>
                        • IPFS CID: {selectedBottleForModal.qualityMetric.reportHash.slice(0, 8)}...{selectedBottleForModal.qualityMetric.reportHash.slice(-6)}
                      </span>
                    )}
                  </div>

                  {selectedBottleForModal.qualityMetric.reportUrl ? (
                    <a
                      href={selectedBottleForModal.qualityMetric.reportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-emerald-50 text-emerald-900 font-bold text-[11px] rounded-lg border border-emerald-300 shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
                      title="Open verified NABL Spectrometry Report (PDF) on IPFS"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-700" />
                      <span>View Lab Report (PDF)</span>
                      <ExternalLink className="w-3 h-3 text-emerald-600" />
                    </a>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 text-center text-xs text-stone-500 flex items-center justify-center gap-2">
                <FlaskConical className="w-4 h-4 text-stone-400" />
                <span>NABL Quality Laboratory chemical testing in progress for this harvest lot.</span>
              </div>
            )}

            {/* Deep Technical Spec 2: 4-Stage Traceability Lifecycle */}
            <div className="bg-stone-50/80 rounded-2xl p-4.5 border border-stone-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Supply Chain Verification Lifecycle
                </span>
                <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>End-to-End Traced</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                <div className="bg-white p-3 rounded-xl border border-stone-200 relative">
                  <div className="flex items-center gap-1.5 text-amber-700 font-bold text-[11px] mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>1. Harvested</span>
                  </div>
                  <p className="text-[11px] text-gray-900 font-semibold truncate">
                    {selectedBottleForModal.harvestDate || "Apiary Verified"}
                  </p>
                  <span className="text-[10px] text-gray-500 block truncate">
                    {selectedBottleForModal.location}
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-stone-200 relative">
                  <div className="flex items-center gap-1.5 text-amber-700 font-bold text-[11px] mb-1">
                    <Layers className="w-3.5 h-3.5" />
                    <span>2. Processed</span>
                  </div>
                  <p className="text-[11px] text-gray-900 font-semibold truncate">Cold Filtered</p>
                  <span className="text-[10px] text-gray-500 block truncate">
                    Moisture &lt; 20% Standard
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-stone-200 relative">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px] mb-1">
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>3. Lab Certified</span>
                  </div>
                  <p className="text-[11px] text-gray-900 font-semibold truncate">Purity PASSED</p>
                  <span className="text-[10px] text-gray-500 block truncate">
                    NABL / FSSAI Compliant
                  </span>
                </div>

                <div className="bg-white p-3 rounded-xl border border-stone-200 relative">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px] mb-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>4. Merkle Sealed</span>
                  </div>
                  <p className="text-[11px] text-gray-900 font-semibold truncate font-mono">
                    #{selectedBottleForModal.serial}
                  </p>
                  <span className="text-[10px] text-gray-500 block truncate">
                    Individual Cap QR Minted
                  </span>
                </div>
              </div>
            </div>

            {/* Deep Technical Spec 3: Physical Bottle Specs & Cryptographic Proof */}
            <div className="bg-white rounded-2xl p-4.5 border border-amber-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-black text-gray-900 uppercase tracking-wide">
                    Bottle Specifications &amp; Cryptographic Proof
                  </h4>
                </div>
                <span className="text-[11px] font-mono text-gray-500">
                  Serial #{selectedBottleForModal.serial}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-amber-50/40 p-2.5 rounded-xl border border-amber-200/60">
                  <span className="text-[10px] text-gray-500 block">Net Volume</span>
                  <strong className="text-gray-900 text-xs block font-bold mt-0.5">
                    {selectedBottleForModal.unitWeightGrams || 250}g Glass Jar
                  </strong>
                  <span className="text-[9.5px] text-gray-500 block">Food Grade Flint Glass</span>
                </div>
                <div className="bg-amber-50/40 p-2.5 rounded-xl border border-amber-200/60">
                  <span className="text-[10px] text-gray-500 block">Floral Variety</span>
                  <strong className="text-gray-900 text-xs block font-bold mt-0.5 truncate">
                    {selectedBottleForModal.honeyType}
                  </strong>
                  <span className="text-[9.5px] text-gray-500 block">Single-Origin Wild</span>
                </div>
                <div className="bg-amber-50/40 p-2.5 rounded-xl border border-amber-200/60">
                  <span className="text-[10px] text-gray-500 block">Cap Tamper Seal</span>
                  <strong className="text-gray-900 text-xs block font-bold mt-0.5">Secure QR Code</strong>
                  <span className="text-[9.5px] text-emerald-700 font-semibold block">Unique Serial Token</span>
                </div>
                <div className="bg-amber-50/40 p-2.5 rounded-xl border border-amber-200/60">
                  <span className="text-[10px] text-gray-500 block">On-Chain Ledger</span>
                  <strong className="text-gray-900 text-xs block font-bold mt-0.5 font-mono">Sepolia Testnet</strong>
                  <span className="text-[9.5px] text-emerald-700 font-semibold block">Merkle Root Anchored</span>
                </div>
              </div>

              {/* Standalone Physical QR Scan Link banner */}
              <div className="pt-2 border-t border-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-stone-50 p-3 rounded-xl">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                    <Lock className="w-3.5 h-3.5 text-amber-700" />
                    <span>Physical Bottle QR Verification URL:</span>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Opens when consumers scan the physical tamper-evident cap QR with their phone camera.
                  </p>
                </div>

                <Link
                  href={
                    selectedBottleForModal.traceToken
                      ? `/trace/bottle/${selectedBottleForModal.traceToken}`
                      : `/trace/${selectedBottleForModal.batchId}`
                  }
                  className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white font-mono text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 shadow-2xs"
                >
                  <span>
                    {selectedBottleForModal.traceToken
                      ? `/trace/bottle/${selectedBottleForModal.traceToken.slice(0, 10)}...`
                      : `/trace/${selectedBottleForModal.batchId}`}
                  </span>
                  <ExternalLink className="w-3 h-3 text-amber-400" />
                </Link>
              </div>
            </div>

            {/* Deep Technical Spec 4: Current Custodian / Store Details */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                    Current Supply Chain Custodian / Retail Depot
                  </span>
                  <h4 className="text-sm font-black text-gray-950 mt-0.5">
                    {selectedBottleForModal.seller.name}
                  </h4>
                  <p className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>{selectedBottleForModal.seller.location}</span>
                  </p>
                </div>
                <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Custodian</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
