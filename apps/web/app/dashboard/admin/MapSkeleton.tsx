"use client";

import React from "react";

const INDIA_PATH =
  "M199.2 55.2L211.2 54L213.1 50.7L223.6 47.9L224.8 45.9L234.5 45.7L236.5 48L238.7 47.6L241.4 52.4L246.7 53L248 56.4L250.6 53.5L254.7 55.7L252.1 58.1L251.1 65.1L248.2 70.1L243.9 70.8L242.2 74.7L237.9 74.5L239.2 79.1L235.1 83.8L225.6 84L229.3 90.8L225.5 91.6L226.4 95.4L229.5 98.9L235.5 99.4L234.1 102.8L238.1 107.4L237.8 109.3L227.1 115.5L223.9 113.5L222.7 109L216 111.8L223.3 122.3L221.9 126.1L224.6 129.6L222.3 131.5L223.4 135.1L225.5 135.7L229.7 132.6L235.8 140.7L239.3 142.3L244 141.6L251.2 145.7L251 149.2L266.5 155.6L253.8 165.1L254.6 167.9L251.4 171.6L252.4 175.4L249.6 177.4L248 182.6L256.6 188L256.4 185.9L258.1 185.6L270.1 191.9L272.2 195.8L274.4 195.5L283 201.4L286.3 200.1L293.7 204.8L298.5 204.1L299.5 208.2L307.8 209.1L310.6 211.4L312.3 208.6L320.8 211.2L320.4 209.3L326.1 207.9L328.9 210.4L335.5 211.6L335.7 216.9L342 218.7L343 220.6L345.9 220.3L346.6 222.4L354.5 220.2L358.8 226.1L361.9 224.3L368 225.1L375.8 228.8L382 225.7L382.9 228.5L387.5 230.2L397.8 227.8L400.6 230L403.6 222.6L402.6 218.1L399.8 215.5L403.7 202.7L402.3 200.3L412.1 196.4L416.9 200.7L414.8 207.2L417.5 212.2L414.4 215L416.8 216L416.8 218.8L421.6 221.3L426.2 220.5L435.4 223.5L446.2 219.6L451.9 222.2L470.5 221.5L474.3 219.4L477.5 220.7L478.9 218.5L477.2 214.6L478.9 212.3L476.8 208.7L468.7 207.2L469.7 203.4L475 204L481.3 200.8L485.6 202.3L490.5 199.2L489.5 196L494.2 194.8L500.7 188.1L515.3 183.5L521.7 179.2L521 176.5L527.7 173.6L530.4 176.3L539.1 178.1L554.2 172.2L559.1 175.9L556.9 178.6L559.6 177.3L565.4 184.6L561.1 188.7L563.1 190.1L562.9 188.2L567 187L571 191.9L575.3 191.9L579.2 194.7L578.5 197.2L580 198.4L579.3 201.1L577.5 200.4L570.3 206.4L575.1 216L570.2 214.4L566.8 210.7L558.9 212.2L542.3 223.6L537.4 224.8L535.3 228.3L537.5 235.8L534.4 238.8L534.9 241.9L527.2 248.5L526.2 252.2L529 253.6L529.1 255.6L522.6 266L517.9 278.2L510.1 275.2L505.3 276.3L502.2 273.6L504.1 281.3L503.2 291.7L501.2 294.3L498.3 293.6L497.6 300.7L499.7 308.6L496.8 309.7L495.9 313.8L494 314.7L490 310.6L488.1 313.4L482 280.8L477.5 282.1L475.7 280.5L476.1 285L472 289L473.4 292.6L469.5 295.5L465.5 289.1L464.4 292.9L460.5 282.4L464.9 273.2L468.7 273.9L470 271L472 272.6L471.8 270.8L474.8 272.6L475.4 268.7L481 265.3L481.2 258.1L486.1 258.5L484.8 255.6L477.8 252.5L446.5 253.3L435.2 250.5L436.1 238.1L432.3 232.5L430.1 237.4L426.1 236.8L422.2 234.4L420.6 229.4L417.5 229.1L420.1 232.2L412.8 231.9L414.3 230.8L413.2 229L407.6 225.2L406.5 228L409 228.1L409.9 230.2L403.4 234.1L402 240.2L405.2 240.8L410.4 246.3L415.3 246.1L416.2 249.2L419.3 250.8L417.5 252.9L408.7 252.3L407.7 257L405.8 258.6L402.7 257.3L400.2 262.4L406.4 268L414.1 269.9L414.6 275.4L411.1 277.9L410.8 282.2L415.3 284.8L413.9 289.6L419 290.3L416.4 295.1L418.6 297.4L418 302.6L420.9 310.5L419 315.4L420.9 320.7L418.4 321L416.1 317.9L416.3 320.8L413.7 319.6L414.6 312.6L412.2 312.2L410.7 317L410 314.7L408.9 315.6L408.6 321L408.2 319.1L407.5 321.2L407.7 319.2L405.4 318.9L404.8 322L403.1 314.6L404.2 311.4L400.6 309.4L403.5 311.8L396.9 318.8L382.6 322.5L378.9 326.7L377.6 330.1L380.4 336.2L378.3 336.8L382 338.2L375.8 341.7L376.6 345.5L374.6 346.3L376.7 345.6L371.7 348.4L369.8 351.9L367.8 352.1L368.9 352.7L353.6 357.4L340.8 365.7L325.6 384.4L315.2 389.9L308.3 398.1L290.9 408.7L289.9 411.7L291.9 412.4L291.5 409.7L292.2 411.5L291.1 416.8L290 415.3L290.8 417.7L279.7 422.6L271.7 422.8L264.6 434.1L259.4 430.8L251.8 434.9L247.7 447.3L250.4 456.4L249.2 465.6L253.4 480.6L249.7 496.3L244.4 504.2L242.1 511.5L244.4 537.7L236.4 536.8L232.9 538.8L232.6 542.6L225.8 553.2L227.1 556.2L231.2 557.2L213.5 562.3L209.7 574.6L199.9 580.3L190.2 575.6L180.7 564.7L183 563.3L180.3 563.5L176.4 554.2L175.3 542.8L174.8 543.9L168.3 527.9L167.5 521.9L160.2 509.5L154.5 504.4L147.7 489.2L145.1 479.4L145.6 473.9L140 461.6L141.6 462.2L137.2 453.2L133.6 451.6L134.9 450.7L130.2 446.1L129.9 441.5L127.8 440.1L129.7 439.8L121.6 427.5L119.7 421.6L121.3 420.7L119.8 421L118.6 418.3L121.1 419L118.9 417.3L120.3 417.2L118.5 414.3L119 410L116.3 403.7L118.1 404L115.9 401.6L116.5 398.2L111.5 386.1L111.8 384.9L114.4 387.4L114.3 384.2L113.1 385.1L111 383.2L111 380.2L112.7 381.3L109.9 376.9L111.5 374.4L112.6 376.4L110.9 373.3L113.8 370.8L112.4 367.8L109 373.2L108.4 365.9L111 365.6L107.8 362.4L110.5 361L107.3 360.7L106 355.1L110.5 342.3L109.8 337.9L111.3 337.4L109.4 336.8L108.5 334.3L109.8 333.8L107.9 333.8L107.4 331.8L109.7 332.1L107 330.9L108.4 329.6L105.7 331.1L105.7 328.9L107.6 329L105.1 326.8L107.9 324.3L105.8 324.1L107 322.6L111.2 319.9L103.8 320L105.3 315.5L107.8 314.3L103.2 314.7L104.8 309.6L110.9 308.7L103.6 307.8L101.4 309.6L99.8 307.7L96.9 314.5L98.4 317L96.8 317.1L99.3 320.8L95.6 329L83.2 335.1L70.7 338.6L58.4 331.9L34.8 307.8L37.3 304.4L36.7 305.9L39.7 305.8L40.2 308.7L45.3 307.2L45.7 305.5L48.6 307.2L50 304.5L51.4 305.9L54.5 303.3L57.9 303.3L63.5 294.8L61.5 295.8L59.4 293.4L59.3 295.4L51.1 297.1L49.2 299.4L44.5 298.7L43 296.7L39.8 297.6L29.4 291.6L28.1 290.2L29.5 288.4L25.1 284.8L26.3 281.9L32.1 277.8L25.9 280.3L25.3 278.7L24 283L20.2 282.8L23.4 280.1L20.5 280.6L23.5 276L31.3 275.6L32.2 269.3L33.3 271.2L34.9 269.5L36.2 271L47.5 269.8L50 272L55.7 272L57.5 269.5L66.2 267.2L66.1 270.4L68.2 271.1L76.5 267.6L74.3 266.8L74.2 263.7L76.1 262.2L72.1 253.1L68 248.6L68 243L60.8 242.7L57.2 238.3L58.5 226.4L51.2 225.5L45.6 222.3L47.4 214.1L62.3 198.4L66.5 198.5L69.3 203.6L71.7 204.3L91.6 199.2L101.2 183.6L111.6 179L120.3 161.4L131 156.8L130.5 151.2L145.1 139.8L141.6 138.1L144.3 132.5L141.3 127.2L143.4 124.1L148.6 121L155.5 120.3L158.1 117.4L152.4 112.8L145.1 112.7L145.3 105.9L144 107.5L139.3 107.3L124.8 101.1L124 85.7L120.5 76.8L121 73.6L125.2 72.9L126.9 68.9L132.4 66.9L134.3 62.3L127.3 60.3L125.9 58.2L127.7 54.6L120.3 54.3L119 51.8L114.9 50.5L115.9 48.1L104.6 48.3L104 40.9L111.9 36.3L113.8 32L128.6 31.8L129.1 30.4L125.1 27.9L132.7 29.4L139.9 26.1L142.6 26.8L145.3 24.3L149.1 27.4L151.6 25.7L159 27L159.8 31.4L163.1 30.4L167.2 32.2L170.7 37L183.9 42.3L186.2 48.1L198.3 52.1L199.2 55.2ZM512 596.3L514 600.8L511.8 605.7L508.4 598.5L512 596.3ZM509.9 592.9L508.6 596.2L508.2 593.9L509.9 592.9ZM503 581.4L504.6 584.3L502.4 584L503 581.4ZM506.7 581.3L507.1 583.1L506.7 581.3ZM507.3 579.6L507.5 580.8L507.3 579.6ZM506.1 577.3L505.4 581.6L504.7 578.3L506.1 577.3ZM500.7 577.3L500.7 577.3ZM113.8 576.5L113.8 576.5ZM498.3 575L499.7 577.9L497.7 576.8L498.3 575ZM497.3 573.6L497.3 573.6ZM507.8 571.7L507.9 573.6L507.8 571.7ZM491.6 557.9L492.5 560.1L490.8 560.3L491.6 557.9ZM98.9 542.9L98.9 542.9ZM125.1 542.1L125.1 542.1ZM125.3 541L125.3 541ZM105.2 532.8L105.2 532.8ZM103.6 528.4L103.6 528.4ZM125.6 527.9L125.6 527.9ZM97.3 526.6L97.3 526.6ZM487.2 526.6L487.7 532.6L484.2 533.4L484 528.3L487.2 526.6ZM99 525.6L99 525.6ZM107.3 522.2L107.3 522.2ZM108.4 520.7L109.1 519.3L108.4 520.7ZM490.1 519.8L490.1 519.8ZM490.5 518.5L490.5 518.5ZM112.7 514.8L112.7 514.8ZM489.3 514.9L490.1 517.3L488.4 517.8L489.3 514.9ZM487.5 514.1L487.5 514.1ZM488.5 513.7L488.5 513.7ZM488.2 514.1L488.2 514.1ZM488.5 513.2L488.5 513.2ZM481.1 513.1L482 514.4L481.1 513.1ZM487.1 512.7L487.1 512.7ZM97.2 513L97.2 513ZM106.8 511.3L106.8 511.3ZM496.3 508.1L496.3 508.1ZM491.3 505.8L491.3 505.8ZM495.3 504.5L496.7 507.5L495.3 504.5ZM495.9 503.2L495.9 503.2ZM495.3 502.4L495.3 502.4ZM496.4 502.4L496.8 504.3L496.4 502.4ZM497.3 501.2L497.5 503.4L497.3 501.2ZM494.7 501.5L494.7 501.5ZM490.2 500.8L490.3 504.2L491.8 504.2L490.5 506.7L492 507.1L489.7 511.9L491.2 511.8L490.5 515.1L486.6 508.2L487.5 506.4L488.4 508.1L490.2 500.8ZM490.8 501.2L490.8 501.2ZM494.2 500.5L494.2 500.5ZM498 500.6L498 500.6ZM512.3 499.8L512.3 499.8ZM490.4 499.5L490.4 499.5ZM494.8 499.9L494.8 499.9ZM492.5 499.4L493.6 501.3L491.2 503.8L492.5 499.4ZM493.4 497.4L493.4 497.4ZM495.2 497.3L494.7 498.4L495.2 497.3ZM490.5 489.4L490.7 491.4L490.5 489.4ZM490.8 488.7L490.8 488.7ZM494.1 487.7L495.6 495.2L494.4 497.2L492.2 496.4L493.3 499.2L490.7 499.4L490.8 489.3L494.1 487.7ZM490.3 486.3L489.7 490.2L490.3 486.3ZM496.1 486.2L495.2 487.2L496.1 486.2ZM494.6 485.5L494.6 485.5ZM490.4 484.1L490.4 484.1ZM520.6 477.5L520.6 477.5ZM496.7 475.6L497.6 479.7L495.1 479.5L497.2 480.9L496.5 485L494 484.4L494.7 486.8L492.3 488L493.1 478.2L496.7 475.6ZM496.4 473.2L496.4 473.2ZM403.7 321.8L403.7 321.8ZM410.2 322L410.2 322ZM416.2 321.3L417.3 321.8L416.2 321.3ZM410.6 320.7L410.6 320.7ZM405.9 319.2L406.2 321L405.9 319.2ZM413.9 320L415.3 321.4L413.6 321.4L413.9 320ZM404.1 319.9L404.1 321.3L404.1 319.9ZM410.7 318.8L411.1 320.7L410.7 318.8ZM410.5 317.2L409.8 318.7L410.5 317.2ZM411.5 316.5L411.5 316.5ZM403.3 317.7L402.9 320.6L400.8 320.3L402.5 316L403.3 317.7ZM412.4 315.2L412.3 317.6L412.4 315.2ZM412.7 313.2L412.1 314.5L412.7 313.2ZM401.4 315.1L402.4 313.2L401.4 315.1ZM20.1 280.4L20.1 280.4ZM23.1 276.6L23.1 276.6Z";

