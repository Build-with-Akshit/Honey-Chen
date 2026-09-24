"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavigationProgressBar() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // When pathname changes, complete the loader and hide it
  useEffect(() => {
    if (loading) {
      setProgress(100);
      const timer = setTimeout(() => {
        setLoading(false);
        setProgress(0);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  // Global click listener for standard next/link and a tags
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      // Ignore external links, downloads, new tabs, hash-only anchors
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        target.target === "_blank" ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }

      // Check if navigating to a different pathname
      const currentPath = window.location.pathname;
      const targetPath = href.split("?")[0].split("#")[0];

      if (targetPath && targetPath !== currentPath) {
        setLoading(true);
        setProgress(30);

        // Advance to 75% while waiting
        const t1 = setTimeout(() => setProgress(70), 100);
        const t2 = setTimeout(() => setProgress(85), 300);

        // Failsafe in case navigation cancels or gets stuck
        const t3 = setTimeout(() => {
          setLoading(false);
          setProgress(0);
        }, 5000);

        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
          clearTimeout(t3);
        };
      }
    };

    document.addEventListener("click", handleClick, { capture: true });
    return () => document.removeEventListener("click", handleClick, { capture: true });
  }, []);

  if (!loading && progress === 0) return null;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-[99999] pointer-events-none transition-all duration-200 ease-out"
      style={{
        height: "3px",
        width: `${progress}%`,
        background: "linear-gradient(90deg, #d97706, #f59e0b, #fbbf24)",
        boxShadow: "0 0 10px #f59e0b, 0 0 4px #d97706",
        opacity: progress === 100 ? 0 : 1,
      }}
    />
  );
}
