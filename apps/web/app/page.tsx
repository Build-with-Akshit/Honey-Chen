"use client";

/**
 * HoneyChain v2 Landing (design.md, content.md §3).
 * ONE design, TWO compositions — same ink/paper tokens, same copy:
 *  - < lg  : the mobile column users liked (max-w-[480px]), unchanged.
 *  - ≥ lg  : true desktop composition — full-width nav header,
 *            two-column hero (copy left / scan card right),
 *            3-up tiles, connected journey strip, desktop footer.
 * No GSAP, no gradients, no emoji. Hindi-first (plan.md decision #1).
 */

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import QRScannerWidget from "@/components/QRScannerWidget";
import Footer from "@/components/Footer";
import { ArrowRight, Store, Search } from "lucide-react";

/** Journey strip (design.md §5.3 shape language; content.md §4.2 labels). */
const JOURNEY: { icon: IconKey; key: string }[] = [
  { icon: "hives", key: "verdict.journey.step.harvest" },
  { icon: "factory", key: "verdict.journey.step.process" },
  { icon: "lab", key: "verdict.journey.step.lab" },
  { icon: "truck", key: "verdict.journey.step.distribution" },
  { icon: "store", key: "verdict.journey.step.retail" },
];

/** Role → dashboard route. */
function dashboardFor(role?: string) {
  if (role?.toUpperCase() === "BEEKEEPER") return "/dashboard/beekeeper";
  if (role?.toUpperCase() === "ADMIN") return "/dashboard/admin";
  return "/dashboard/supply-chain";
}

