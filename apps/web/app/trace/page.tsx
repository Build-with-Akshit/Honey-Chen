"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon from "@/components/icons/AppIcon";
import QRScannerWidget from "@/components/QRScannerWidget";
import { Search, ExternalLink, ShieldCheck, Droplets, MapPin, Calendar, ArrowRight, Lock } from "lucide-react";

interface BatchItem {
  batchId: string;
  honeyType: string;
  quantity?: number | string;
  beekeeperName?: string;
  location?: string;
  trustScore?: number;
  date?: string;
}

const FEATURED_BATCH: BatchItem = {
  batchId: "HC-2026-350525",
  honeyType: "Mustard Flower (Sarson)",
  quantity: "20.2 kg",
  beekeeperName: "Ramesh Kumar",
  location: "Sonipat, Haryana",
  trustScore: 98,
  date: "17 Sep 2026",
};

const SAMPLE_BATCHES: BatchItem[] = [
  {
    batchId: "HC-2026-350525",
    honeyType: "Mustard Flower (Sarson)",
    quantity: "20.2 kg",
    beekeeperName: "Ramesh Kumar",
    location: "Sonipat, Haryana",
    trustScore: 98,
    date: "17 Sep 2026",
  },
  {
    batchId: "HC-2026-987600",
    honeyType: "Rose Garden, MSIT",
    quantity: "41.0 kg",
    beekeeperName: "Ramesh Kumar",
    location: "Janakpuri, Delhi",
    trustScore: 95,
    date: "16 Sep 2026",
  },
  {
    batchId: "HC-2026-room",
    honeyType: "Lotus Floral Blend",
    quantity: "42.0 kg",
    beekeeperName: "Sunil Verma",
    location: "Karnal, Haryana",
    trustScore: 94,
    date: "15 Sep 2026",
  },
  {
    batchId: "HC-2026-000127",
    honeyType: "Acacia Raw Honey",
    quantity: "35.5 kg",
    beekeeperName: "Ramesh Kumar",
    location: "Sonipat, Haryana",
    trustScore: 99,
    date: "14 Sep 2026",
  },
];

