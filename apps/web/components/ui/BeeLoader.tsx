"use client";

import React from "react";

interface BeeLoaderProps {
  fullScreen?: boolean;
  message?: string;
  label?: string;
  className?: string;
}

export default function BeeLoader({
  fullScreen = true,
  message,
  label,
  className = "",
}: BeeLoaderProps) {
  const displayMessage = message || label;
  const containerClasses = fullScreen
    ? "fixed inset-0 z-50 flex items-center justify-center bg-[#FAF5EB]"
    : "min-h-[50vh] w-full flex items-center justify-center bg-transparent";

  return (
    <div
      className={`${containerClasses} ${className}`}
      aria-busy="true"
      aria-label={displayMessage || "Loading"}
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Ambient Glow */}
        <div className="absolute h-36 w-36 rounded-full bg-amber-400/20 blur-2xl pointer-events-none animate-pulse" />

        {/* Animated Bee Illustration */}
        <svg
          viewBox="0 0 160 140"
          className="h-28 w-28 drop-shadow-md relative z-10"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="beeGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="honeyCell" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <clipPath id="beeBodyClip">
              <ellipse cx="78" cy="68" rx="23" ry="17" />
            </clipPath>
          </defs>

          <style>{`
            @keyframes beeFlight {
              0%, 100% { transform: translateY(0px) rotate(0deg); }
              50% { transform: translateY(-8px) rotate(3deg); }
            }
            @keyframes wingFlapLeft {
              0%, 100% { transform: scaleY(1) rotate(-15deg); }
              50% { transform: scaleY(0.35) rotate(10deg); }
            }
            @keyframes wingFlapRight {
              0%, 100% { transform: scaleY(1) rotate(15deg); }
              50% { transform: scaleY(0.35) rotate(-10deg); }
            }
            @keyframes hexGlow {
              0%, 100% { opacity: 0.45; transform: scale(0.96); }
              50% { opacity: 0.95; transform: scale(1.04); }
            }
            @keyframes pollenDrift {
              0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
              50% { opacity: 1; }
              100% { opacity: 0; transform: translate(-14px, 4px) scale(1.2); }
            }
            .bee-avatar {
              animation: beeFlight 2.2s ease-in-out infinite;
              transform-origin: 80px 70px;
            }
            .wing-left {
              animation: wingFlapLeft 0.14s ease-in-out infinite alternate;
              transform-origin: 72px 55px;
            }
            .wing-right {
              animation: wingFlapRight 0.14s ease-in-out infinite alternate;
              transform-origin: 86px 55px;
            }
            .hex-cluster {
              animation: hexGlow 2.4s ease-in-out infinite;
              transform-origin: 80px 85px;
            }
            .pollen-1 { animation: pollenDrift 1.5s ease-out infinite 0.1s; }
            .pollen-2 { animation: pollenDrift 1.5s ease-out infinite 0.6s; }
            .pollen-3 { animation: pollenDrift 1.5s ease-out infinite 1.1s; }
          `}</style>

          {/* Background Honeycomb cluster */}
          <g className="hex-cluster">
            {/* Center Top Hexagon */}
            <polygon
              points="80,60 96,69 96,87 80,96 64,87 64,69"
              fill="url(#honeyCell)"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Bottom Left Hexagon */}
            <polygon
              points="56,92 72,101 72,119 56,128 40,119 40,101"
              fill="url(#honeyCell)"
              stroke="#FCD34D"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Bottom Right Hexagon */}
            <polygon
              points="104,92 120,101 120,119 104,128 88,119 88,101"
              fill="url(#honeyCell)"
              stroke="#FCD34D"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>

          {/* Pollen trail particles */}
          <g>
            <circle cx="48" cy="72" r="2.5" fill="#F59E0B" className="pollen-1" />
            <circle cx="38" cy="77" r="2" fill="#FBBF24" className="pollen-2" />
            <circle cx="30" cy="83" r="1.5" fill="#D97706" className="pollen-3" />
          </g>

          {/* Animated Honeybee */}
          <g className="bee-avatar">
            {/* Wings */}
            <g className="wing-left">
              <ellipse
                cx="72"
                cy="50"
                rx="15"
                ry="9"
                fill="rgba(224, 242, 254, 0.88)"
                stroke="#7DD3FC"
                strokeWidth="1.6"
              />
              <path d="M 64 50 Q 72 47 79 50" stroke="#BAE6FD" strokeWidth="1" fill="none" />
            </g>
            <g className="wing-right">
              <ellipse
                cx="88"
                cy="48"
                rx="16"
                ry="9"
                fill="rgba(224, 242, 254, 0.88)"
                stroke="#7DD3FC"
                strokeWidth="1.6"
              />
              <path d="M 80 48 Q 88 45 96 48" stroke="#BAE6FD" strokeWidth="1" fill="none" />
            </g>

            {/* Stinger */}
            <polygon points="55,68 47,66 47,70" fill="#221406" />

            {/* Body */}
            <ellipse
              cx="78"
              cy="68"
              rx="23"
              ry="17"
              fill="url(#beeGold)"
              stroke="#B45309"
              strokeWidth="2"
            />

            {/* Body Stripes */}
            <g clipPath="url(#beeBodyClip)">
              <rect x="70" y="48" width="8" height="40" fill="#221406" rx="2" />
              <rect x="85" y="48" width="8" height="40" fill="#221406" rx="2" />
            </g>

            {/* Head */}
            <circle
              cx="97"
              cy="68"
              r="13.5"
              fill="url(#beeGold)"
              stroke="#B45309"
              strokeWidth="2"
            />

            {/* Antennae */}
            <path
              d="M 101 56 Q 105 47 113 49"
              stroke="#221406"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="113" cy="49" r="2.2" fill="#221406" />
            <path
              d="M 96 55 Q 98 45 104 46"
              stroke="#221406"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="104" cy="46" r="2.2" fill="#221406" />

            {/* Eye & Catchlight */}
            <circle cx="101" cy="65" r="3.5" fill="#221406" />
            <circle cx="102" cy="64" r="1.2" fill="#FFFFFF" />

            {/* Rosy Cheek */}
            <ellipse cx="98" cy="73" rx="2.5" ry="1.6" fill="#FB7185" opacity="0.65" />

            {/* Smile */}
            <path
              d="M 103 72 Q 106 75 109 72"
              stroke="#221406"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>

        {/* Minimal Honey Pulse Dots */}
        <div className="mt-2 flex items-center justify-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80 animate-bounce [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80 animate-bounce [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500/80 animate-bounce" />
        </div>

        {displayMessage && (
          <p className="mt-3 text-xs font-semibold text-amber-900/70 tracking-wide animate-pulse">
            {displayMessage}
          </p>
        )}
      </div>
    </div>
  );
}