export default function Home() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { language, setLanguage, cycleLanguage, t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [batchInput, setBatchInput] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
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

  const handleTraceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let id = batchInput.trim();
    if (!id) return;
    if (id.includes("/trace/")) {
      id = id.split("/trace/")[1].split("?")[0].split("#")[0];
    } else if (id.includes("/verify/")) {
      id = id.split("/verify/")[1].split("?")[0].split("#")[0];
    }
    router.push(`/trace/${encodeURIComponent(id)}`);
  };

  const header = (
    <>
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-2xs border border-amber-500/30 bg-amber-500/10">
          <Image
            src="/apple-icon.png"
            alt="HoneyChain Logo"
            width={36}
            height={36}
            className="h-full w-full object-cover"
          />
        </div>
        <span className="text-[15px] sm:text-[17px] font-bold lg:text-[20px] tracking-tight text-[#221406] shrink-0">
          {t("app.name")}
        </span>
      </div>

      {/* Mobile: marketplace icon/button + language toggle. Desktop (hidden lg:flex): full nav. */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 lg:hidden">
        <Link
          href="/marketplace"
          prefetch={true}
          className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border bg-white px-2 sm:px-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs active:scale-95 shrink-0"
          style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          title={t("land.nav.marketplace")}
          aria-label={t("land.nav.marketplace")}
        >
          <Store size={15} className="text-[#5C3A16] shrink-0" />
          <span className="hidden min-[420px]:inline">{t("land.nav.marketplace")}</span>
        </Link>

        <button
          type="button"
          onClick={() => cycleLanguage()}
          className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-lg border bg-white px-2 sm:px-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs shrink-0 cursor-pointer active:scale-95"
          style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          aria-label={t("language")}
        >
          <AppIcon name="language" size={15} ariaLabel="" />
          <span>{t("lang.toggle")}</span>
        </button>
      </div>


      <nav
        aria-label={t("app.name")}
        className="hidden items-center gap-3 lg:flex"
      >
        <Link href="/marketplace" prefetch={true} className="nav-link !border-0 active:scale-95 transition-all">
          <Store size={17} className=" text-[#5C3A16]" />
          {t("land.nav.marketplace")}
        </Link>
        {/* Language change button */}
        <button
          type="button"
          onClick={() => cycleLanguage()}
          className="nav-link !font-semibold active:scale-95 transition-all cursor-pointer"
          aria-label={t("language")}
        >
          <AppIcon name="language" size={16} ariaLabel="" />
          {t("lang.toggle")}
        </button>

        {mounted && user ? (
          <button type="button" onClick={logout} className="nav-link active:scale-95 transition-all cursor-pointer">
            {t("logout")}
          </button>
        ) : (
          <>
            <Link href="/login" prefetch={true} className="nav-link active:scale-95 transition-all">
              {t("land.nav.login")}
            </Link>
            <Link href="/register" prefetch={true} className="nav-link border !font-semibold !py-1 !px-5 !text-[14px] active:scale-95 transition-all">
              {t("land.nav.register")}
            </Link>
          </>
        )}
      </nav>
    </>
  );

  const heroCopy = (
    <section className="animate-fade-in pt-8 lg:pt-0">
      <h1 className="display">{t("land.title")}</h1>
      <p className="body-text mt-3 lg:mt-5 lg:max-w-[46ch]">{t("land.sub")}</p>

      {/* Desktop-only quiet trust row under the sub-copy */}
      <ul className="mt-6 hidden flex-wrap gap-2 md:flex" aria-label={t("trust.blockchain")}>
        {(
          [
            ["verify", "trust.blockchain"],
            ["iot", "trust.iot"],
            ["ai", "trust.ai"],
            ["scan", "trust.qr"],
          ] as [IconKey, string][]
        ).map(([icon, key]) => (
          <li
            key={key}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-md border px-3 text-[14px] font-medium"
            style={{ borderColor: "var(--line)", color: "var(--ink-soft)" }}
          >
            <AppIcon name={icon} size={16} ariaLabel="" />
            {t(key)}
          </li>
        ))}
      </ul>
    </section>
  );

  const scanCard = (
    <section
      className="card mt-8 lg:mt-0 !p-6 sm:!p-7 !rounded-3xl !border-gray-200/90 !bg-white shadow-xs"
      aria-label={t("land.cta.scan")}
    >
      <div className="flex flex-col items-center text-center">
        <span
          className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 border border-amber-200 text-amber-700 shadow-2xs"
          aria-hidden
        >
          <AppIcon name="verify" size={24} ariaLabel="" />
        </span>
        <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-[family-name:var(--font-outfit)]">
          {t("land.tile.verify")}
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1.5 max-w-xs leading-relaxed">
          {language === "hi"
            ? "किसी भी शहद की बोतल की प्रामाणिकता, लैब टेस्ट और छत्ते का इतिहास तुरंत जांचें।"
            : "Verify authenticity, LAB reports, and hive harvest history on the public ledger."}
        </p>
      </div>

      {/* Batch ID Input Form */}
      <form onSubmit={handleTraceSubmit} className="mt-4 w-full">
        <div className="relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            value={batchInput.toUpperCase()}
            onChange={(e) => setBatchInput(e.target.value)}
            placeholder={
              language === "hi"
                ? "बैच नंबर लिखें (उदा. HC-2026-350525)"
                : "Enter Batch ID (e.g. HC-2026-350525)"
            }
            className="w-full pl-10 pr-28 py-3 bg-stone-50/70 hover:bg-white focus:bg-white border-2 border-amber-200/90 rounded-2xl text-xs sm:text-sm font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-amber-500 shadow-xs transition-all"
          />
          <button
            type="submit"
            disabled={!batchInput.trim()}
            className="absolute right-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-40 disabled:pointer-events-none text-amber-950 text-xs font-bold flex items-center gap-1 transition-all border border-amber-300/80 cursor-pointer shadow-2xs active:scale-95"
            title={language === "hi" ? "ट्रेस हनी" : "Trace Honey"}
          >
            <span>{language === "hi" ? "ट्रेस हनी" : "Trace Honey"}</span>
          </button>
        </div>
      </form>

      {/* Small text button below it: Scan with camera instead */}
      <div className="mt-3 flex items-center justify-center">
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline decoration-amber-400 underline-offset-4 hover:decoration-amber-700 transition-colors cursor-pointer py-1 px-2 rounded-lg hover:bg-amber-50/80 active:scale-95"
        >
          <AppIcon name="scan" size={15} ariaLabel="" />
          <span>
            {language === "hi"
              ? "इसके बजाय कैमरे से स्कैन करें"
              : "Scan with camera instead"}
          </span>
        </button>
      </div>
    </section>
  );

  const entryTiles = (
    <section className="mt-14 flex flex-col lg:flex-row gap-4 animate-fade-in" aria-label="Explore HoneyChain">
      {(
        [
          [
            "login",
            "/login",
            language === "hi" ? "पोर्टल लॉगिन" : "Portal Login",
            language === "hi"
              ? "मधुमक्खी पालक, प्रोसेसर, लैब व एडमिन डैशबोर्ड"
              : "Beekeeper, processor, lab & admin dashboard",
            language === "hi" ? "लॉग इन करें" : "Go to Login",
          ],
          [
            "store",
            "/marketplace",
            language === "hi" ? "शहद बाज़ार" : "Marketplace",
            language === "hi"
              ? "छत्ते से बोतल तक — हर कदम दर्ज"
              : "Hive to bottle — every step recorded",
            language === "hi" ? "शहद बाज़ार खोलें" : "Explore Marketplace",
          ],
        ] as [IconKey, string, string, string, string][]
      ).map(([icon, href, title, sub, actionText]) => (
        <Link
          key={href + title}
          href={href}
          className="card card-interactive flex-1 p-5 sm:p-6 group flex flex-col justify-between hover:border-amber-400 hover:shadow-md transition-all duration-200 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <span
                className="flex h-12 w-12 items-center justify-center border transition-all duration-200 group-hover:border-amber-400 group-hover:bg-amber-50/70 group-hover:scale-105"
                style={{ borderColor: "var(--line-strong)", borderRadius: "var(--radius-full)" }}
                aria-hidden
              >
                <AppIcon name={icon} size={24} ariaLabel="" />
              </span>
              <span className="text-gray-400 group-hover:text-amber-600 transition-all duration-200 group-hover:translate-x-1">
                <ArrowRight size={20} />
              </span>
            </div>
            <span className="block text-[19px] font-semibold text-gray-900 group-hover:text-amber-900 transition-colors">
              {title}
            </span>
            <span className="mt-1.5 block text-[14px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              {sub}
            </span>
          </div>

          <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs sm:text-sm font-semibold text-amber-800/90 group-hover:text-amber-900">
            <span>{actionText}</span>
            <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1 text-amber-700" />
          </div>
        </Link>
      ))}
    </section>
  );

  const journey = (
    <section className="mt-10 lg:mt-20" aria-label={t("verdict.journey.title")}>
      <h2 className="heading-3 journey-title">{t("verdict.journey.title")}</h2>
      <ol className="journey-strip mt-4 lg:mt-6">
        {JOURNEY.map((step) => (
          <li key={step.key} className="journey-step flex min-w-0 flex-1 flex-col items-center gap-2 text-center">
            <span
              className="journey-circle flex h-12 w-12 items-center justify-center border lg:h-14 lg:w-14"
              style={{
                borderColor: "var(--line-strong)",
                borderRadius: "var(--radius-full)",
                color: "var(--ink)",
              }}
              aria-hidden
            >
              <AppIcon name={step.icon} size={22} ariaLabel="" />
            </span>
            <span
              className="text-[12px] font-medium leading-tight lg:max-w-[14ch] lg:text-[14px]"
              style={{ color: "var(--ink-soft)" }}
            >
              {t(step.key)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );

  return (
    <main className="min-h-[100dvh] w-full flex flex-col justify-between">
      <div className="flex-1">
        {/* home page */}
        <div className="max-w-[480px] flex flex-col m-auto md:max-w-[none] px-3 sm:px-4 md:px-8 pb-12 md:pb-16 ">

          <header
            className="mx-auto flex w-full max-w-[1200px] items-center justify-between border-b py-2.5 sm:py-3 md:py-4 gap-2"
            style={{ borderColor: "var(--line)" }}
          >
            {header}
          </header>
          <div className="mx-auto w-full max-w-[1200px] ">
            {/* Hero: copy left, scan card right */}
            <div className="flex flex-col items-center md:gap-16 md:pt-20 md:flex-row">
              <div className="md:flex-[1.15]">{heroCopy}</div>
              <div className="w-full md:flex-[0.85]">{scanCard}</div>
            </div>

            {!mounted || (isLoading && !user) ? (
              <section className="mt-8 space-y-2 opacity-50" aria-hidden="true">
                <div className="h-12 w-full rounded-2xl bg-amber-500/20 animate-pulse" />
                <div className="h-9 w-full rounded-xl bg-amber-900/5 animate-pulse" />
              </section>
            ) : user ? (
              <section className="mt-8 animate-fade-in">
                <Link href={dashboardFor(user.role)} className="btn-primary w-full">
                  <AppIcon
                    name={user.role?.toUpperCase() === "BEEKEEPER" ? "hives" : "home"}
                    size={24}
                    ariaLabel=""
                  />
                  {user.role?.toUpperCase() === "BEEKEEPER"
                    ? t("land.tile.beekeeperSub")
                    : t("land.tile.dashboardSub")}
                </Link>
                <button onClick={logout} className="btn-ghost mt-2 w-full text-[14px]">
                  <AppIcon name="logout" size={20} ariaLabel="" />
                  {t("logout")}
                </button>
              </section>
            ) : (
              entryTiles
            )}

            {journey}
          </div>
        </div>
      </div>

      {/* Screen Bottom Full-Width Footer */}
      <Footer />

      {/* ── Live Camera QR Scanner Modal ── */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-amber-300/80 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-amber-500/10 text-amber-800 flex items-center justify-center border border-amber-500/20 shadow-xs">
                  <AppIcon name="scan" size={20} ariaLabel="" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                    {language === "hi" ? "बोतल QR कोड स्कैन करें" : "Scan Honey Bottle QR"}
                  </h3>
                  <p className="text-[11px] text-gray-500">
                    {language === "hi"
                      ? "शहद की बोतल पर लगा QR कोड कैमरे के सामने लाएं"
                      : "Point camera at honey bottle QR or upload code"}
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
                onScanSuccess={(scannedBatchId) => {
                  setScannerOpen(false);
                  let id = scannedBatchId.trim();
                  if (id.includes("/trace/")) {
                    id = id.split("/trace/")[1].split("?")[0].split("#")[0];
                  } else if (id.includes("/verify/")) {
                    id = id.split("/verify/")[1].split("?")[0].split("#")[0];
                  }
                  router.push(`/trace/${encodeURIComponent(id)}`);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