// Projected cluster locations across India
const CLUSTER_BEACONS = [
  { name: "Kashmir", x: 149, y: 86.1, color: "#f59e0b", size: 5 },
  { name: "Himachal", x: 192.6, y: 139.2, color: "#f59e0b", size: 5 },
  { name: "Uttarakhand", x: 236.3, y: 172, color: "#f59e0b", size: 5 },
  { name: "Haryana/Delhi", x: 189.6, y: 179.6, color: "#10b981", size: 6, ping: true },
  { name: "Rajasthan", x: 182.3, y: 207.2, color: "#f59e0b", size: 5 },
  { name: "Bihar", x: 349.5, y: 234.6, color: "#f59e0b", size: 5 },
  { name: "Bengal / Sundarbans", x: 407.7, y: 311, color: "#f59e0b", size: 5 },
  { name: "Madhya Pradesh", x: 221, y: 294.9, color: "#10b981", size: 6, ping: true },
  { name: "Maharashtra", x: 129.1, y: 380.3, color: "#f59e0b", size: 5 },
  { name: "Jharkhand", x: 348.5, y: 287.8, color: "#f59e0b", size: 5 },
];

export default function MapSkeleton({
  isHindi = false,
  className = "",
}: {
  isHindi?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`h-[400px] w-full rounded-xl overflow-hidden relative border border-slate-200/80 bg-slate-50 shadow-xs flex items-center justify-center select-none ${className}`}
    >
      {/* Subtle map coordinate grid background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(203, 213, 225, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 213, 225, 0.4) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Fake Leaflet Zoom Buttons Skeleton */}
      <div className="absolute top-3 left-3 flex flex-col shadow-xs rounded-lg overflow-hidden border border-slate-200 bg-white/90 backdrop-blur-xs z-10 pointer-events-none">
        <div className="w-7 h-7 flex items-center justify-center font-bold text-slate-400 text-sm border-b border-slate-200">
          +
        </div>
        <div className="w-7 h-7 flex items-center justify-center font-bold text-slate-400 text-sm">
          &minus;
        </div>
      </div>

      {/* Fake Map Legend Skeleton */}
      <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow-xs border border-slate-200 text-xs flex items-center gap-3 pointer-events-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
          <span className="text-slate-600 font-medium">Optimal (&ge;85%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse inline-block" />
          <span className="text-slate-600 font-medium">Attention (&lt;85%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-amber-600 inline-block" />
          <span className="text-slate-600 font-medium">India Boundary</span>
        </div>
      </div>

      {/* India Map SVG with Animated Moving Shimmer Gradient */}
      <svg
        viewBox="0 0 600 630"
        className="w-full h-[370px] max-h-full z-0 filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.04)]"
      >
        <defs>
          {/* ClipPath matching the exact Survey of India boundary */}
          <clipPath id="indiaMapBoundaryClip">
            <path d={INDIA_PATH} />
          </clipPath>

          {/* Smooth animated moving shimmer gradient */}
          <linearGradient id="indiaMapMovingShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="25%" stopColor="#cbd5e1" />
            <stop offset="42%" stopColor="#fef3c7" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#fde68a" stopOpacity="1" />
            <stop offset="58%" stopColor="#fef3c7" stopOpacity="0.85" />
            <stop offset="75%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#e2e8f0" />
            <animate
              attributeName="x1"
              from="-150%"
              to="150%"
              dur="2.2s"
              repeatCount="indefinite"
            />
            <animate
              attributeName="x2"
              from="-50%"
              to="250%"
              dur="2.2s"
              repeatCount="indefinite"
            />
          </linearGradient>
        </defs>

        {/* Base filled India silhouette with the sweeping animated gradient */}
        <g clipPath="url(#indiaMapBoundaryClip)">
          <rect x="0" y="0" width="600" height="630" fill="url(#indiaMapMovingShimmer)" />
        </g>

        {/* Official India boundary stroke */}
        <path
          d={INDIA_PATH}
          fill="none"
          stroke="#d97706"
          strokeWidth="1.8"
          strokeOpacity="0.8"
        />

        {/* Pulsing Beacons across Beekeeping Clusters */}
        {CLUSTER_BEACONS.map((beacon, idx) => (
          <g key={idx} className="animate-pulse" style={{ animationDuration: `${1.8 + (idx % 3) * 0.4}s` }}>
            {beacon.ping && (
              <circle
                cx={beacon.x}
                cy={beacon.y}
                r={beacon.size * 2}
                fill="none"
                stroke={beacon.color}
                strokeWidth="1.5"
                opacity="0.5"
              />
            )}
            <circle
              cx={beacon.x}
              cy={beacon.y}
              r={beacon.size}
              fill={beacon.color}
              opacity="0.9"
            />
          </g>
        ))}
      </svg>

      {/* Floating Status Pill */}
      <div className="absolute bottom-4 bg-white/95 backdrop-blur-md px-4 py-2 rounded-full border border-amber-200/80 shadow-md flex items-center gap-2.5 z-10">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500" />
        </span>
        <span className="text-xs font-semibold text-amber-900 tracking-tight">
          {isHindi
            ? "भू-स्थानिक क्लस्टर मानचित्र लोड हो रहा है..."
            : "Synchronizing Geospatial Cluster Map..."}
        </span>
      </div>
    </div>
  );
}
