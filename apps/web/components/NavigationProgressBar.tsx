"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function NavigationProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const trickleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const finishTimerRef = useRef<NodeJS.Timeout | null>(null);
  const failsafeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isNavigatingRef = useRef(false);

  // Clear all pending timers
  const clearTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  };

  const start = () => {
    clearTimers();
    isNavigatingRef.current = true;
    setVisible(true);
    setProgress(25);

    // Smooth realistic trickle algorithm (simulates network progression up to 88%)
    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const diff = 88 - prev;
        const inc = Math.max(1, Math.round(diff * 0.2));
        return Math.min(88, prev + inc);
      });
    }, 180);

    // Hard Failsafe: Never allow loader to stay on screen for > 2.5 seconds
    failsafeTimerRef.current = setTimeout(() => {
      complete();
    }, 2500);
  };

  const complete = () => {
    if (!isNavigatingRef.current && progress === 0) return;
    clearTimers();
    isNavigatingRef.current = false;

    // Flash to 100%
    setProgress(100);

    // Fade out smoothly and reset
    finishTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 250);
  };

  // 1. Complete whenever pathname or query string changes
  useEffect(() => {
    complete();
  }, [pathname, searchParams]);

  // 2. Intercept internal link clicks & history state
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      // Don't trigger if default was prevented
      if (e.defaultPrevented) return;

      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      // Ignore external, special schemes, new tabs, modifier clicks
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:") ||
        target.target === "_blank" ||
        target.hasAttribute("download") ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      // Check if destination is different from current page
      try {
        const dest = new URL(href, window.location.href);
        const current = new URL(window.location.href);

        // Same URL with only hash change or identical route
        if (dest.origin !== current.origin) return;
        if (dest.pathname === current.pathname && dest.search === current.search) {
          return;
        }

        // Legitimate navigation transition
        start();
      } catch {
        // Fallback simple string check
        const targetClean = href.split("#")[0];
        const currentClean = window.location.pathname + window.location.search;
        if (targetClean && targetClean !== currentClean) {
          start();
        }
      }
    };

    const handlePopState = () => {
      // Browser back/forward button
      start();
    };

    document.addEventListener("click", handleClick, { capture: true });
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[999999] pointer-events-none"
      style={{
        height: "3px",
      }}
    >
      <div
        className="h-full"
        style={{
          width: `${progress}%`,
          background: "linear-gradient(90deg, #d97706, #f59e0b, #fbbf24)",
          boxShadow: "0 0 10px rgba(245, 158, 11, 0.7), 0 0 4px rgba(217, 119, 6, 0.5)",
          transition: progress === 100 ? "width 150ms ease-out, opacity 200ms ease-in" : "width 200ms ease-out",
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}

export default function NavigationProgressBar() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressBarInner />
    </Suspense>
  );
}
