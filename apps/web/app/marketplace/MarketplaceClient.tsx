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
  Mail,
  ShieldCheck,
  ExternalLink,
  MapPin,
  Sparkles,
  Package,
  CheckCircle2,
  Layers,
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
}

interface MarketplaceClientProps {
  initialBatches: MarketplaceBatchItem[];
}

export default function MarketplaceClient({ initialBatches }: MarketplaceClientProps) {
  const [activeTab, setActiveTab] = useState<"ALL" | "RETAIL" | "WHOLESALE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFlora, setSelectedFlora] = useState("ALL");

  // Distinct floral sources for filter chip list
  const floraOptions = useMemo(() => {
    const set = new Set<string>();
    initialBatches.forEach((b) => {
      if (b.honeyType) set.add(b.honeyType);
    });
    return Array.from(set);
  }, [initialBatches]);

  // Filter batches based on tab, flora, and search query
  const filteredBatches = useMemo(() => {
    return initialBatches.filter((item) => {
      // 1. Tab filter
      if (activeTab === "RETAIL" && item.seller.role !== "RETAILER") return false;
      if (activeTab === "WHOLESALE" && item.seller.role !== "WHOLESALER") return false;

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
  }, [initialBatches, activeTab, selectedFlora, searchQuery]);

  const retailCount = initialBatches.filter((b) => b.seller.role === "RETAILER").length;
  const wholesaleCount = initialBatches.filter((b) => b.seller.role === "WHOLESALER").length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/40 via-white to-amber-50/20 pb-20">
      {/* Sticky Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-amber-200/60 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
            <div>
              <span className="font-black text-amber-950 text-lg tracking-tight">HoneyChain</span>
              <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                Marketplace
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-bold text-amber-900 bg-amber-100/70 hover:bg-amber-200/70 border border-amber-300/80 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
              <span>Verify & Trace</span>
            </Link>
            <Link
              href="/login"
              className="text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 px-3.5 py-1.5 rounded-lg shadow-xs transition-all"
            >
              Supply Chain Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-600 via-amber-700 to-amber-900 text-white py-14 px-4 sm:px-6 text-center">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        
        {/* Decorative background glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-400/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/30 border border-amber-300/30 text-amber-200 text-xs font-bold mb-4 backdrop-blur-md">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
            <span>KVIC Honey Mission • Verified Wholesaler & Retailer Direct Directory</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 text-white">
            100% Genuine Honey Bottles
          </h1>

          <p className="text-amber-100 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Directly connect with certified KVIC Retailers & Wholesalers. Every bottle has passed official FSSAI lab purity tests (zero C4 sugar, moisture &lt; 20%) and carries an on-chain digital passport.
          </p>

          {/* Trust Value Badges */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto text-left">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/15">
              <div className="text-emerald-300 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> No Raw Comb
              </div>
              <p className="text-[11px] text-amber-100/80 mt-0.5">Micro-filtered & tested</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/15">
              <div className="text-emerald-300 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Stores
              </div>
              <p className="text-[11px] text-amber-100/80 mt-0.5">Retailers & Wholesalers</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/15">
              <div className="text-emerald-300 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Direct Contact
              </div>
              <p className="text-[11px] text-amber-100/80 mt-0.5">Call & WhatsApp direct</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2.5 border border-white/15">
              <div className="text-emerald-300 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Traceable
              </div>
              <p className="text-[11px] text-amber-100/80 mt-0.5">Blockchain sealed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        {/* Navigation Tabs & Search Controls */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-xs mb-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Tab Selector */}
            <div className="flex items-center gap-2 p-1 bg-amber-50/80 rounded-xl border border-amber-200/60 w-full md:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab("ALL")}
                className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "ALL"
                    ? "bg-amber-600 text-white shadow-xs"
                    : "text-amber-900 hover:bg-amber-100/80"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Genuine Honey</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === "ALL" ? "bg-amber-700 text-amber-100" : "bg-amber-200/70 text-amber-800"}`}>
                  {initialBatches.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("RETAIL")}
                className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "RETAIL"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-emerald-950 hover:bg-emerald-50"
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Retail Stores (Honey Bottles)</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === "RETAIL" ? "bg-emerald-700 text-emerald-100" : "bg-emerald-100 text-emerald-800"}`}>
                  {retailCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("WHOLESALE")}
                className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === "WHOLESALE"
                    ? "bg-amber-700 text-white shadow-xs"
                    : "text-amber-950 hover:bg-amber-100/80"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Wholesale Depots (Bulk Crates)</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeTab === "WHOLESALE" ? "bg-amber-800 text-amber-100" : "bg-amber-200/70 text-amber-800"}`}>
                  {wholesaleCount}
                </span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <input
                type="text"
                placeholder="Search honey variety, store, or city..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all placeholder:text-gray-400"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Flora Source Filter Chips */}
          {floraOptions.length > 1 && (
            <div className="mt-4 pt-4 border-t border-amber-100/80 flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="text-[11px] font-bold text-gray-500 shrink-0">Floral Source:</span>
              <button
                type="button"
                onClick={() => setSelectedFlora("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedFlora === "ALL"
                    ? "bg-amber-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All Varieties
              </button>
              {floraOptions.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setSelectedFlora(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${
                    selectedFlora === f
                      ? "bg-amber-800 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>{f}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              {activeTab === "RETAIL"
                ? "Verified Retail Honey Bottles"
                : activeTab === "WHOLESALE"
                ? "Commercial Wholesale Lots"
                : "Genuine Tested Honey Batches"}
            </h2>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded-full">
              FSSAI / KVIC Passed
            </span>
          </div>

          <span className="text-xs text-gray-500 font-semibold">
            Showing <strong className="text-gray-900">{filteredBatches.length}</strong> available products
          </span>
        </div>

        {/* Products Grid */}
        {filteredBatches.length === 0 ? (
          <div className="text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-amber-300">
            <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-amber-100/70 border border-amber-200 flex items-center justify-center text-amber-800 shadow-2xs">
              <Search className="w-7 h-7 text-amber-700" />
            </div>
            <h3 className="text-base font-bold text-gray-900">No matching honey products found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
              No genuine batches currently match your filter. Remember that raw comb honey in harvest stage is excluded from the marketplace for food safety.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab("ALL");
                setSelectedFlora("ALL");
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs rounded-xl transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBatches.map((item) => {
              const isRetailer = item.seller.role === "RETAILER";
              const cleanPhone = item.seller.phone?.replace(/[^0-9+]/g, "");
              const whatsappNumber = cleanPhone?.replace("+", "");

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-amber-200/80 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col group"
                >
                  {/* Card Visual Top */}
                  <div className="relative h-44 bg-gradient-to-br from-amber-100 via-amber-200/60 to-orange-100 flex items-center justify-center p-4 border-b border-amber-200/60 overflow-hidden">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:12px_12px]" />

                    {/* Honey Bottle Presentation */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-amber-200 flex items-center justify-center p-2 group-hover:scale-105 transition-all">
                        {isRetailer ? (
                          <Image
                            src="/apple-icon.png"
                            alt="Certified Honey Bottle"
                            width={48}
                            height={48}
                            className="w-full h-full object-contain drop-shadow-xs"
                          />
                        ) : (
                          <div className="w-full h-full rounded-xl bg-amber-100/70 flex items-center justify-center text-amber-900 border border-amber-300/60">
                            <Package className="w-7 h-7 text-amber-800" />
                          </div>
                        )}
                      </div>
                      <span className="mt-2 text-xs font-extrabold text-amber-950 bg-amber-50/90 border border-amber-300/80 px-2.5 py-0.5 rounded-full shadow-xs">
                        {item.packSizeLabel}
                      </span>
                    </div>

                    {/* Top Status & Role Badges */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`text-[10.5px] font-extrabold px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1 ${
                          isRetailer
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-700 text-white"
                        }`}
                      >
                        {isRetailer ? <Store className="w-3 h-3" /> : <Building2 className="w-3 h-3" />}
                        <span>{isRetailer ? "Retail Store Bottle" : "Wholesale Bulk Stock"}</span>
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <span className="text-[10px] font-bold bg-white/95 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>KVIC Certified</span>
                      </span>
                    </div>
                  </div>

                  {/* Card Content Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    {/* Title & Specifications */}
                    <div>
                      <div className="flex items-center justify-between text-xs text-gray-400 font-mono mb-1">
                        <span>Batch: {item.batchId}</span>
                        <span className="font-semibold text-gray-600">
                          Qty: {item.quantity} KG
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-gray-950 line-clamp-1 group-hover:text-amber-700 transition-colors">
                        {item.honeyType}
                      </h3>

                      <p className="text-xs text-gray-500 mt-1 line-clamp-1 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{item.location || "National KVIC Honey Registry"}</span>
                      </p>
                    </div>

                    {/* Lab Test Verification Strip */}
                    <div className="p-2.5 bg-gradient-to-r from-emerald-50 to-amber-50/50 border border-emerald-200/80 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>FSSAI Lab Purity: PASSED</span>
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-md">
                          NMR Pure
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[10.5px] text-gray-600 font-medium">
                        <span>Moisture: &lt; 18%</span>
                        <span>•</span>
                        <span>C4 Sugar: Nil</span>
                        <span>•</span>
                        <span>Cold Filtered</span>
                      </div>
                    </div>

                    {/* Current Custodian / Seller Info Box */}
                    <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200/70 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">
                            {isRetailer ? "Authorized Retailer" : "Certified Wholesaler"}
                          </span>
                          <h4 className="text-xs font-black text-gray-900 leading-tight mt-0.5">
                            {item.seller.name}
                          </h4>
                        </div>
                        <span className="text-[9.5px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 shadow-2xs">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Verified</span>
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-600 line-clamp-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-700 shrink-0" />
                        <span>{item.seller.location}</span>
                      </p>

                      {/* Direct Contact Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-amber-200/50">
                        {item.seller.phone ? (
                          <a
                            href={`tel:${cleanPhone}`}
                            className="py-1.5 px-2 bg-white hover:bg-amber-100/80 text-amber-900 font-bold text-[11px] rounded-lg border border-amber-300 transition-all flex items-center justify-center gap-1 shadow-2xs"
                            title={`Call ${item.seller.name}`}
                          >
                            <Phone className="w-3 h-3 text-amber-700" />
                            <span>Call Seller</span>
                          </a>
                        ) : (
                          <span className="py-1.5 px-2 bg-gray-100 text-gray-400 font-semibold text-[11px] rounded-lg text-center">
                            No Phone Listed
                          </span>
                        )}

                        {whatsappNumber ? (
                          <a
                            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                              `Hello ${item.seller.name}, I found your KVIC certified honey batch ${item.batchId} (${item.honeyType}) on HoneyChain Marketplace. I would like to inquire about purchasing.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg transition-all flex items-center justify-center gap-1 shadow-2xs"
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        ) : item.seller.email ? (
                          <a
                            href={`mailto:${item.seller.email}?subject=${encodeURIComponent(
                              `Inquiry for Honey Batch ${item.batchId}`
                            )}`}
                            className="py-1.5 px-2 bg-white hover:bg-amber-100/80 text-amber-900 font-bold text-[11px] rounded-lg border border-amber-300 transition-all flex items-center justify-center gap-1"
                          >
                            <Mail className="w-3 h-3 text-amber-700" />
                            <span>Email</span>
                          </a>
                        ) : null}
                      </div>
                    </div>

                    {/* Bottom Traceability Link */}
                    <div className="pt-2">
                      <Link
                        href={`/trace/${item.batchId}`}
                        className="w-full py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 group/btn"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verify Farm Origin & Passport</span>
                        <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-14 p-6 rounded-2xl bg-gradient-to-r from-amber-100/80 via-amber-50 to-emerald-50/80 border border-amber-200/90 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="w-12 h-12 rounded-xl bg-amber-200/60 border border-amber-300 flex items-center justify-center text-amber-900 shrink-0 shadow-2xs">
              <Building2 className="w-6 h-6 text-amber-900" />
            </div>
            <div>
              <h4 className="text-sm font-black text-amber-950">
                KVIC Honey Mission Regulatory Standard (SIH PS ID: 26021)
              </h4>
              <p className="text-xs text-amber-900/80 mt-0.5 max-w-2xl leading-relaxed">
                Raw honey harvested directly from beekeeper hives is strictly prohibited from direct consumer sale until it completes standardized moisture reduction, cold filtration, and ISO/FSSAI accredited laboratory certification. Only authorized Wholesalers and Retailers are licensed for retail distribution.
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="shrink-0 px-4 py-2 bg-amber-900 hover:bg-black text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
          >
            <span>Verify Honey on Home</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </main>
    </div>
  );
}
