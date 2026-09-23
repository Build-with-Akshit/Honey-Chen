"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export default function RouteTracker() {
  const pathname = usePathname();
  const prevRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;

    try {
      sessionStorage.setItem("honeychain_last_page", pathname);
      if (pathname.startsWith("/dashboard")) {
        sessionStorage.setItem("honeychain_last_dashboard", pathname);
      }
    } catch {
      // Ignore storage errors (private browsing / disabled cookies)
    }

    prevRef.current = pathname;
  }, [pathname]);

  return null;
}
