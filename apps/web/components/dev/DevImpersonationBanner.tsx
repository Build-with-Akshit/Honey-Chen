"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeftRight, ExternalLink } from "lucide-react";

export function DevImpersonationBanner() {
  const router = useRouter();
  const [impersonatedUser, setImpersonatedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.isImpersonated) {
          setImpersonatedUser(data.user);
        } else {
          setImpersonatedUser(null);
        }
      })
      .catch(() => setImpersonatedUser(null));
  }, []);

  if (!impersonatedUser) return null;

  const handleExitImpersonation = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dev/impersonate", { method: "DELETE" });
      const data = await res.json();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      } else {
        window.location.href = "/dev";
      }
    } catch (e) {
      console.error("Failed to exit impersonation:", e);
      window.location.href = "/dev";
    }
  };

  return (
    <aside
      aria-label="Dev Impersonation Mode"
      className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white px-4 py-2 text-xs md:text-sm font-medium shadow-xl flex items-center justify-between border-b border-amber-400/40 animate-in fade-in slide-in-from-top-2"
    >
      <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
        <span className="flex h-2 w-2 rounded-full bg-emerald-300 animate-ping" />
        <ShieldAlert className="w-4 h-4 text-amber-200 shrink-0" />
        <span className="font-bold tracking-wide uppercase text-amber-100 bg-amber-950/40 px-2 py-0.5 rounded text-[10px]">
          Dev Control Mode
        </span>
        <span className="truncate">
          Viewing as <strong className="text-white underline decoration-amber-300">{impersonatedUser.name}</strong>{" "}
          <span className="opacity-90 font-mono text-[11px] bg-black/20 px-1.5 py-0.5 rounded">
            [{impersonatedUser.role}]
          </span>
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <a
          href="/dev"
          className="hidden sm:inline-flex items-center gap-1 text-[11px] text-amber-100 hover:text-white bg-black/20 hover:bg-black/40 px-2.5 py-1 rounded transition-colors"
        >
          Dev Center <ExternalLink className="w-3 h-3" />
        </a>
        <button
          onClick={handleExitImpersonation}
          disabled={loading}
          className="flex items-center gap-1.5 bg-white text-stone-900 hover:bg-amber-100 font-semibold px-3 py-1 rounded shadow-sm text-xs transition-all disabled:opacity-50"
        >
          <ArrowLeftRight className="w-3.5 h-3.5 text-amber-700" />
          {loading ? "Reverting..." : "Exit Impersonation"}
        </button>
      </div>
    </aside>
  );
}
