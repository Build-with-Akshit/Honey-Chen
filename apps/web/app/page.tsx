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
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/context/LanguageContext";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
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
  const { user, isLoading, logout } = useAuth();
  const { language, setLanguage, cycleLanguage, t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
      <div className="flex items-center gap-3 lg:hidden">
        <Link href="/marketplace" className="nav-link !border-0">
          <Store size={17} className=" text-[#5C3A16]" />
          {t("land.nav.marketplace")}
        </Link>

        <button
          type="button"
          onClick={() => cycleLanguage()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border px-3 text-[14px] font-semibold"
          style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          aria-label={t("language")}
        >
          <AppIcon name="language" size={18} ariaLabel="" />
          {t("lang.toggle")}
        </button>
      </div>


      <nav
        aria-label={t("app.name")}
        className="hidden items-center gap-3 lg:flex"
      >
        <Link href="/marketplace" className="nav-link !border-0">
          <Store size={17} className=" text-[#5C3A16]" />
          {t("land.nav.marketplace")}
        </Link>

        <Link href="/trace" className="nav-link !border-0 inline-flex items-center gap-1">
          <span>🔍</span>
          <span>{t("land.traceBoard") || "Trace Board"}</span>
        </Link>
        {/* Language change button */}
        <button
          type="button"
          onClick={() => cycleLanguage()}
          className="nav-link !font-semibold"
          aria-label={t("language")}
        >
          <AppIcon name="language" size={16} ariaLabel="" />
          {t("lang.toggle")}
        </button>

        {!mounted || (isLoading && !user) ? (
          <div className="h-8 w-20 rounded-md bg-stone-200/40 animate-pulse" />
        ) : user ? (
          <button type="button" onClick={logout} className="nav-link">
            {t("logout")}
          </button>
        ) : (
          <>
            <Link href="/login" className="nav-link">
              {t("land.nav.login")}
            </Link>
            <Link href="/register" className="nav-link border !font-semibold !py-1 !px-5 !text-[14px]">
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

      {/* Action Buttons */}
      <div className="mt-4">
        {/*Consumer Trace Board */}
        <Link
          href="/trace"
          className="group w-full bg-white hover:bg-gray-50 active:scale-[0.99] text-gray-800 hover:text-amber-900 border border-gray-200 hover:border-gray-300 py-3 px-5 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
        >
          <Search size={15} className="text-gray-500 group-hover:text-amber-700 shrink-0" />
          <span>{language === "hi" ? "उपभोक्ता ट्रेस बोर्ड खोलें" : "Open Consumer Trace Board"}</span>
          <ArrowRight size={14} className="text-gray-400 group-hover:text-amber-700 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
        </Link>
      </div>
    </section>
  );

  const entryTiles = (
    <section className="mt-14 flex flex-col lg:flex-row gap-4 animate-fade-in" aria-label="Explore HoneyChain">
      {(
        [
          [
            "store",
            "/marketplace",
            "land.marketplace",
            "land.sub",
            language === "hi" ? "शहद बाज़ार खोलें" : "Explore Marketplace",
          ],
          [
            "verify",
            "/trace",
            "land.traceBoard",
            "land.tile.traceBoardSub",
            language === "hi" ? "ट्रेस बोर्ड खोलें" : "Open Trace Board",
          ],
        ] as [IconKey, string, string, string, string][]
      ).map(([icon, href, titleKey, subKey, actionText]) => (
        <Link
          key={href + titleKey}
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
              {t(titleKey)}
            </span>
            <span className="mt-1.5 block text-[14px] leading-relaxed" style={{ color: "var(--ink-soft)" }}>
              {t(subKey)}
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
        <div className="max-w-[480px] flex flex-col m-auto md:max-w-[none] px-4 md:px-8 pb-12 md:pb-16 ">

          <header
            className="mx-auto flex w-full max-w-[1200px] items-center justify-between border-b py-2 md:py-4"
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
    </main>
  );
}
