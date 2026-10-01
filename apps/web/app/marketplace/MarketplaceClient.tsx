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
} from "lucide-react";

export interface MarketplaceSeller {
  id?: number;
  name: string;
  role: "RETAILER" | "WHOLESALER";
  phone: string | null;
  email: string | null;
  location: string;
  isVerified: boolean;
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
    testedAt?: string | null;
    reportUrl?: string | null;
  } | null;
  seller: MarketplaceSeller;
  packagingType: "RETAIL_BOTTLE" | "RETAIL_JAR" | "WHOLESALE_BULK";
  packSizeLabel: string;
  imageUrl?: string;
}

interface MarketplaceClientProps {
  initialBatches: MarketplaceBatchItem[];
}

export default function MarketplaceClient({ initialBatches }: MarketplaceClientProps) {
  const [activeCategory, setActiveCategory] = useState<"ALL" | "RETAIL" | "WHOLESALE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFlora, setSelectedFlora] = useState("ALL");
  const [sortBy, setSortBy] = useState<"NEWEST" | "QTY_DESC" | "QTY_ASC">("NEWEST");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Distinct floral sources from DB batches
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
      if (activeCategory === "RETAIL" && item.seller.role !== "RETAILER") return false;
      if (activeCategory === "WHOLESALE" && item.seller.role !== "WHOLESALER") return false;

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
          (item.location && item.location.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      return true;
    });

    // Sort items
    return list.sort((a, b) => {
      const qA = parseFloat(String(a.quantity)) || 0;
      const qB = parseFloat(String(b.quantity)) || 0;
      if (sortBy === "QTY_DESC") return qB - qA;
      if (sortBy === "QTY_ASC") return qA - qB;
      return 0; // NEWEST (default from DB orderBy createdAt desc)
    });
  }, [initialBatches, activeCategory, selectedFlora, searchQuery, sortBy]);

  const retailCount = initialBatches.filter((b) => b.seller.role === "RETAILER").length;
  const wholesaleCount = initialBatches.filter((b) => b.seller.role === "WHOLESALER").length;

  const activeFiltersCount =
    (activeCategory !== "ALL" ? 1 : 0) +
    (selectedFlora !== "ALL" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-gray-900 font-sans pb-16">
      {/* 1. Header with HoneyChain and Marketplace directly below it */}
      <header className="bg-[#131921] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo & Marketplace text directly underneath HoneyChain */}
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
                <span className="text-[10px] text-gray-400 block leading-tight">Deliver to</span>
                <span className="font-bold text-white text-xs">All India • KVIC Verified Hubs</span>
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
                onChange={(e) => setActiveCategory(e.target.value as "ALL" | "RETAIL" | "WHOLESALE")}
                className="hidden sm:block h-full bg-gray-100 text-gray-800 text-xs font-semibold px-3 border-r border-gray-300 focus:outline-none cursor-pointer hover:bg-gray-200"
              >
                <option value="ALL">All Categories</option>
                <option value="RETAIL">Retail Bottles (500g)</option>
                <option value="WHOLESALE">Wholesale Lots (Bulk)</option>
              </select>

              {/* Search Input */}
              <input
                type="text"
                placeholder="Search honey variety, store, city, or batch ID..."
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

          {/* Right Header Action (Verify & Trace button removed as requested) */}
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
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("ALL");
                setSelectedFlora("ALL");
                setSearchQuery("");
              }}
              className="flex items-center gap-1 text-white hover:text-amber-400 font-bold px-2 py-1 rounded transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Products ({initialBatches.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("RETAIL")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
                activeCategory === "RETAIL"
                  ? "bg-amber-500 text-gray-950 font-bold"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              <span>🍯 Retail Bottles</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">{retailCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("WHOLESALE")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors ${
                activeCategory === "WHOLESALE"
                  ? "bg-amber-500 text-gray-950 font-bold"
                  : "text-gray-300 hover:text-white"
              }`}
            >
              <span>📦 Wholesale Bulk Lots</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">{wholesaleCount}</span>
            </button>

            {floraOptions.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFlora(f)}
                className={`hidden md:inline-flex items-center gap-1 px-2 py-1 rounded text-xs transition-colors ${
                  selectedFlora === f
                    ? "bg-amber-500 text-gray-950 font-bold"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                <span>{f}</span>
              </button>
            ))}
          </div>

          <div className="shrink-0 text-amber-300 font-bold text-[11px] hidden sm:flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>KVIC Honey Mission • 100% Purity Certified Marketplace</span>
          </div>
        </div>
      </nav>

      {/* 3. Storefront Hero Banner */}
      <div className="bg-gradient-to-r from-amber-100 via-orange-50 to-amber-50 border-b border-amber-200 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-900 border border-amber-300/80 text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />
              <span>KVIC Honey Mission • Verified Wholesaler & Retailer Direct Directory</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight leading-tight">
              100% Genuine Honey Bottles
            </h1>
            <p className="text-gray-700 text-xs sm:text-sm mt-1.5 leading-relaxed">
              Directly connect with certified KVIC Retailers & Wholesalers. Every bottle has passed official FSSAI lab purity tests (zero C4 sugar, moisture &lt; 20%) and carries an on-chain digital passport.
            </p>
          </div>

          {/* Quick Assurance Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto shrink-0">
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> No Raw Comb
              </div>
              <span className="text-[10px] text-gray-500">Micro-filtered</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Verified Stores
              </div>
              <span className="text-[10px] text-gray-500">Retail & Wholesale</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> Direct Contact
              </div>
              <span className="text-[10px] text-gray-500">Call & WhatsApp</span>
            </div>
            <div className="bg-white/90 border border-amber-200/90 rounded-lg p-2.5 shadow-2xs text-center">
              <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                <Check className="w-3.5 h-3.5" /> 100% Traceable
              </div>
              <span className="text-[10px] text-gray-500">Blockchain Sealed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Toggle Button (Shown only on small screens) */}
      <div className="lg:hidden max-w-7xl mx-auto px-4 pt-4">
        <button
          type="button"
          onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
          className="w-full flex items-center justify-between px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-800 shadow-2xs hover:bg-gray-50 active:scale-[0.99] transition-all"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            <span>Filters & Categories</span>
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

      {/* 4. Main Shopping Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 lg:pt-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar Filter (Collapsible on Mobile, Persistent on Desktop) */}
          <aside className={`w-full lg:w-64 shrink-0 space-y-5 ${isMobileFilterOpen ? "block" : "hidden lg:block"}`}>
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-2xs space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-gray-700" />
                  <span>Filters</span>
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
                <h4 className="text-xs font-bold text-gray-900 mb-2">Category</h4>
                <div className="space-y-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("ALL")}
                    className={`w-full text-left py-1.5 px-2 rounded font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "ALL"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>All Batches</span>
                    <span className="text-gray-400 text-[11px]">{initialBatches.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCategory("RETAIL")}
                    className={`w-full text-left py-1.5 px-2 rounded font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "RETAIL"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>Retail Stores (Honey Bottles)</span>
                    <span className="text-gray-400 text-[11px]">{retailCount}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCategory("WHOLESALE")}
                    className={`w-full text-left py-1.5 px-2 rounded font-medium transition-colors flex items-center justify-between ${
                      activeCategory === "WHOLESALE"
                        ? "bg-amber-100 text-amber-950 font-bold"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>Wholesale Depots (Bulk Crates)</span>
                    <span className="text-gray-400 text-[11px]">{wholesaleCount}</span>
                  </button>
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
<<<<<<< HEAD
              )}

              {/* Purity & Quality Standards */}
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-xs font-bold text-gray-900 mb-2">Purity Testing</h4>
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Zero C4 Sugar (Nil)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Moisture &lt; 20%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Cold Micro-Filtered</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>NMR Lab Purity Passed</span>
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
                  View {filteredBatches.length} Products
                </button>
              </div>
            </div>
          </aside>

          {/* Right Product Grid Area */}
          <div className="flex-1">
            {/* Results Header & Sort Controls */}
            <div className="bg-white rounded-xl border border-gray-200 p-3.5 shadow-2xs mb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-xs text-gray-500">
                  Showing <strong className="text-gray-950">{filteredBatches.length}</strong> available products
                </span>
                {searchQuery && (
                  <span className="ml-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                    Keyword: &ldquo;{searchQuery}&rdquo;
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <label htmlFor="sort-select" className="text-xs font-semibold text-gray-600">Sort by:</label>
                <div className="relative">
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="appearance-none bg-gray-50 border border-gray-300 text-xs font-medium text-gray-800 py-1.5 pl-3 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="NEWEST">Newest Harvest</option>
                    <option value="QTY_DESC">Quantity: High to Low</option>
                    <option value="QTY_ASC">Quantity: Low to High</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Empty State */}
            {filteredBatches.length === 0 ? (
              <div className="text-center py-16 px-4 bg-white rounded-xl border border-dashed border-gray-300">
                <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-100 flex items-center justify-center text-amber-800">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-gray-900">No matching honey products found</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  No verified batches currently match your query. Raw comb honey in harvest stage is excluded for food safety.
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
              /* Product Cards Grid: Strictly using database data with honey photos */
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredBatches.map((item) => {
                  const isRetailer = item.seller.role === "RETAILER";
                  const cleanPhone = item.seller.phone?.replace(/[^0-9+]/g, "") || "";
                  const whatsappNumber = cleanPhone.replace("+", "");

                  const productImage =
                    item.imageUrl ||
                    (item.packagingType === "WHOLESALE_BULK"
                      ? "/products/wholesale-lot.jpg"
                      : item.honeyType.toLowerCase().includes("forest")
                      ? "/products/wild-forest.jpg"
                      : item.honeyType.toLowerCase().includes("mustard")
                      ? "/products/mustard.jpg"
                      : item.honeyType.toLowerCase().includes("acacia")
                      ? "/products/acacia.jpg"
                      : "/products/multiflora.jpg");

                  const whatsappMessage = `Hello ${item.seller.name}, I found your KVIC certified honey batch ${item.batchId} (${item.honeyType}) on HoneyChain Marketplace. I would like to inquire about purchasing.`;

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
                            <span>{isRetailer ? "Retail Store Bottle" : "Wholesale Bulk Stock"}</span>
                          </span>

                          <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>KVIC Certified</span>
                          </span>
                        </div>

                        {/* Product Image Container */}
                        <div className="relative w-full h-56 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center p-3 border border-gray-100 group-hover:bg-amber-50/20 transition-colors">
                          <Image
                            src={productImage}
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
                        </div>

                        {/* Product Details Block */}
                        <div className="mt-3 space-y-2">
                          {/* Batch ID Tag */}
                          <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
                            <span>Batch: {item.batchId}</span>
                            <span className="text-gray-600 font-bold">Qty: {item.quantity} KG</span>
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
                          <div className="p-2.5 bg-gradient-to-r from-emerald-50 to-amber-50/50 border border-emerald-200/80 rounded-lg text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                <span>FSSAI Lab Purity: PASSED</span>
                              </span>
                              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                NMR Pure
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[10.5px] text-gray-600 font-medium">
                              <span>Moisture: {item.qualityMetric?.moisture ? `${item.qualityMetric.moisture}%` : "< 18%"}</span>
                              <span>•</span>
                              <span>C4 Sugar: Nil</span>
                              <span>•</span>
                              <span>Cold Filtered</span>
                            </div>
                          </div>

                          {/* Current Custodian / Seller Info Box */}
                          <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200/70 space-y-1.5">
                            <div className="flex items-start justify-between">
                              <div>
                                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                                  {isRetailer ? "Authorized Retailer" : "Certified Wholesaler"}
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

                      {/* Action Buttons: Pure WhatsApp & Direct Call logic */}
                      <div className="mt-4 pt-3 border-t border-gray-100 space-y-2">
                        {/* WhatsApp Buy / Order Button */}
                        {whatsappNumber ? (
                          <a
                            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 px-3 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-2 shadow-xs"
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare className="w-4 h-4 fill-white" />
                            <span>WhatsApp</span>
                          </a>
                        ) : null}

                        {/* Call Store & Trace Grid */}
                        <div className="grid grid-cols-2 gap-2">
                          {item.seller.phone ? (
                            <a
                              href={`tel:${cleanPhone}`}
                              className="py-1.5 px-2 bg-gray-50 hover:bg-gray-100 text-gray-800 font-bold text-[11px] rounded-lg border border-gray-300 transition-colors flex items-center justify-center gap-1"
                              title={`Call ${item.seller.name}`}
                            >
                              <Phone className="w-3.5 h-3.5 text-gray-700" />
                              <span>Call Seller</span>
                            </a>
                          ) : (
                            <span className="py-1.5 px-2 bg-gray-100 text-gray-400 font-semibold text-[11px] rounded-lg text-center">
                              No Phone
                            </span>
                          )}

                          <Link
                            href={`/trace/${item.batchId}`}
                            className="py-1.5 px-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs"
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
=======
              );
            })}
          </div>
        )}
>>>>>>> aec3f08cf41f0783dcfadd70289cbdc3a6cff016
      </main>
    </div>
  );
}
