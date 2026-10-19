"use client";

import { useEffect, useRef } from "react";

/**
 * HoneyChain — Page-Visibility Aware Adaptive Polling Hook
 *
 * Guarantees zero unnecessary Supabase/PostgreSQL egress when a browser tab
 * is hidden or minimized, and immediately synchronizes the latest snapshot
 * the moment the user focuses or returns to the tab.
 *
 * Key guarantees:
 *  1. Polling strictly pauses when document.visibilityState === "hidden".
 *  2. Immediate fresh execution upon returning to tab (no interval delay).
 *  3. In-flight request serialization (avoids network race-conditions).
 *  4. Robust unmount / disposed cleanup.
 */
export function useVisibilityPolling(
  refresh: (isResume?: boolean) => Promise<unknown> | unknown,
  intervalMs: number,
  enabled: boolean = true
) {
  const refreshRef = useRef(refresh);

  // Always retain latest callback reference without tearing down the timer on every re-render
  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    let inFlight = false;
    let rerunAfterFlight = false;
    let disposed = false;

    async function run(queueIfBusy = false, isResume = false) {
      if (
        disposed ||
        (typeof document !== "undefined" && document.visibilityState !== "visible")
      ) {
        return;
      }

      if (inFlight) {
        if (queueIfBusy) rerunAfterFlight = true;
        return;
      }

      inFlight = true;

      try {
        await refreshRef.current(isResume);
      } catch (error) {
        console.warn("[useVisibilityPolling] background-aware refresh error:", error);
      } finally {
        inFlight = false;

        // If the tab became visible while a prior request was in-flight,
        // re-run once immediately so the user always sees fresh data.
        if (
          rerunAfterFlight &&
          !disposed &&
          typeof document !== "undefined" &&
          document.visibilityState === "visible"
        ) {
          rerunAfterFlight = false;
          void run(false, true);
        } else if (typeof document !== "undefined" && document.visibilityState !== "visible") {
          rerunAfterFlight = false;
        }
      }
    }

    function stopPolling() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startPolling(isResume = false) {
      if (
        (typeof document !== "undefined" && document.visibilityState !== "visible") ||
        timer !== null
      ) {
        return;
      }

      // Immediate refresh on mount or visibility resumption
      void run(true, isResume);

      timer = setInterval(() => {
        void run(false, false);
      }, intervalMs);
    }

    function handleVisibilityChange() {
      if (typeof document === "undefined") return;
      if (document.visibilityState === "hidden") {
        stopPolling();
      } else {
        stopPolling();
        startPolling(true);
      }
    }

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("focus", handleVisibilityChange);
    }

    startPolling(false);

    return () => {
      disposed = true;
      stopPolling();

      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("focus", handleVisibilityChange);
      }
    };
  }, [intervalMs, enabled]);
}