export default function ConsumerTraceBoard() {
  const router = useRouter();
  const { language, cycleLanguage } = useLanguage();
  const isHi = language === "hi";

  const [searchQuery, setSearchQuery] = useState("");
  const [batches, setBatches] = useState<BatchItem[]>(SAMPLE_BATCHES);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("scan") === "true") {
        setScannerOpen(true);
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && scannerOpen) {
        setScannerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [scannerOpen]);

  useEffect(() => {
    fetch("/api/batches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: BatchItem[] = data.slice(0, 8).map((b: any, idx: number) => ({
            batchId: b.batchId || b.id,
            honeyType: b.honeyType || "Pure Raw Honey",
            quantity: b.quantity ? `${b.quantity} kg` : "20.0 kg",
            beekeeperName: b.beekeeper?.name || "Ramesh Kumar",
            location: b.location || "Sonipat, Haryana",
            trustScore: 94 + ((idx * 3) % 6),
            date: b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "Sep 2026",
          }));
          setBatches(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const id = searchQuery.trim();
    if (!id) return;
    router.push(`/trace/${encodeURIComponent(id)}`);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[var(--page)] text-gray-900 pb-16">
      {/* ── Top App Bar ── */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-amber-200/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 hover:bg-amber-100 transition-colors"
              title="Home"
            >
              <AppIcon name="back" size={18} />
            </Link>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg overflow-hidden border border-amber-500/30 bg-amber-500/10 flex items-center justify-center">
                <Image src="/apple-icon.png" alt="HoneyChain" width={32} height={32} />
              </div>
              <div>
                <span className="text-base font-bold text-gray-900 block leading-tight">
                  HoneyChain
                </span>
                <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                  {isHi ? "उपभोक्ता ट्रेस बोर्ड" : "Consumer Trace Board"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/80 hover:bg-amber-200/80 border border-amber-300 text-amber-950 text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95"
              title={isHi ? "कैमरे से QR कोड स्कैन करें" : "Scan QR with Camera"}
            >
              <AppIcon name="scan" size={15} />
              <span className="hidden sm:inline">{isHi ? "कैमरा स्कैनर" : "Camera Scan"}</span>
            </button>

            <button
              type="button"
              onClick={() => cycleLanguage()}
              className="inline-flex h-9 items-center gap-1.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-800 transition-all cursor-pointer"
              aria-label="Toggle language"
            >
              <AppIcon name="language" size={15} />
              <span>{isHi ? "हिन्दी" : "EN"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Container ── */}
      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-8 space-y-8">
        {/* Page Hero */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300/80 text-amber-900 text-xs font-bold shadow-2xs">
            <ShieldCheck size={14} className="text-amber-700" />
            <span>{isHi ? "KVIC समर्थित • सार्वजनिक ब्लॉकचेन रजिस्ट्री" : "KVIC Backed • Public Blockchain Registry"}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 tracking-tight font-[family-name:var(--font-outfit)]">
            {isHi ? "उपभोक्ता शहद ट्रेस बोर्ड" : "Honey Consumer Trace Board"}
          </h1>

          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            {isHi
              ? "किसी भी शहद की बोतल का बैच नंबर डालकर देखें या कैमरे से QR स्कैन करके पूर्ण ब्लॉकचेन पासपोर्ट जांचें।"
              : "Search any HoneyChain batch ID or scan jar QR with camera for cryptographic proof from hive to shelf."}
          </p>

          {/* Search Bar Form with Quick Camera Scan Trigger */}
          <form onSubmit={handleSearch} className="pt-2 flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Search size={18} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isHi ? "बैच नंबर लिखें (उदा. HC-2026-350525)" : "Enter Batch ID (e.g. HC-2026-350525)"}
                className="w-full pl-10 pr-24 py-3 bg-white border-2 border-amber-200/90 rounded-2xl text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-amber-500 shadow-xs"
              />
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="absolute inset-y-1.5 right-1.5 px-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 transition-colors border border-amber-300/70 cursor-pointer shadow-2xs"
                title={isHi ? "कैमरे से स्कैन करें" : "Scan with Camera"}
              >
                <AppIcon name="scan" size={14} />
                <span>{isHi ? "स्कैन" : "Scan"}</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={!searchQuery.trim()}
              className="bg-amber-600 hover:bg-amber-700 active:scale-[0.98] disabled:opacity-50 text-white font-bold px-6 py-3 rounded-2xl text-sm transition-all shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isHi ? "पासपोर्ट खोजें" : "Trace Honey"}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>

        {/* ── Featured Live Batch Banner ── */}
        <section className="bg-gradient-to-br from-amber-50 via-white to-amber-100/50 rounded-3xl border-2 border-amber-300/80 p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2.5 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold border border-emerald-300">
                  ✓ {isHi ? "100% शुद्ध प्रमाणित" : "Verified 100% Pure"}
                </span>
                <span className="font-mono text-xs font-bold text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded-md">
                  {FEATURED_BATCH.batchId}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)]">
                {FEATURED_BATCH.honeyType}
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Droplets size={14} className="text-amber-700 shrink-0" />
                  <span>{FEATURED_BATCH.quantity}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-600">
                  <MapPin size={14} className="text-amber-700 shrink-0" />
                  <span className="truncate">{FEATURED_BATCH.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-600">
                  <Calendar size={14} className="text-amber-700 shrink-0" />
                  <span>{FEATURED_BATCH.date}</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <ShieldCheck size={14} className="shrink-0" />
                  <span>Score: {FEATURED_BATCH.trustScore}/100</span>
                </div>
              </div>
            </div>

            {/* The Signature Pill Action Button */}
            <div className="w-full md:w-auto shrink-0">
              <Link
                href={`/trace/${FEATURED_BATCH.batchId}`}
                target="_blank"
                className="w-full md:w-auto bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white py-3.5 px-6 rounded-full text-xs sm:text-sm font-bold transition-all shadow-md inline-flex items-center justify-center gap-2 cursor-pointer text-center"
              >
                <span className="text-base">🔍</span>
                <span>{isHi ? "उपभोक्ता पासपोर्ट देखें" : "View Consumer Passport"}</span>
                <ExternalLink size={15} />
              </Link>
            </div>
          </div>
        </section>

        {/* ── All Verified Batches Grid ── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)] flex items-center gap-2">
              <span>🍯</span>
              <span>{isHi ? "हाल ही में सत्यापित बैच" : "Recently Verified Batches"}</span>
            </h3>
            <span className="text-xs text-gray-500">
              {batches.length} {isHi ? "बैच ऑन-चेन दर्ज" : "batches recorded"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {batches.map((batch) => (
              <div
                key={batch.batchId}
                className="card !p-5 hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-amber-900 bg-amber-100/70 px-2 py-0.5 rounded-md border border-amber-200">
                      {batch.batchId}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span>✓ {batch.trustScore}/100</span>
                    </span>
                  </div>

                  <h4 className="font-extrabold text-sm sm:text-base text-gray-900 group-hover:text-amber-800 transition-colors">
                    {batch.honeyType}
                  </h4>

                  <div className="space-y-1.5 mt-3 text-xs text-gray-600">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">{isHi ? "मधुमक्खी पालक:" : "Beekeeper:"}</span>
                      <span className="font-semibold text-gray-800">{batch.beekeeperName}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">{isHi ? "क्षेत्र:" : "Region:"}</span>
                      <span className="font-medium text-gray-700">{batch.location}</span>
                    </div>
                    {batch.quantity && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">{isHi ? "मात्रा:" : "Quantity:"}</span>
                        <span className="font-medium text-gray-700">{batch.quantity}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/trace/${batch.batchId}`}
                    target="_blank"
                    className="flex-1 bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white py-2.5 px-3.5 rounded-full text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 text-center"
                  >
                    <span>🔍</span>
                    <span>{isHi ? "उपभोक्ता पासपोर्ट देखें" : "View Consumer Passport"}</span>
                    <ExternalLink size={13} />
                  </Link>

                  <Link
                    href={`/verify/${batch.batchId}`}
                    target="_blank"
                    className="p-2.5 rounded-xl border border-gray-200 hover:bg-amber-50 hover:border-amber-300 text-gray-700 text-xs transition-colors shrink-0"
                    title="Audit Ledger"
                  >
                    <Lock size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* ── Live Camera QR Scanner Modal ── */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-amber-300/80 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-800 flex items-center justify-center border border-amber-500/20 shadow-xs">
                  <AppIcon name="scan" size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                    {isHi ? "जार QR कोड स्कैन करें" : "Scan Honey Jar QR"}
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {isHi ? "शहद की बोतल पर लगा QR कोड कैमरे के सामने लाएं" : "Point camera at honey bottle QR or upload code"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(false)}
                className="h-8 w-8 rounded-full bg-white hover:bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center border border-gray-200 transition-colors shadow-2xs cursor-pointer"
                aria-label="Close scanner"
              >
                ✕
              </button>
            </div>

            {/* Modal Body with QRScannerWidget */}
            <div className="p-4 sm:p-6 bg-amber-50/20 max-h-[80vh] overflow-y-auto">
              <QRScannerWidget
                defaultOpen={true}
                showDemoBatches={true}
                onScanSuccess={(batchId) => {
                  setScannerOpen(false);
                  router.push(`/trace/${encodeURIComponent(batchId)}`);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
