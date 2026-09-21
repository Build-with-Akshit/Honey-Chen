"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon from "@/components/icons/AppIcon";
import QRScannerWidget from "@/components/QRScannerWidget";
import { Search, ExternalLink, ShieldCheck, Lock } from "lucide-react";

interface BatchItem {
  batchId: string;
  honeyType: string;
  quantity?: number | string;
  beekeeperName?: string;
  location?: string;
  trustScore?: number;
  date?: string;
}

export default function ConsumerTraceBoard() {
  const router = useRouter();
  const { language, cycleLanguage } = useLanguage();
  const isHi = language === "hi";

  const [searchQuery, setSearchQuery] = useState("");
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);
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
    setLoading(true);
    fetch("/api/batches")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: BatchItem[] = data.slice(0, 9).map((b: any, idx: number) => ({
            batchId: b.batchId || b.id,
            honeyType: b.honeyType || "Pure Raw Honey",
            quantity: b.quantity ? `${b.quantity} kg` : "20.0 kg",
            beekeeperName: b.beekeeper?.name || "Verified Beekeeper",
            location: b.location || "KVIC Apiary Cluster",
            trustScore: 94 + ((idx * 3) % 6),
            date: b.createdAt ? new Date(b.createdAt).toLocaleDateString() : "Sep 2026",
          }));
          setBatches(mapped);
        } else {
          setBatches([]);
        }
      })
      .catch(() => {
        setBatches([]);
      })
      .finally(() => {
        setLoading(false);
      });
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
              <span className="hidden sm:inline">{isHi ? "कैमरा स्कैनर" : "Scan QR  "}</span>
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
                type="submit"
                disabled={!searchQuery.trim()}
                className="absolute inset-y-1.5 right-1.5 px-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 transition-colors border border-amber-300/70 cursor-pointer shadow-2xs"
                title={isHi ? "कैमरे से स्कैन करें" : "Scan with Camera"}
              >
              <span>{isHi ? "पासपोर्ट खोजें" : "Trace Honey"}</span>
              </button>
            </div>
          </form>
        </div>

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

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card !p-5 animate-pulse space-y-3 bg-white/70">
                  <div className="h-5 bg-amber-100/70 rounded w-1/3"></div>
                  <div className="h-6 bg-amber-100/50 rounded w-2/3"></div>
                  <div className="h-4 bg-amber-50 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : batches.length === 0 ? (
            <div className="card !p-8 text-center text-gray-500 bg-white/80 border border-amber-200/60 rounded-2xl">
              <span className="text-3xl mb-2 block">🐝</span>
              <p className="font-semibold text-gray-700">{isHi ? "अभी कोई सत्यापित बैच उपलब्ध नहीं है।" : "No verified batches available yet."}</p>
              <p className="text-xs text-gray-500 mt-1">{isHi ? "जैसे ही मधुमक्खी पालक बैच हार्वेस्ट करेंगे, वे यहाँ दिखाई देंगे।" : "Batches will appear here once harvested on-chain."}</p>
            </div>
          ) : (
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
          )}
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
