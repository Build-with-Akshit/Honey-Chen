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

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import Footer from "@/components/Footer";
import { ExternalLink, ArrowRight, Store, Search } from "lucide-react";

/** Journey strip (design.md §5.3 shape language; content.md §4.2 labels). */
const JOURNEY: { icon: IconKey; key: string }[] = [
  { icon: "hives", key: "verdict.journey.step.harvest" },
  { icon: "factory", key: "verdict.journey.step.process" },
  { icon: "lab", key: "verdict.journey.step.lab" },
  { icon: "truck", key: "verdict.journey.step.distribution" },
  { icon: "store", key: "verdict.journey.step.retail" },
];

/** Role → dashboard route (unchanged behavior). */
function dashboardFor(role?: string) {
  if (role === "BEEKEEPER") return "/dashboard/beekeeper";
  if (role === "ADMIN") return "/dashboard/admin";
  return "/dashboard/supply-chain";
}

export default function Home() {
  const { user, isLoading, logout } = useAuth();
  const { language, setLanguage, cycleLanguage, t } = useLanguage();

  const header = (
    <>
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm border border-amber-500/30 bg-amber-500/10">
          <Image
            src="/apple-icon.png"
            alt="HoneyChain Logo"
            width={36}
            height={36}
            className="h-full w-full object-cover"
          />
        </div>
        <span className="text-[17px] font-bold lg:text-[20px]">{t("app.name")}</span>
      </div>

      {/* Mobile: single toggle. Desktop (hidden lg:flex): full nav. */}
      <button
        type="button"
        onClick={() => cycleLanguage()}
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 text-[14px] font-semibold lg:hidden"
        style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
        aria-label={t("language")}
      >
        <AppIcon name="language" size={18} ariaLabel="" />
        {t("lang.toggle")}
      </button>

      <nav
        aria-label={t("app.name")}
        className="hidden items-center gap-1 lg:flex"
      >
        <Link href="/marketplace" className="nav-link">
          {t("land.nav.marketplace")}
        </Link>
        <Link href="/trace" className="nav-link inline-flex items-center gap-1">
          <span>🔍</span>
          <span>{t("land.traceBoard") || "Trace Board"}</span>
        </Link>
        {!isLoading && user ? (
          <>
            <Link href={dashboardFor(user.role)} className="nav-link">
              <AppIcon name="home" size={16} ariaLabel="" />
              {t("land.tile.beekeeper")}
            </Link>
            <button type="button" onClick={logout} className="nav-link">
              {t("logout")}
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="nav-link">
              {t("land.nav.login")}
            </Link>
            <Link href="/register" className="btn-primary !min-h-[44px] !px-5 !text-[14px]">
              {t("land.nav.register")}
            </Link>
          </>
        )}
        <button
          type="button"
          onClick={() => cycleLanguage()}
          className="nav-link !font-semibold"
          aria-label={t("language")}
        >
          <AppIcon name="language" size={16} ariaLabel="" />
          {t("lang.toggle")}
        </button>
      </nav>
    </>
  );

  const heroCopy = (
    <section className="animate-fade-in pt-8 lg:pt-0">
      <h1 className="display">{t("land.title")}</h1>
      <p className="body-text mt-3 lg:mt-5 lg:max-w-[46ch]">{t("land.sub")}</p>

      {/* Desktop-only quiet trust row under the sub-copy */}
      <ul className="mt-6 hidden flex-wrap gap-2 lg:flex" aria-label={t("trust.blockchain")}>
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
    <section className="card mt-8 lg:mt-0 !p-6 sm:!p-8 !border-amber-300/80 !bg-gradient-to-b from-amber-50/60 via-white to-amber-50/40 shadow-sm" aria-label={t("land.cta.scan")}>
      <div className="flex flex-col items-center text-center">
        <span
          className="mb-3 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200/80 border border-amber-400/40 text-amber-800 shadow-xs"
          aria-hidden
        >
          <AppIcon name="verify" size={28} ariaLabel="" />
        </span>
        <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-2">
          <span>🏛️</span>
          <span>{language === "hi" ? "सार्वजनिक ब्लॉकचेन नॉटरी" : "Public Blockchain Notary"}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
          {t("land.tile.verify")}
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-xs leading-relaxed">
          {language === "hi"
            ? "किसी भी शहद की बोतल की प्रामाणिकता, लैब टेस्ट और छत्ते का इतिहास बिना लॉगिन के तुरंत जांचें।"
            : "Verify authenticity, CBRTI lab reports, and hive harvest history on the public ledger."}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 space-y-3">
        {/* Primary CTA: Marketplace */}
        <Link
          href="/marketplace"
          className="group w-full bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 active:scale-[0.98] text-white py-3.5 px-5 rounded-2xl text-sm font-bold transition-all shadow-md hover:shadow-lg shadow-amber-600/25 flex items-center justify-center gap-2.5 text-center cursor-pointer"
        >
          <Store size={18} className="text-amber-100 shrink-0" />
          <span>{language === "hi" ? "प्रमाणित शहद बाज़ार (मार्केटप्लेस)" : "Explore Honey Marketplace"}</span>
          <ArrowRight size={16} className="text-amber-200 transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
        </Link>

        {/* Secondary CTA: Consumer Trace Board */}
        <Link
          href="/trace"
          className="group w-full bg-white hover:bg-amber-50/80 active:scale-[0.98] text-amber-950 border-2 border-amber-300/80 hover:border-amber-400 py-3 px-5 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-2xs flex items-center justify-center gap-2 text-center cursor-pointer"
        >
          <Search size={16} className="text-amber-700 shrink-0" />
          <span>{language === "hi" ? "उपभोक्ता ट्रेस बोर्ड खोलें" : "Open Consumer Trace Board"}</span>
          <ArrowRight size={15} className="text-amber-700/80 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
        </Link>
      </div>

      {/* Trust Pills & Sample Batch Direct Link */}
      <div className="mt-6 pt-4 border-t border-amber-200/70">
        <div className="flex items-center justify-center gap-3 text-[11px] text-gray-500 font-semibold mb-3">
          <span className="flex items-center gap-1 text-emerald-700">
            <span>✓</span> {language === "hi" ? "100% सार्वजनिक" : "100% Public"}
          </span>
          <span className="text-gray-300">•</span>
          <span className="flex items-center gap-1 text-emerald-700">
            <span>✓</span> {language === "hi" ? "कोई लॉगिन नहीं" : "No Login Required"}
          </span>
        </div>

        <div className="p-2.5 bg-amber-100/50 rounded-xl border border-amber-200/80 text-center">
          <span className="text-[11px] text-amber-900 block font-medium">
            {language === "hi" ? "लाइव टेस्ट बैच:" : "Live Demo Batch:"}{" "}
            <Link
              href="/trace/HC-2026-350525"
              className="font-mono font-bold text-amber-800 underline hover:text-amber-950 ml-1"
            >
              HC-2026-350525 ↗
            </Link>
          </span>
        </div>
      </div>
    </section>
  );

  const entryTiles = !isLoading &&
    !user && (
      <>
        {/* Mobile: stacked cards (unchanged) */}
        <section className="mt-6 grid gap-3 lg:hidden">
          <Link href="/login" className="card card-interactive flex min-h-[76px] items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center"
              style={{ background: "var(--page)", borderRadius: "var(--radius-full)" }}
              aria-hidden
            >
              <AppIcon name="hives" size={22} ariaLabel="" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold">{t("land.tile.beekeeper")}</span>
              <span className="block text-[15px]" style={{ color: "var(--ink-soft)" }}>
                {t("land.tile.beekeeperSub")}
              </span>
            </span>
            <AppIcon name="next" size={20} ariaLabel="" className="shrink-0" />
          </Link>
          <Link
            href="/dashboard/beekeeper/ai"
            className="card card-interactive flex min-h-[76px] items-center gap-3"
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center"
              style={{ background: "var(--page)", borderRadius: "var(--radius-full)" }}
              aria-hidden
            >
              <AppIcon name="ai" size={22} ariaLabel="" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold">{t("land.tile.ai")}</span>
              <span className="block text-[15px]" style={{ color: "var(--ink-soft)" }}>
                {t("land.tile.aiSub")}
              </span>
            </span>
            <AppIcon name="next" size={20} ariaLabel="" className="shrink-0" />
          </Link>
        </section>

        {/* Desktop: 3-up tiles */}
        <section className="mt-14 hidden lg:grid lg:grid-cols-3 lg:gap-4">
          {(
            [
              ["hives", "/login", "land.tile.beekeeper", "land.tile.beekeeperSub"],
              ["ai", "/dashboard/beekeeper/ai", "land.tile.ai", "land.tile.aiSub"],
              ["store", "/marketplace", "land.marketplace", "land.sub"],
            ] as [IconKey, string, string, string][]
          ).map(([icon, href, titleKey, subKey]) => (
            <Link key={href + titleKey} href={href} className="card card-interactive p-5">
              <span
                className="mb-4 flex h-12 w-12 items-center justify-center border"
                style={{ borderColor: "var(--line-strong)", borderRadius: "var(--radius-full)" }}
                aria-hidden
              >
                <AppIcon name={icon} size={24} ariaLabel="" />
              </span>
              <span className="block text-[18px] font-semibold">{t(titleKey)}</span>
              <span className="mt-1 block text-[15px]" style={{ color: "var(--ink-soft)" }}>
                {t(subKey)}
              </span>
            </Link>
          ))}
        </section>
      </>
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

  const demoEntry = !isLoading &&
    !user && (
      <section className="mt-8 mb-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-100/40 to-amber-500/10 border border-amber-300/80 shadow-xs">
          <div className="text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200/80 text-amber-900 text-[11px] font-bold uppercase tracking-wider mb-1">
              <span>🛡️</span>
              <span>{language === "hi" ? "उपभोक्ता पारदर्शिता" : "Consumer Transparency"}</span>
            </div>
            <h3 className="text-base font-extrabold text-gray-900">
              {language === "hi" ? "सत्यापित शहद ट्रेस बोर्ड का अनुभव लें" : "Experience the Public Honey Trace Board"}
            </h3>
            <p className="text-xs text-gray-600 mt-0.5 max-w-lg">
              {language === "hi"
                ? "देखें कि ग्राहक शहद के जार पर लगे QR कोड को स्कैन करके किस तरह शुद्धता, परीक्षण और छत्ते के स्रोत की पुष्टि करते हैं।"
                : "See exactly how customers inspect floral origin, lab test certificates, and blockchain-signed hive records."}
            </p>
          </div>
          <Link
            href="/trace/HC-2026-350525"
            target="_blank"
            className="shrink-0 bg-[#D97706] hover:bg-[#B45309] active:scale-[0.98] text-white py-3 px-6 rounded-full text-xs sm:text-sm font-bold transition-all shadow-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="text-base">🔍</span>
            <span>{t("land.viewPassport") || (language === "hi" ? "उपभोक्ता पासपोर्ट देखें" : "View Consumer Passport")}</span>
            <ExternalLink size={15} />
          </Link>
        </div>
      </section>
    );

  return (
    <main className="min-h-[100dvh] w-full flex flex-col justify-between">
      <div className="flex-1">
        {/* ── Mobile shell: the exact column users liked ── */}
        <div className="mx-auto w-full max-w-[480px] px-4 pb-12 lg:hidden">
          <header
            className="flex items-center justify-between py-3"
            style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}
          >
            {header}
          </header>
          {heroCopy}
          {!isLoading && user && (
            <section className="mt-8">
              <Link href={dashboardFor(user.role)} className="btn-primary w-full">
                <AppIcon name="home" size={24} ariaLabel="" />
                {t("land.tile.beekeeperSub")}
              </Link>
              <button onClick={logout} className="btn-ghost mt-2 w-full text-[14px]">
                <AppIcon name="logout" size={20} ariaLabel="" />
                {t("logout")}
              </button>
            </section>
          )}
          {scanCard}
          {entryTiles}
          {journey}
          {demoEntry}
          {isLoading && (
            <div className="mt-8 space-y-3" aria-busy="true">
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-16 w-full" />
            </div>
          )}
        </div>

        {/* ── Desktop composition (lg+) ── */}
        <div className="hidden lg:block">
          <header
            className="mx-auto flex w-full max-w-[1200px] items-center justify-between border-b px-8 py-4"
            style={{ borderColor: "var(--line)" }}
          >
            {header}
          </header>

          <div className="mx-auto w-full max-w-[1200px] px-8 pb-16">
            {/* Hero: copy left, scan card right */}
            <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-16 pt-20">
              {heroCopy}
              <div className="mx-auto w-full max-w-[520px]">{scanCard}</div>
            </div>

            {entryTiles}
            {journey}
            {demoEntry}

            {/* Desktop loading skeleton */}
            {isLoading && (
              <div className="mt-14 grid grid-cols-3 gap-4" aria-busy="true">
                <div className="skeleton h-28 w-full" />
                <div className="skeleton h-28 w-full" />
                <div className="skeleton h-28 w-full" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Screen Bottom Full-Width Footer */}
      <Footer />
    </main>
  );
}
