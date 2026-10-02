"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRScannerWidget from "@/components/QRScannerWidget";
import { ShieldCheck, QrCode, ArrowRight, Lock, Sparkles } from "lucide-react";

export default function TraceLandingPage() {
  const router = useRouter();
  const [inputToken, setInputToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputToken.trim();
    if (!trimmed) return;

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      try {
        const url = new URL(trimmed);
        if (url.pathname.includes("/trace/bottle/")) {
          const token = url.pathname.split("/trace/bottle/")[1].split("?")[0];
          router.push(`/trace/bottle/${encodeURIComponent(token)}`);
          return;
        }
      } catch {}
    }

    // Direct token or serial
    router.push(`/trace/bottle/${encodeURIComponent(trimmed)}`);
  };

  const handleScanSuccess = (decodedText: string) => {
    if (decodedText.includes("/trace/bottle/")) {
      const token = decodedText.split("/trace/bottle/")[1].split("?")[0].split("#")[0];
      router.push(`/trace/bottle/${encodeURIComponent(token)}`);
    } else if (decodedText.includes("/trace/")) {
      const parts = decodedText.split("/trace/")[1].split("?")[0].split("#")[0];
      router.push(`/trace/bottle/${encodeURIComponent(parts)}`);
    } else {
      router.push(`/trace/bottle/${encodeURIComponent(decodedText.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-gray-900 flex flex-col justify-between">
      <header className="p-4 sm:p-6 border-b border-amber-100 bg-white/70 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-base shadow-sm">
              🍯
            </span>
            <div>
              <h1 className="text-sm font-black tracking-tight text-gray-900 leading-none">
                HONEYCHAIN
              </h1>
              <span className="text-[10px] font-bold text-amber-700 tracking-wider uppercase">
                National Authenticity Registry
              </span>
            </div>
          </Link>

          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            Sepolia Blockchain Active
          </span>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-12 text-center space-y-6 flex-1 flex flex-col justify-center">
        <div className="space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 font-[family-name:var(--font-outfit)]">
            Verify Your Honey Bottle
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            Every authentic HoneyChain bottle is sealed with a unique cryptographic QR seal. Scan the QR code on your bottle cap to inspect its complete harvest, certified lab test, and custody trail.
          </p>
        </div>

        {/* Live QR Scanner */}
        <div className="bg-white rounded-3xl border border-amber-100 p-6 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-center gap-1.5">
            <QrCode size={14} className="text-amber-600" />
            Scan Bottle QR Code
          </h3>
          <div className="overflow-hidden rounded-2xl border border-gray-200">
            <QRScannerWidget onScanSuccess={handleScanSuccess} />
          </div>
        </div>

        {/* Manual Token Entry */}
        <div className="bg-white rounded-3xl border border-gray-200/80 p-5 shadow-sm space-y-3">
          <span className="text-xs font-semibold text-gray-500 block">
            Or enter the cryptographic trace token printed beneath the seal
          </span>
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <input
              type="text"
              value={inputToken}
              onChange={(e) => setInputToken(e.target.value)}
              placeholder="e.g. 8f4a1c02e5b9..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 text-xs font-mono focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1"
            >
              <span>Verify</span>
              <ArrowRight size={14} />
            </button>
          </form>
        </div>

        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-left text-xs text-emerald-900 flex items-start gap-2.5">
          <Lock size={16} className="text-emerald-700 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed">
            <strong className="font-bold">Anti-Counterfeit Protection:</strong> HoneyChain uses unit-level cryptographic authorization to prevent sequential scraping and forged bottle stickers.
          </p>
        </div>
      </main>

      <footer className="p-6 text-center text-xs text-gray-400 border-t border-gray-100 bg-white">
        © 2026 HoneyChain • KVIC National Beekeeping Registry
      </footer>
    </div>
  );
}
