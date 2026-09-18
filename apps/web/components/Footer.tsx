"use client";

import { Heart } from "lucide-react";

interface FooterProps {
  className?: string;
  isBeekeeper?: boolean;
}

export default function Footer({ className = "", isBeekeeper = false }: FooterProps) {
  return (
    <footer
      className={`w-full shrink-0 border-t border-amber-400/40 bg-gradient-to-r from-amber-700 via-orange-600 to-amber-700 text-white py-3.5 px-4 sm:px-6 select-none shadow-md ${
        isBeekeeper ? "mb-16 md:mb-0" : ""
      } ${className}`}
    >
      <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
        <p className="flex items-center justify-center gap-1.5 text-[11px] hidden sm:text-xs text-white sm:block">
          <span className="tracking-widest drop-shadow-xs">Honey Traceability &amp; Biosecurity</span>
          <span className="text-amber-200 hidden sm:inline">·</span>
          <span className="tracking-wider">Crafted with</span>
          <Heart size={13} className="fill-white text-white inline-block mx-0.5 animate-pulse" />
          <span>in India</span>
          <span className="text-sm leading-none ml-0.5">🇮🇳</span>
        </p>
        <p className="text-[10px] sm:text-[11px] font-medium tracking-normal normal-case text-amber-100">
          © {new Date().getFullYear()} HoneyChain · KVIC Honey Mission · All Rights Reserved
        </p>
      </div>
    </footer>
  );
}
