"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { honeyApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { useVisibilityPolling } from "@/hooks/useVisibilityPolling";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  Thermometer,
  Droplets,
  Scale,
  Activity,
  Battery,
  Radio,
  Cpu,
  ChevronDown,
  ChevronUp,
  Clock,
  PlusCircle,
  Volume2,
  Settings2,
  Wifi,
  WifiOff,
  CheckCircle2,
  Power,
  PowerOff,
} from "lucide-react";

interface TelemetryPoint {
  id?: number;
  temperature: number;
  humidity: number;
  weight: number;
  beeActivity: number;
  battery: number;
  rssi: number;
  timestamp: string;
  timeLabel: string;
  tooltipDate: string;
  pointKey: string;
}

interface PacketLog {
  id: number;
  seq: number;
  timestamp: string;
  nodeId: string;
  rssi: number;
  payload: string;
  crc: string;
  status: "OK" | "SYNCED";
}

function parseReadingToPoint(
  r: any,
  idx = 0,
  range: "today" | "7d" | "30d" | "all" = "today"
): TelemetryPoint {
  const temp = r.temperature !== null && r.temperature !== undefined ? Number(r.temperature) : 0;
  const hum = r.humidity !== null && r.humidity !== undefined ? Number(r.humidity) : 0;
  const weight = r.weight !== null && r.weight !== undefined ? Number(r.weight) : 0;
  const act = r.beeActivity !== null && r.beeActivity !== undefined ? Number(r.beeActivity) : 0;
  const batt = r.battery !== null && r.battery !== undefined ? Math.round(Number(r.battery)) : 0;
  const time = r.timestamp ? new Date(r.timestamp) : new Date();

  let timeLabel = "";
  if (range === "today") {
    timeLabel = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (range === "7d") {
    timeLabel = `${time.toLocaleDateString([], { month: "short", day: "numeric" })} ${time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } else {
    timeLabel = time.toLocaleDateString([], { month: "short", day: "numeric" });
  }

  const tooltipDate = `${time.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })} • ${time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
  const pointKey = `pt_${r.id ?? idx}_${time.getTime()}_${idx}`;

  return {
    id: r.id,
    temperature: Number(temp.toFixed(2)),
    humidity: Number(hum.toFixed(1)),
    weight: Number(weight.toFixed(2)),
    beeActivity: Number(act.toFixed(2)),
    battery: batt,
    rssi: -64 + (Number(r.id || idx) % 4),
    timestamp: time.toISOString(),
    timeLabel,
    tooltipDate,
    pointKey,
  };
}

function parseReadingToPacket(r: any, seq: number, hiveCode: string, diag?: any): PacketLog {
  const temp = Number(Number(r.temperature || 0).toFixed(2));
  const hum = Number(Number(r.humidity || 0).toFixed(1));
  const weight = Number(Number(r.weight || 0).toFixed(2));
  const act = Number(Number(r.beeActivity ?? 0).toFixed(2));
  const battPct = Math.round(Number(r.battery ?? 0));
  const rawV = diag?.power?.batteryVoltage;
  const vbat = Number((typeof rawV === "number" ? rawV : (3.6 + (battPct / 100) * 0.6)).toFixed(2));
  const domHz = Number((diag?.acoustics?.dominantFreqHz ?? diag?.acoustics?.dominantFrequencyHz ?? 244.1).toFixed(1));
  const d = r.timestamp ? new Date(r.timestamp) : new Date();

  const payloadObj: any = {
    t: temp,
    h: hum,
    w: weight,
    act: act,
    vbat: vbat,
    hz: domHz,
  };

  return {
    id: r.id || Date.now(),
    seq,
    timestamp:
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) +
      `.${String(d.getMilliseconds()).padStart(3, "0")}`,
    nodeId: `ESP32-${hiveCode}`,
    rssi: -64 + ((r.id || seq) % 4),
    payload: JSON.stringify(payloadObj),
    crc: `0x${((seq * 37) % 65535).toString(16).toUpperCase().padStart(4, "0")}`,
    status: "OK",
  };
}

// ─── Fast In-Memory Range Cache ─────────────────────────────────────────────
interface HiveTelemetryCacheEntry {
  rawReadings: any[];
  pointsByRange: {
    today: TelemetryPoint[];
    "7d": TelemetryPoint[];
    "30d": TelemetryPoint[];
  };
  latestPoint: TelemetryPoint | null;
  packetLogs: PacketLog[];
  edgeDiagnostics?: any;
  latestSource?: string;
  cachedAt: number;
}

interface HiveDeviceStateCacheEntry {
  simActive: boolean;
  simStatus: string;
  iotDeviceEnabled: boolean;
  networkConnected: boolean;
  bufferCount: number;
  cachedAt: number;
}

function processTelemetryData(readings: any[], hiveCode: string, nowMs = Date.now(), diag?: any): HiveTelemetryCacheEntry {
  const startOfToday = new Date(nowMs);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTodayMs = startOfToday.getTime();
  const sevenDaysAgo = nowMs - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = nowMs - 30 * 24 * 60 * 60 * 1000;

  const todayRaw: any[] = [];
  const sevenDayRaw: any[] = [];
  const thirtyDayRaw: any[] = [];

  for (let i = 0; i < readings.length; i++) {
    const r = readings[i];
    const ts = r.timestamp ? new Date(r.timestamp).getTime() : nowMs;
    if (ts >= thirtyDaysAgo) {
      thirtyDayRaw.push(r);
      if (ts >= sevenDaysAgo) {
        sevenDayRaw.push(r);
        if (ts >= startOfTodayMs) {
          todayRaw.push(r);
        }
      }
    }
  }

  const todayPoints = todayRaw.map((r, idx) => parseReadingToPoint(r, idx, "today"));
  const sevenDayPoints = sevenDayRaw.map((r, idx) => parseReadingToPoint(r, idx, "7d"));
  const thirtyDayPoints = thirtyDayRaw.map((r, idx) => parseReadingToPoint(r, idx, "30d"));

  const latestRaw = readings.length > 0 ? readings[readings.length - 1] : null;
  const latestPoint = latestRaw ? parseReadingToPoint(latestRaw, readings.length - 1, "today") : null;

  const pkts = readings.slice(-12).reverse().map((r: any, i: number) =>
    parseReadingToPacket(r, 48300 + i, hiveCode, diag)
  );

  return {
    rawReadings: readings,
    pointsByRange: {
      today: todayPoints,
      "7d": sevenDayPoints,
      "30d": thirtyDayPoints,
    },
    latestPoint,
    packetLogs: pkts,
    edgeDiagnostics: diag || null,
    cachedAt: nowMs,
  };
}

// ─── Timeline Scrubber (Video Editor Style Range Navigator) ─────────────────
interface TimelineScrubberProps {
  totalCount: number;
  startPct: number;
  endPct: number;
  onChange: (newStart: number, newEnd: number) => void;
  className?: string;
  isHi?: boolean;
}

function TimelineScrubber({
  totalCount,
  startPct,
  endPct,
  onChange,
  className = "",
  isHi = false,
}: TimelineScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDrag, setActiveDrag] = useState<"pan" | "left" | "right" | null>(null);

  const dragStateRef = useRef<{
    type: "pan" | "left" | "right";
    pointerId: number;
    startX: number;
    startPct: number;
    endPct: number;
    trackWidth: number;
  } | null>(null);

  // Dynamic minimum range: at least 5 points or sufficient pixel width (~28px) so handles never overlap
  const getMinRange = useCallback(
    (trackWidth: number) => {
      const minPoints = Math.min(5, Math.max(2, totalCount));
      const minPointsPct = (minPoints / Math.max(totalCount, 1)) * 100;
      const minPixelsPct = (28 / Math.max(trackWidth, 80)) * 100;
      return Math.max(2, Math.min(25, Math.max(minPointsPct, minPixelsPct)));
    },
    [totalCount]
  );

  // Dynamic window size and continuous hold auto-scrolling
  const rangeRef = useRef({ start: startPct, end: endPct });
  rangeRef.current = { start: startPct, end: endPct };

  const holdTimerRef = useRef<{
    timeoutId: ReturnType<typeof setTimeout> | null;
    intervalId: ReturnType<typeof setInterval> | null;
  }>({ timeoutId: null, intervalId: null });

  const stopAutoScroll = useCallback(() => {
    if (holdTimerRef.current.timeoutId) {
      clearTimeout(holdTimerRef.current.timeoutId);
      holdTimerRef.current.timeoutId = null;
    }
    if (holdTimerRef.current.intervalId) {
      clearInterval(holdTimerRef.current.intervalId);
      holdTimerRef.current.intervalId = null;
    }
  }, []);

  // Cleanup hold timers on unmount
  useEffect(() => {
    return () => {
      stopAutoScroll();
    };
  }, [stopAutoScroll]);

  // Step window left or right: strictly preserves exact duration
  const stepWindow = useCallback(
    (direction: "left" | "right", isContinuous = false) => {
      const { start, end } = rangeRef.current;
      const curWindow = Math.max(2, end - start);
      // Continuous scrolling uses smooth step for fluid 40ms animation; single click nudges snappy
      const step = isContinuous
        ? Math.max(0.8, Math.min(3, curWindow * 0.04))
        : Math.max(2, curWindow * 0.15);

      if (direction === "left") {
        let newStart = Math.max(0, start - step);
        let newEnd = newStart + curWindow;
        if (newEnd > 100) {
          newEnd = 100;
          newStart = Math.max(0, 100 - curWindow);
        }
        onChange(
          Math.max(0, Math.round(newStart * 10) / 10),
          Math.min(100, Math.round(newEnd * 10) / 10)
        );
        if (newStart <= 0) {
          stopAutoScroll();
        }
      } else {
        let newEnd = Math.min(100, end + step);
        let newStart = Math.max(0, newEnd - curWindow);
        onChange(
          Math.max(0, Math.round(newStart * 10) / 10),
          Math.min(100, Math.round(newEnd * 10) / 10)
        );
        if (newEnd >= 100) {
          stopAutoScroll();
        }
      }
    },
    [onChange, stopAutoScroll]
  );

  // Press-and-hold trigger: immediate first step, then auto-repeat after 240ms
  const startAutoScroll = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, direction: "left" | "right") => {
      e.stopPropagation();
      e.preventDefault();
      stopAutoScroll();

      // Immediate response on press down
      stepWindow(direction, false);

      // Begin continuous auto-scrolling
      holdTimerRef.current.timeoutId = setTimeout(() => {
        holdTimerRef.current.intervalId = setInterval(() => {
          stepWindow(direction, true);
        }, 40);
      }, 240);
    },
    [stepWindow, stopAutoScroll]
  );

  // Pointer Down handler with setPointerCapture for center pan and edge resizes
  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    type: "pan" | "left" | "right"
  ) => {
    e.stopPropagation();
    e.preventDefault();
    stopAutoScroll();

    const trackRect = trackRef.current?.getBoundingClientRect();
    const trackWidth = trackRect && trackRect.width > 0 ? trackRect.width : 300;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Graceful fallback if pointer capture is not supported
    }

    dragStateRef.current = {
      type,
      pointerId: e.pointerId,
      startX: e.clientX,
      startPct,
      endPct,
      trackWidth,
    };
    setActiveDrag(type);
  };

  // Pointer Move handler: converts movement to timeline index % with strict bounds
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;

    const deltaPx = e.clientX - state.startX;
    const deltaPct = (deltaPx / state.trackWidth) * 100;
    const minRange = getMinRange(state.trackWidth);

    if (state.type === "pan") {
      // Video-editor center drag: strictly preserves the selected range duration
      const curWindow = state.endPct - state.startPct;
      let newStart = state.startPct + deltaPct;

      if (newStart < 0) {
        newStart = 0;
      } else if (newStart + curWindow > 100) {
        newStart = 100 - curWindow;
      }
      const newEnd = newStart + curWindow;

      onChange(
        Math.max(0, Math.min(100, Math.round(newStart * 10) / 10)),
        Math.max(0, Math.min(100, Math.round(newEnd * 10) / 10))
      );
    } else if (state.type === "left") {
      // Left edge resize: adjusts start boundary only, keeping end point anchored
      let newStart = state.startPct + deltaPct;
      const maxStart = state.endPct - minRange;
      newStart = Math.max(0, Math.min(maxStart, newStart));

      onChange(
        Math.max(0, Math.round(newStart * 10) / 10),
        state.endPct
      );
    } else if (state.type === "right") {
      // Right edge resize: adjusts end boundary only, keeping start point anchored
      let newEnd = state.endPct + deltaPct;
      const minEnd = state.startPct + minRange;
      newEnd = Math.min(100, Math.max(minEnd, newEnd));

      onChange(
        state.startPct,
        Math.min(100, Math.round(newEnd * 10) / 10)
      );
    }
  };

  // Pointer Up & Cancel handler
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current && dragStateRef.current.pointerId === e.pointerId) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      dragStateRef.current = null;
      setActiveDrag(null);
    }
  };

  const handleLostPointerCapture = () => {
    dragStateRef.current = null;
    setActiveDrag(null);
  };

  // Global window listeners & body cursor lock during active drag / hold
  useEffect(() => {
    const onGlobalUp = () => {
      stopAutoScroll();
      if (dragStateRef.current) {
        dragStateRef.current = null;
        setActiveDrag(null);
      }
    };

    window.addEventListener("pointerup", onGlobalUp);
    window.addEventListener("pointercancel", onGlobalUp);

    return () => {
      window.removeEventListener("pointerup", onGlobalUp);
      window.removeEventListener("pointercancel", onGlobalUp);
    };
  }, [stopAutoScroll]);

  useEffect(() => {
    if (!activeDrag) return;

    if (activeDrag === "pan") {
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
    } else if (activeDrag === "left" || activeDrag === "right") {
      document.body.style.cursor = "ew-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [activeDrag]);

  // Click on empty track jumps the window center to the clicked position
  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current || activeDrag) return;
    const trackRect = trackRef.current.getBoundingClientRect();
    if (trackRect.width <= 0) return;
    const clickPct = ((e.clientX - trackRect.left) / trackRect.width) * 100;
    const minRange = getMinRange(trackRect.width);
    const curWindow = Math.max(minRange, endPct - startPct);
    let newStart = clickPct - curWindow / 2;
    if (newStart < 0) {
      newStart = 0;
    } else if (newStart + curWindow > 100) {
      newStart = 100 - curWindow;
    }
    const newEnd = newStart + curWindow;
    onChange(
      Math.max(0, Math.round(newStart * 10) / 10),
      Math.min(100, Math.round(newEnd * 10) / 10)
    );
  };

  // Keyboard navigation for accessibility
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepWindow("left", false);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepWindow("right", false);
    } else if (e.key === "Home") {
      e.preventDefault();
      const curWindow = endPct - startPct;
      onChange(0, curWindow);
    } else if (e.key === "End") {
      e.preventDefault();
      const curWindow = endPct - startPct;
      onChange(Math.max(0, 100 - curWindow), 100);
    }
  };

  const clampedStart = Math.max(0, Math.min(100, startPct));
  const clampedEnd = Math.max(clampedStart + 1, Math.min(100, endPct));
  const thumbWidth = Math.max(1, clampedEnd - clampedStart);

  return (
    <div
      className={`w-full flex items-center select-none py-1 ${className}`}
      role="region"
      aria-label={isHi ? "सेंसर इतिहास समयरेखा नेविगेटर" : "Sensor history timeline range navigator"}
    >
      <div className="w-full bg-[#f1f3f5] hover:bg-[#eaeef1] border border-neutral-300/70 rounded-full h-5 sm:h-6 flex items-center px-1.5 transition-colors shadow-inner relative">
        {/* Nudge Left Button with Press-and-Hold Auto-Scroll */}
        <button
          type="button"
          onPointerDown={(e) => startAutoScroll(e, "left")}
          onPointerUp={stopAutoScroll}
          onPointerLeave={stopAutoScroll}
          onPointerCancel={stopAutoScroll}
          onContextMenu={(e) => e.preventDefault()}
          title={isHi ? "पिछला समय देखें (दबाए रखें ऑटो-स्क्रॉल के लिए)" : "Scroll Earlier (Hold to auto-scroll)"}
          className="w-4 h-4 flex items-center justify-center text-neutral-600 hover:text-neutral-950 hover:bg-neutral-200/70 rounded-full cursor-pointer shrink-0 z-40 transition-all active:scale-90"
          aria-label={isHi ? "पिछला समय देखें" : "Scroll Earlier"}
        >
          <svg className="w-2.5 h-2.5 fill-current rotate-180" viewBox="0 0 24 24">
            <path d="M8 4l10 8-10 8z" />
          </svg>
        </button>

        {/* Timeline Track */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          role="slider"
          aria-label={isHi ? "समय सीमा" : "Timeline Range"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clampedStart)}
          className="relative flex-1 h-full flex items-center mx-2.5 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-amber-500 rounded-full"
          style={{ touchAction: "none" }}
        >
          {/* Selected Range Thumb */}
          <div
            style={{
              left: `${clampedStart}%`,
              width: `${thumbWidth}%`,
            }}
            className="absolute top-1/2 -translate-y-1/2 h-3.5 sm:h-4.5 select-none group/thumb"
          >
            {/* Center Drag Zone (Pan): moving center preserves width/duration */}
            <div
              onPointerDown={(e) => handlePointerDown(e, "pan")}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handleLostPointerCapture}
              className={`w-full h-full rounded-full shadow-xs flex items-center justify-center relative select-none transition-all duration-150 ${activeDrag !== null
                ? `bg-[#c05f09] border border-[#9a4b04] ${activeDrag === "pan" ? "cursor-grabbing ring-2 ring-amber-400/80 shadow-sm" : "cursor-ew-resize"}`
                : "bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 border border-amber-600/40 cursor-grab group-hover/thumb:from-[#c05f09] group-hover/thumb:to-[#c05f09] group-hover/thumb:border-[#9a4b04] hover:from-[#c05f09] hover:to-[#c05f09] hover:border-[#9a4b04]"
                }`}
              style={{ touchAction: "none" }}
            >
              {/* Subtle Center Grip Indicator */}
              <div className="flex items-center gap-0.5 pointer-events-none opacity-85">
                <div className="w-0.5 h-1.5 sm:h-2 bg-white rounded-full shadow-2xs" />
                <div className="w-0.5 h-1.5 sm:h-2 bg-white rounded-full shadow-2xs" />
                <div className="w-0.5 h-1.5 sm:h-2 bg-white rounded-full shadow-2xs" />
              </div>
            </div>

            {/* Left Edge Resize Handle: 22-24px invisible hit area, 3.5px visible grip */}
            <div
              onPointerDown={(e) => handlePointerDown(e, "left")}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handleLostPointerCapture}
              className={`absolute top-1/2 -translate-y-1/2 -left-3 w-6 h-7 sm:h-8 flex items-center justify-center cursor-ew-resize z-30 select-none group/left ${activeDrag === "left" ? "cursor-ew-resize" : ""
                }`}
              style={{ touchAction: "none" }}
            >
              <div
                className={`w-[3.5px] h-3.5 sm:h-4 rounded-full transition-all duration-150 pointer-events-none ${activeDrag === "left"
                  ? "bg-white scale-125 shadow-md ring-1 ring-amber-400"
                  : "bg-white/90 shadow-2xs group-hover/left:bg-white group-hover/left:scale-110 group-hover/left:shadow-xs"
                  }`}
              />
            </div>

            {/* Right Edge Resize Handle: 22-24px invisible hit area, 3.5px visible grip */}
            <div
              onPointerDown={(e) => handlePointerDown(e, "right")}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onLostPointerCapture={handleLostPointerCapture}
              className={`absolute top-1/2 -translate-y-1/2 -right-3 w-6 h-7 sm:h-8 flex items-center justify-center cursor-ew-resize z-30 select-none group/right ${activeDrag === "right" ? "cursor-ew-resize" : ""
                }`}
              style={{ touchAction: "none" }}
            >
              <div
                className={`w-[3.5px] h-3.5 sm:h-4 rounded-full transition-all duration-150 pointer-events-none ${activeDrag === "right"
                  ? "bg-white scale-125 shadow-md ring-1 ring-amber-400"
                  : "bg-white/90 shadow-2xs group-hover/right:bg-white group-hover/right:scale-110 group-hover/right:shadow-xs"
                  }`}
              />
            </div>
          </div>
        </div>

        {/* Nudge Right Button with Press-and-Hold Auto-Scroll */}
        <button
          type="button"
          onPointerDown={(e) => startAutoScroll(e, "right")}
          onPointerUp={stopAutoScroll}
          onPointerLeave={stopAutoScroll}
          onPointerCancel={stopAutoScroll}
          onContextMenu={(e) => e.preventDefault()}
          title={isHi ? "अगला समय देखें (दबाए रखें ऑटो-स्क्रॉल के लिए)" : "Scroll Later (Hold to auto-scroll)"}
          className="w-4 h-4 flex items-center justify-center text-neutral-600 hover:text-neutral-950 hover:bg-neutral-200/70 rounded-full cursor-pointer shrink-0 z-40 transition-all active:scale-90"
          aria-label={isHi ? "अगला समय देखें" : "Scroll Later"}
        >
          <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M8 4l10 8-10 8z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function BeekeeperIoTPage() {
  const { language } = useLanguage();
  const isHi = language === "hi";

  // 1. Instant Cache Hydration for 0ms initial render
  const [hives, setHives] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("honeychain_cache_hives");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch { }
    }
    return [];
  });

  const [selectedHiveCode, setSelectedHiveCode] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      if (active && !["test", "junk", "new"].some((j) => active.toLowerCase().includes(j))) {
        return active;
      }
      try {
        const cachedHives = localStorage.getItem("honeychain_cache_hives");
        if (cachedHives) {
          const parsed = JSON.parse(cachedHives);
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.hiveCode) {
            return parsed[0].hiveCode;
          }
        }
      } catch { }
    }
    return "";
  });

  const selectedHiveCodeRef = useRef<string>(selectedHiveCode);
  useEffect(() => {
    selectedHiveCodeRef.current = selectedHiveCode;
  }, [selectedHiveCode]);

  const activeTelemetryRequestIdRef = useRef<number>(0);
  const activeStatusRequestIdRef = useRef<number>(0);

  const [timeRange, setTimeRange] = useState<"today" | "7d" | "30d" | "all">("today");
  const [activeSensorTab, setActiveSensorTab] = useState<"temp" | "humidity" | "weight">("temp");
  const [scrubberStartPct, setScrubberStartPct] = useState<number>(0);
  const [scrubberEndPct, setScrubberEndPct] = useState<number>(100);

  // In-memory fast cache for 0ms instantaneous range & hive switching
  const telemetryMemoryCache = useRef<Record<string, HiveTelemetryCacheEntry>>({});
  const deviceStateMemoryCache = useRef<Record<string, HiveDeviceStateCacheEntry>>({});

  // Synchronous cache read for active hive device/simulator connection status
  const initialDeviceCache = useMemo<HiveDeviceStateCacheEntry | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const active = localStorage.getItem("honeychain_active_hive") || selectedHiveCode;
        if (!active) return null;
        const cached = localStorage.getItem(`honeychain_cache_device_state_${active}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed === "object") {
            return parsed;
          }
        }
      } catch { }
    }
    return null;
  }, []);

  // Synchronous cache read for active hive telemetry with strict anti-fake/stale protection
  const initialCache = useMemo(() => {
    if (typeof window !== "undefined") {
      try {
        const active = localStorage.getItem("honeychain_active_hive") || selectedHiveCode;
        if (!active) return null;

        const cached = localStorage.getItem(`honeychain_cache_telemetry_${active}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          const isFresh = parsed?.cachedAt && (Date.now() - parsed.cachedAt < 2 * 60 * 60 * 1000);
          if (isFresh) {
            const points = parsed.pointsByRange?.today || parsed.history;
            if (Array.isArray(points) && points.length >= 2) {
              if (parsed.pointsByRange) {
                telemetryMemoryCache.current[active] = {
                  rawReadings: [],
                  pointsByRange: parsed.pointsByRange,
                  latestPoint: parsed.latestPoint || null,
                  packetLogs: parsed.packetLogs || [],
                  edgeDiagnostics: parsed.edgeDiagnostics || null,
                  latestSource: parsed.latestSource || "UNKNOWN",
                  cachedAt: parsed.cachedAt,
                };
              }
              return {
                history: points,
                latestPoint: parsed.latestPoint || null,
                packetLogs: parsed.packetLogs || [],
                edgeDiagnostics: parsed.edgeDiagnostics || null,
                latestSource: parsed.latestSource || "UNKNOWN",
              };
            }
          }
        }
      } catch { }
    }
    return null;
  }, []);

  const [history, setHistory] = useState<TelemetryPoint[]>(() => initialCache?.history || []);
  const [latestReading, setLatestReading] = useState<TelemetryPoint | null>(() => initialCache?.latestPoint || null);
  const [packetLogs, setPacketLogs] = useState<PacketLog[]>(() => initialCache?.packetLogs || []);
  const [latestSource, setLatestSource] = useState<string>(() => initialCache?.latestSource || "UNKNOWN");
  const [edgeDiagnostics, setEdgeDiagnostics] = useState<any>(() => initialCache?.edgeDiagnostics || null);

  // Zero-millisecond immediate UI render if cache exists with full trend history
  const [loading, setLoading] = useState(() => hives.length === 0);
  const [telemetryLoading, setTelemetryLoading] = useState(() => (initialCache?.history?.length ?? 0) < 2);

  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [rawViewMode, setRawViewMode] = useState<"json" | "hex">("json");
  const [nowTime, setNowTime] = useState(Date.now());
  const [simActive, setSimActive] = useState<boolean>(() => initialDeviceCache?.simActive ?? false);
  const [simStatus, setSimStatus] = useState<string>(() => initialDeviceCache?.simStatus ?? "STOPPED");
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [simError, setSimError] = useState<string | null>(null);

  // Decoupled Hardware & WiFi Network State
  const [iotDeviceEnabled, setIotDeviceEnabled] = useState<boolean>(() => initialDeviceCache?.iotDeviceEnabled ?? true);
  const [networkConnected, setNetworkConnected] = useState<boolean>(() => initialDeviceCache?.networkConnected ?? true);
  const [bufferCount, setBufferCount] = useState<number>(() => initialDeviceCache?.bufferCount ?? 0);
  const [syncingBuffer, setSyncingBuffer] = useState<boolean>(false);
  const [syncSuccessToast, setSyncSuccessToast] = useState<string | null>(null);

  const lastKnownReadingIdRef = useRef<number | null>(null);
  const packetContainerRef = useRef<HTMLDivElement>(null);

  // Helper to persist hive device connection state across tabs, switches, and sessions
  const saveDeviceState = (
    code: string,
    state: Partial<Omit<HiveDeviceStateCacheEntry, "cachedAt">>
  ) => {
    if (!code) return;
    const existing = deviceStateMemoryCache.current[code] || {
      simActive: false,
      simStatus: "STOPPED",
      iotDeviceEnabled: true,
      networkConnected: true,
      bufferCount: 0,
      cachedAt: 0,
    };
    const updated: HiveDeviceStateCacheEntry = {
      ...existing,
      ...state,
      cachedAt: Date.now(),
    };
    deviceStateMemoryCache.current[code] = updated;
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`honeychain_cache_device_state_${code}`, JSON.stringify(updated));
      } catch (e) { }
    }
  };

  // Check simulator status on active hive change, periodically (every 3.5s), and on instant cross-tab events
  useEffect(() => {
    if (!selectedHiveCode) return;
    const currentCode = selectedHiveCode;
    const checkStatus = () => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      const reqId = ++activeStatusRequestIdRef.current;
      honeyApi
        .getSimulatorStatus(currentCode)
        .then((data) => {
          if (reqId !== activeStatusRequestIdRef.current || selectedHiveCodeRef.current !== currentCode) {
            return;
          }
          const isRunningOrDegraded = data?.active || data?.status === "RUNNING" || data?.status === "DEGRADED";
          const resolvedSimActive = Boolean(isRunningOrDegraded);
          const resolvedSimStatus = data?.status || (isRunningOrDegraded ? "RUNNING" : "STOPPED");
          const resolvedIotEnabled = data?.iotDeviceEnabled !== undefined ? Boolean(data.iotDeviceEnabled) : true;
          const resolvedNetwork = data?.networkConnected !== undefined ? Boolean(data.networkConnected) : true;
          const resolvedBuffer = data?.bufferCount !== undefined ? Number(data.bufferCount) : 0;

          saveDeviceState(currentCode, {
            simActive: resolvedSimActive,
            simStatus: resolvedSimStatus,
            iotDeviceEnabled: resolvedIotEnabled,
            networkConnected: resolvedNetwork,
            bufferCount: resolvedBuffer,
          });

          setSimActive(resolvedSimActive);
          setSimStatus(resolvedSimStatus);
          setIotDeviceEnabled(resolvedIotEnabled);
          setNetworkConnected(resolvedNetwork);
          setBufferCount(resolvedBuffer);
        })
        .catch(() => {
          if (reqId !== activeStatusRequestIdRef.current || selectedHiveCodeRef.current !== currentCode) {
            return;
          }
          saveDeviceState(currentCode, {
            simActive: false,
            simStatus: "STOPPED",
          });
          setSimActive(false);
          setSimStatus("STOPPED");
        });
    };
    checkStatus();
    const interval = setInterval(checkStatus, 7000);

    // Instant 0ms Cross-Tab Sync via storage & custom window events
    const handleSyncEvent = (e: any) => {
      let detail = e.detail;
      if (!detail && e.key === "honeychain:sim_sync" && e.newValue) {
        try {
          detail = JSON.parse(e.newValue);
        } catch (err) { }
      }
      if (!detail) return;
      if (detail.hiveCode === "ALL" || detail.hiveCode === selectedHiveCodeRef.current) {
        const partial: Partial<HiveDeviceStateCacheEntry> = {};
        if (detail.iotDeviceEnabled !== undefined) {
          const val = Boolean(detail.iotDeviceEnabled);
          setIotDeviceEnabled(val);
          partial.iotDeviceEnabled = val;
        }
        if (detail.networkConnected !== undefined) {
          const val = Boolean(detail.networkConnected);
          setNetworkConnected(val);
          partial.networkConnected = val;
        }
        if (detail.simActive !== undefined) {
          const val = Boolean(detail.simActive);
          setSimActive(val);
          partial.simActive = val;
        }
        if (detail.status !== undefined) {
          setSimStatus(detail.status);
          partial.simStatus = detail.status;
        }
        if (detail.bufferCount !== undefined) {
          const val = Number(detail.bufferCount);
          setBufferCount(val);
          partial.bufferCount = val;
        }
        if (detail.hiveCode && detail.hiveCode !== "ALL") {
          saveDeviceState(detail.hiveCode, partial);
        }
      }
    };

    window.addEventListener("honeychain:simulator-sync", handleSyncEvent);
    window.addEventListener("storage", handleSyncEvent);

    return () => {
      clearInterval(interval);
      window.removeEventListener("honeychain:simulator-sync", handleSyncEvent);
      window.removeEventListener("storage", handleSyncEvent);
    };
  }, [selectedHiveCode]);

  const handleToggleSimulator = async () => {
    if (!selectedHiveCode) return;
    setSimLoading(true);
    setSimError(null);
    try {
      if (simActive) {
        await honeyApi.stopSimulator(selectedHiveCode);
        setSimActive(false);
        setSimStatus("STOPPED");
        setNetworkConnected(false);
        setBufferCount(0);
        saveDeviceState(selectedHiveCode, {
          simActive: false,
          simStatus: "STOPPED",
          networkConnected: false,
          bufferCount: 0,
        });
        setTimeout(() => {
          loadTelemetry(selectedHiveCode, timeRange);
        }, 600);
      } else {
        const res = await honeyApi.startSimulator(selectedHiveCode);
        if (res && res.success !== false) {
          setSimActive(true);
          setSimStatus("RUNNING");
          setNetworkConnected(true);
          setLatestSource("DIGITAL_TWIN_SIMULATOR");
          setBufferCount(0);
          saveDeviceState(selectedHiveCode, {
            simActive: true,
            simStatus: "RUNNING",
            networkConnected: true,
            bufferCount: 0,
          });
          loadTelemetry(selectedHiveCode, timeRange, true);
        } else {
          throw new Error(res?.error || res?.message || "Failed to start simulator.");
        }
      }
    } catch (err: any) {
      console.warn("Simulator toggle error:", err);
      setSimError(err.message || "Failed to communicate with simulator service.");
    } finally {
      setSimLoading(false);
    }
  };

  const handleToggleNetwork = async () => {
    if (!selectedHiveCode) return;
    const nextConnected = !networkConnected;

    // 1. Instant 0ms Optimistic UI update - sync both network & sim state
    setNetworkConnected(nextConnected);
    if (nextConnected) {
      setSimActive(true);
      setSimStatus("RUNNING");
      setLatestSource("DIGITAL_TWIN_SIMULATOR");
      setBufferCount(0);
      saveDeviceState(selectedHiveCode, {
        networkConnected: true,
        simActive: true,
        simStatus: "RUNNING",
        bufferCount: 0,
      });
    } else {
      setSimStatus("BUFFERING_OFFLINE");
      saveDeviceState(selectedHiveCode, {
        networkConnected: false,
        simStatus: "BUFFERING_OFFLINE",
      });
      setSyncSuccessToast(
        isHi
          ? "वाइफ़ाई डिस्कनेक्टेड। डेटा अब लोकल एज बफ़र में सुरक्षित होगा।"
          : "WiFi Disconnected. Telemetry is now safely cached in local edge buffer."
      );
      setTimeout(() => setSyncSuccessToast(null), 4000);
    }

    // 2. Broadcast across tabs immediately
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "honeychain:sim_sync",
          JSON.stringify({
            hiveCode: selectedHiveCode,
            networkConnected: nextConnected,
            simActive: nextConnected,
            status: nextConnected ? "RUNNING" : "BUFFERING_OFFLINE",
            bufferCount: nextConnected ? 0 : bufferCount,
            t: Date.now(),
          })
        );
        window.dispatchEvent(
          new CustomEvent("honeychain:simulator-sync", {
            detail: {
              hiveCode: selectedHiveCode,
              networkConnected: nextConnected,
              simActive: nextConnected,
              status: nextConnected ? "RUNNING" : "BUFFERING_OFFLINE",
              bufferCount: nextConnected ? 0 : bufferCount,
            },
          })
        );
      } catch (err) { }
    }

    setSimLoading(true);
    setSimError(null);
    try {
      const res = await honeyApi.toggleNetwork(selectedHiveCode, nextConnected);
      if (res?.success) {
        if (nextConnected) {
          const flushed = res.flushedPackets || 0;
          setNetworkConnected(true);
          setSimActive(true);
          setSimStatus("RUNNING");
          setLatestSource("DIGITAL_TWIN_SIMULATOR");
          setBufferCount(0);
          saveDeviceState(selectedHiveCode, {
            networkConnected: true,
            simActive: true,
            simStatus: "RUNNING",
            bufferCount: 0,
          });
          setSyncSuccessToast(
            flushed > 0
              ? isHi
                ? `वाइफ़ाई कनेक्ट हुआ! ${flushed} ऑफ़लाइन बफ़र पैकेट क्लाउड से सिंक हुए।`
                : `WiFi Connected! Synced ${flushed} offline buffer packets to cloud.`
              : isHi
                ? "वाइफ़ाई कनेक्ट हुआ! लाइव टेलीमेट्री स्ट्रीमिंग शुरू।"
                : "WiFi Connected! Live telemetry streaming resumed."
          );
          setTimeout(() => setSyncSuccessToast(null), 5000);
          loadTelemetry(selectedHiveCode, timeRange, true);
        } else {
          setNetworkConnected(false);
          setSimStatus("BUFFERING_OFFLINE");
          const newCount = res.affectedHives?.[selectedHiveCode]?.bufferCount ?? 0;
          setBufferCount(newCount);
          saveDeviceState(selectedHiveCode, {
            networkConnected: false,
            simStatus: "BUFFERING_OFFLINE",
            bufferCount: newCount,
          });
        }
      } else {
        // Rollback on failure
        setNetworkConnected(!nextConnected);
        if (nextConnected) {
          setSimActive(false);
          setSimStatus("STOPPED");
          saveDeviceState(selectedHiveCode, {
            networkConnected: false,
            simActive: false,
            simStatus: "STOPPED",
          });
        }
        throw new Error(res?.error || "Failed to toggle WiFi network.");
      }
    } catch (err: any) {
      setNetworkConnected(!nextConnected);
      if (nextConnected) {
        setSimActive(false);
        setSimStatus("STOPPED");
        saveDeviceState(selectedHiveCode, {
          networkConnected: false,
          simActive: false,
          simStatus: "STOPPED",
        });
      }
      setSimError(err.message || "Failed to communicate with device network controller.");
    } finally {
      setSimLoading(false);
    }
  };

  const handleToggleHardware = async () => {
    if (!selectedHiveCode) return;
    const nextState = !iotDeviceEnabled;

    // 1. Instant 0ms Optimistic UI update
    setIotDeviceEnabled(nextState);
    saveDeviceState(selectedHiveCode, {
      iotDeviceEnabled: nextState,
      ...(nextState ? { networkConnected: true } : {}),
    });
    if (nextState) {
      setNetworkConnected(true);
      setSyncSuccessToast(isHi ? "हार्डवेयर पावर ऑन हुआ!" : "IoT Hardware power enabled!");
    } else {
      setSyncSuccessToast(isHi ? "हार्डवेयर पावर बंद हुआ।" : "IoT Hardware power disabled.");
    }
    setTimeout(() => setSyncSuccessToast(null), 3500);

    // 2. Broadcast across tabs immediately
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          "honeychain:sim_sync",
          JSON.stringify({ hiveCode: selectedHiveCode, iotDeviceEnabled: nextState, t: Date.now() })
        );
        window.dispatchEvent(
          new CustomEvent("honeychain:simulator-sync", {
            detail: { hiveCode: selectedHiveCode, iotDeviceEnabled: nextState },
          })
        );
      } catch (err) { }
    }

    setSimLoading(true);
    setSimError(null);
    try {
      const res = await honeyApi.toggleIotDevice(selectedHiveCode, nextState);
      if (res?.success) {
        if (nextState) {
          setTimeout(() => loadTelemetry(selectedHiveCode, timeRange, true), 500);
        }
      } else {
        // Rollback on failure
        setIotDeviceEnabled(!nextState);
        saveDeviceState(selectedHiveCode, { iotDeviceEnabled: !nextState });
        throw new Error(res?.error || "Failed to toggle IoT hardware power.");
      }
    } catch (err: any) {
      setIotDeviceEnabled(!nextState);
      saveDeviceState(selectedHiveCode, { iotDeviceEnabled: !nextState });
      setSimError(err.message || "Failed to communicate with device.");
    } finally {
      setSimLoading(false);
    }
  };

  const handleSyncBufferNow = async () => {
    if (!selectedHiveCode || bufferCount === 0) return;
    setSyncingBuffer(true);
    try {
      const res = await honeyApi.syncBuffer(selectedHiveCode);
      if (res?.success) {
        const remaining = res.remainingBuffer || 0;
        setBufferCount(remaining);
        saveDeviceState(selectedHiveCode, { bufferCount: remaining });
        setSyncSuccessToast(
          isHi
            ? `${res.flushed} पैकेट सफलतापूर्वक सिंक किए गए!`
            : `Successfully flushed & synced ${res.flushed} buffer packets to cloud!`
        );
        setTimeout(() => setSyncSuccessToast(null), 4500);
        setTimeout(() => {
          loadTelemetry(selectedHiveCode, timeRange);
        }, 800);
      }
    } catch (err: any) {
      setSimError(err.message || "Failed to flush offline buffer.");
    } finally {
      setSyncingBuffer(false);
    }
  };

  // Update a clock every 2 seconds for fresh relative time calculation
  useEffect(() => {
    const timer = setInterval(() => {
      setNowTime(Date.now());
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  // Fetch telemetry from server with cache persistence, 30d range pre-computation, and optional silent revalidation
  const loadTelemetry = async (
    hiveCode: string,
    targetRange: "today" | "7d" | "30d" | "all" = timeRange,
    isSilent = false
  ) => {
    if (!hiveCode) return;
    const reqId = ++activeTelemetryRequestIdRef.current;
    const inMemory = telemetryMemoryCache.current[hiveCode];
    if (!isSilent && (!inMemory || inMemory.rawReadings.length === 0)) {
      setTelemetryLoading(true);
    }
    try {
      // Fetch up to 500 readings for the 30-day window so all ranges are populated in a single call
      const res = await honeyApi.getHiveTelemetry(hiveCode, 500, "30d");

      if (res && res.readings && Array.isArray(res.readings)) {
        const processed = processTelemetryData(res.readings, hiveCode, Date.now(), res.edgeDiagnostics);
        processed.latestSource = res.latestSource || "UNKNOWN";
        processed.edgeDiagnostics = res.edgeDiagnostics || null;
        telemetryMemoryCache.current[hiveCode] = processed;

        const rangeKey = (targetRange === "all" ? "30d" : targetRange) as "today" | "7d" | "30d";
        const currentRangePoints = processed.pointsByRange[rangeKey] || [];

        // Save to localStorage for instant startup next session
        if (res.readings.length > 0) {
          const lastReading = res.readings[res.readings.length - 1];
          if (selectedHiveCodeRef.current === hiveCode) {
            lastKnownReadingIdRef.current = lastReading?.id || null;
          }

          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(
                `honeychain_cache_telemetry_${hiveCode}`,
                JSON.stringify({
                  history: currentRangePoints,
                  pointsByRange: processed.pointsByRange,
                  latestPoint: processed.latestPoint,
                  packetLogs: processed.packetLogs,
                  edgeDiagnostics: res.edgeDiagnostics || null,
                  latestSource: res.latestSource || "UNKNOWN",
                  cachedAt: Date.now(),
                })
              );
            } catch (e) { }
          }
        } else {
          if (selectedHiveCodeRef.current === hiveCode) {
            lastKnownReadingIdRef.current = null;
          }
          if (typeof window !== "undefined") {
            try {
              localStorage.removeItem(`honeychain_cache_telemetry_${hiveCode}`);
            } catch (e) { }
          }
        }

        // RACE CONDITION GUARD: Only update active UI state if this request is STILL current!
        if (reqId === activeTelemetryRequestIdRef.current && selectedHiveCodeRef.current === hiveCode) {
          if (res.latestSource) {
            setLatestSource(res.latestSource);
          }
          setEdgeDiagnostics(res.edgeDiagnostics || null);
          setHistory(currentRangePoints);
          setLatestReading(processed.latestPoint);
          setPacketLogs(processed.packetLogs);
        }
      } else if (!isSilent && reqId === activeTelemetryRequestIdRef.current && selectedHiveCodeRef.current === hiveCode) {
        setHistory([]);
        setLatestReading(null);
        setPacketLogs([]);
        lastKnownReadingIdRef.current = null;
        if (typeof window !== "undefined") {
          try {
            localStorage.removeItem(`honeychain_cache_telemetry_${hiveCode}`);
          } catch (e) { }
        }
      }
    } catch (err) {
      console.warn("Failed to load telemetry:", err);
      if (!isSilent && reqId === activeTelemetryRequestIdRef.current && selectedHiveCodeRef.current === hiveCode && !telemetryMemoryCache.current[hiveCode]) {
        setHistory([]);
        setLatestReading(null);
        setPacketLogs([]);
      }
    } finally {
      if (reqId === activeTelemetryRequestIdRef.current && selectedHiveCodeRef.current === hiveCode) {
        setTelemetryLoading(false);
      }
    }
  };

  // Mount effect: Parallel fetch for immediate 0ms rendering and elimination of sequential waterfall
  useEffect(() => {
    const activeHive =
      (typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null) ||
      selectedHiveCodeRef.current;

    let hasCachedHistory = false;

    // 0. Synchronously hydrate client state from localStorage immediately on mount
    if (typeof window !== "undefined") {
      try {
        if (activeHive) {
          const cachedTelemetry = localStorage.getItem(`honeychain_cache_telemetry_${activeHive}`);
          if (cachedTelemetry) {
            const parsed = JSON.parse(cachedTelemetry);
            const isFresh = parsed?.cachedAt && (Date.now() - parsed.cachedAt < 2 * 60 * 60 * 1000);
            if (isFresh) {
              const points = parsed.pointsByRange?.[timeRange] || parsed.history;
              if (Array.isArray(points) && points.length >= 2) {
                setHistory(points);
                if (parsed.latestPoint) setLatestReading(parsed.latestPoint);
                if (parsed.packetLogs) setPacketLogs(parsed.packetLogs);
                if (parsed.latestSource) setLatestSource(parsed.latestSource);
                if (parsed.edgeDiagnostics) setEdgeDiagnostics(parsed.edgeDiagnostics);
                if (parsed.pointsByRange) {
                  telemetryMemoryCache.current[activeHive] = {
                    rawReadings: [],
                    pointsByRange: parsed.pointsByRange,
                    latestPoint: parsed.latestPoint || null,
                    packetLogs: parsed.packetLogs || [],
                    edgeDiagnostics: parsed.edgeDiagnostics || null,
                    latestSource: parsed.latestSource || "UNKNOWN",
                    cachedAt: parsed.cachedAt,
                  };
                }
                setTelemetryLoading(false);
                hasCachedHistory = true;
              } else if (parsed.latestPoint) {
                setLatestReading(parsed.latestPoint);
              }
            }
          }
        }
        const cachedHives = localStorage.getItem("honeychain_cache_hives");
        if (cachedHives) {
          const parsedHives = JSON.parse(cachedHives);
          if (Array.isArray(parsedHives) && parsedHives.length > 0) {
            setHives(parsedHives);
            setLoading(false);
          }
        }
      } catch (e) { }
    }

    // 1. Immediately launch telemetry fetch in parallel
    if (activeHive) {
      loadTelemetry(activeHive, timeRange, hasCachedHistory);
    }

    // 2. Concurrently fetch hives list and store in cache
    honeyApi
      .getHives()
      .then((list) => {
        if (list && Array.isArray(list) && list.length > 0) {
          setHives(list);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem("honeychain_cache_hives", JSON.stringify(list));
            } catch (e) { }
          }

          const savedActive = typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null;
          const targetHive = (savedActive && list.some((h: any) => h.hiveCode === savedActive))
            ? savedActive
            : (activeHive && list.some((h: any) => h.hiveCode === activeHive))
              ? activeHive
              : list[0].hiveCode;

          if (targetHive && targetHive !== selectedHiveCodeRef.current) {
            selectedHiveCodeRef.current = targetHive;
            setSelectedHiveCode(targetHive);
            if (typeof window !== "undefined") {
              localStorage.setItem("honeychain_active_hive", targetHive);
            }
            loadTelemetry(targetHive, timeRange, false);
          }

          // Pre-fetch telemetry & device status for all hives in fleet in background for 0ms instantaneous switching
          list.forEach((h: any) => {
            if (h.hiveCode) {
              // 1. Pre-fetch telemetry for other hives
              if (h.hiveCode !== targetHive && !telemetryMemoryCache.current[h.hiveCode]) {
                honeyApi
                  .getHiveTelemetry(h.hiveCode, 30, "today")
                  .then((res) => {
                    if (res && res.readings && Array.isArray(res.readings)) {
                      const processed = processTelemetryData(res.readings, h.hiveCode, Date.now(), res.edgeDiagnostics);
                      processed.latestSource = res.latestSource || "UNKNOWN";
                      processed.edgeDiagnostics = res.edgeDiagnostics || null;
                      telemetryMemoryCache.current[h.hiveCode] = processed;
                      try {
                        const rangeKey = (timeRange === "all" ? "30d" : timeRange) as "today" | "7d" | "30d";
                        localStorage.setItem(
                          `honeychain_cache_telemetry_${h.hiveCode}`,
                          JSON.stringify({
                            history: processed.pointsByRange[rangeKey] || [],
                            pointsByRange: processed.pointsByRange,
                            latestPoint: processed.latestPoint,
                            packetLogs: processed.packetLogs,
                            edgeDiagnostics: res.edgeDiagnostics || null,
                            latestSource: res.latestSource || "UNKNOWN",
                            cachedAt: Date.now(),
                          })
                        );
                      } catch (e) { }
                    }
                  })
                  .catch(() => { });
              }

              // 2. Hydrate & Prefetch Device/Simulator Status for Fleet
              if (typeof window !== "undefined") {
                try {
                  const cachedRaw = localStorage.getItem(`honeychain_cache_device_state_${h.hiveCode}`);
                  if (cachedRaw) {
                    const parsed = JSON.parse(cachedRaw);
                    if (parsed && typeof parsed === "object") {
                      deviceStateMemoryCache.current[h.hiveCode] = parsed;
                    }
                  }
                } catch (e) { }
              }
              honeyApi
                .getSimulatorStatus(h.hiveCode)
                .then((statusData) => {
                  if (statusData) {
                    const isRunningOrDegraded = statusData?.active || statusData?.status === "RUNNING" || statusData?.status === "DEGRADED";
                    saveDeviceState(h.hiveCode, {
                      simActive: Boolean(isRunningOrDegraded),
                      simStatus: statusData?.status || (isRunningOrDegraded ? "RUNNING" : "STOPPED"),
                      iotDeviceEnabled: statusData?.iotDeviceEnabled !== undefined ? Boolean(statusData.iotDeviceEnabled) : true,
                      networkConnected: statusData?.networkConnected !== undefined ? Boolean(statusData.networkConnected) : true,
                      bufferCount: statusData?.bufferCount !== undefined ? Number(statusData.bufferCount) : 0,
                    });
                  }
                })
                .catch(() => { });
            }
          });
        }
      })
      .catch((err) => console.error("Failed to load hives:", err))
      .finally(() => setLoading(false));

    // Listen to external active hive changes (e.g. from BeeBot or AI Advisor)
    const handleExternalHiveChange = (e: any) => {
      const newHive = e?.detail?.hiveCode || (typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null);
      if (newHive && newHive !== selectedHiveCodeRef.current) {
        handleHiveChange(newHive);
      }
    };
    window.addEventListener("honeychain:active-hive-change" as any, handleExternalHiveChange);

    return () => {
      window.removeEventListener("honeychain:active-hive-change" as any, handleExternalHiveChange);
    };
  }, []);

  const handleHiveChange = (newCode: string) => {
    if (!newCode || newCode === selectedHiveCodeRef.current) return;
    selectedHiveCodeRef.current = newCode;
    setSelectedHiveCode(newCode);
    setScrubberStartPct(0);
    setScrubberEndPct(100);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_active_hive", newCode);
      window.dispatchEvent(
        new CustomEvent("honeychain:active-hive-change", { detail: { hiveCode: newCode } })
      );
    }

    // ── 0. Synchronously switch hardware & simulator state from cache (0ms instant sync) ──
    let cachedDevice = deviceStateMemoryCache.current[newCode];
    if (!cachedDevice && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(`honeychain_cache_device_state_${newCode}`);
        if (raw) cachedDevice = JSON.parse(raw);
      } catch (e) { }
    }
    if (cachedDevice) {
      setSimActive(cachedDevice.simActive);
      setSimStatus(cachedDevice.simStatus);
      setIotDeviceEnabled(cachedDevice.iotDeviceEnabled);
      setNetworkConnected(cachedDevice.networkConnected);
      setBufferCount(cachedDevice.bufferCount);
    } else {
      // Clean default state for unvisited hives (never inherit previous hive's connection flags)
      setSimActive(false);
      setSimStatus("STOPPED");
      setIotDeviceEnabled(true);
      setNetworkConnected(true);
      setBufferCount(0);
    }

    const rangeKey = (timeRange === "all" ? "30d" : timeRange) as "today" | "7d" | "30d";

    // 1. Check in-memory fast cache for 0ms instant hive switch
    const inMemory = telemetryMemoryCache.current[newCode];
    if (inMemory && inMemory.pointsByRange?.[rangeKey]) {
      setHistory(inMemory.pointsByRange[rangeKey]);
      setLatestReading(inMemory.latestPoint);
      setPacketLogs(inMemory.packetLogs);
      setLatestSource(inMemory.latestSource || "UNKNOWN");
      setTelemetryLoading(false);
      loadTelemetry(newCode, timeRange, true);
      return;
    }

    // 2. Check localStorage cache
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(`honeychain_cache_telemetry_${newCode}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          const isFresh = parsed?.cachedAt && (Date.now() - parsed.cachedAt < 2 * 60 * 60 * 1000);
          if (isFresh && parsed?.pointsByRange?.[rangeKey]) {
            setHistory(parsed.pointsByRange[rangeKey]);
            setLatestReading(parsed.latestPoint || null);
            setPacketLogs(parsed.packetLogs || []);
            setLatestSource(parsed.latestSource || "UNKNOWN");
            setTelemetryLoading(false);
            loadTelemetry(newCode, timeRange, true);
            return;
          }
        }
      } catch (e) { }
    }

    // 3. Not in cache yet: smoothly show skeleton loader for new hive (never flash "No reading")
    setHistory([]);
    setLatestReading(null);
    setPacketLogs([]);
    setTelemetryLoading(true);
    loadTelemetry(newCode, timeRange, false);
  };

  const handleRangeChange = (newRange: "today" | "7d" | "30d" | "all") => {
    setTimeRange(newRange);
    setScrubberStartPct(0);
    setScrubberEndPct(100);

    const targetKey = (newRange === "all" ? "30d" : newRange) as "today" | "7d" | "30d";

    // 1. INSTANT 0ms MEMORY LOOKUP
    const inMemory = telemetryMemoryCache.current[selectedHiveCodeRef.current];
    if (inMemory && inMemory.pointsByRange?.[targetKey]) {
      setHistory(inMemory.pointsByRange[targetKey]);
      if (inMemory.latestPoint) {
        setLatestReading(inMemory.latestPoint);
      }
      // Silent background sync to keep data realtime
      loadTelemetry(selectedHiveCodeRef.current, newRange, true);
      return;
    }

    // 2. Fallback if not yet loaded
    loadTelemetry(selectedHiveCodeRef.current, newRange, false);
  };

  // Delta background refresh: fetches only the 1 latest telemetry reading to conserve Supabase egress.
  // Tab resumption (isResume=true) forces a fresh read from the database, bypassing server cache.
  const syncLatestTelemetry = useCallback(async (isResume?: boolean) => {
    const activeCode = selectedHiveCodeRef.current;
    if (!activeCode) return;

    try {
      const res = await honeyApi.getHiveTelemetry(activeCode, 1, undefined, true, Boolean(isResume));
      if (res && res.readings && Array.isArray(res.readings) && res.readings.length > 0) {
        const latestItem = res.readings[0];
        // If latest reading ID matches what we already have, skip graph re-parsing!
        if (latestItem.id && latestItem.id === lastKnownReadingIdRef.current) {
          return;
        }
        lastKnownReadingIdRef.current = latestItem.id;

        const inMemory = telemetryMemoryCache.current[activeCode];
        const existingReadings = inMemory?.rawReadings || [];

        // Guard: If full history hasn't been loaded into memory yet, update latest reading factually
        // but never overwrite history with a single reading!
        if (existingReadings.length === 0) {
          const pt = parseReadingToPoint(latestItem, 0, "today");
          setLatestReading(pt);
          if (res.latestSource) setLatestSource(res.latestSource);
          if (res.edgeDiagnostics) setEdgeDiagnostics(res.edgeDiagnostics);
          return;
        }

        const alreadyExists = existingReadings.some((r: any) => r.id === latestItem.id);
        const updatedRaw = alreadyExists ? existingReadings : [...existingReadings, latestItem];
        if (updatedRaw.length > 500) updatedRaw.shift();

        const processed = processTelemetryData(updatedRaw, activeCode, Date.now(), res.edgeDiagnostics);
        processed.latestSource = res.latestSource || inMemory?.latestSource || "UNKNOWN";
        processed.edgeDiagnostics = res.edgeDiagnostics || inMemory?.edgeDiagnostics || null;
        telemetryMemoryCache.current[activeCode] = processed;

        if (selectedHiveCodeRef.current === activeCode) {
          if (res.latestSource) setLatestSource(res.latestSource);
          setEdgeDiagnostics(res.edgeDiagnostics || null);
          const rangeKey = (timeRange === "all" ? "30d" : timeRange) as "today" | "7d" | "30d";
          setHistory(processed.pointsByRange[rangeKey] || []);
          setLatestReading(processed.latestPoint);
          setPacketLogs(processed.packetLogs);
        }
      }
    } catch (err) {
      // silent jitter
    }
  }, [timeRange]);

  // Page-Visibility Aware polling: pauses entirely when tab is hidden, resumes with fresh snapshot immediately.
  useVisibilityPolling(syncLatestTelemetry, 8000, Boolean(selectedHiveCode));

  // Multi-tab or manual app data sync event handler
  useEffect(() => {
    const handleSync = () => syncLatestTelemetry(true);
    window.addEventListener("honeychain:data-sync", handleSync);
    return () => window.removeEventListener("honeychain:data-sync", handleSync);
  }, [syncLatestTelemetry]);

  // Auto-scroll packet terminal to bottom
  useEffect(() => {
    if (packetContainerRef.current) {
      packetContainerRef.current.scrollTop = packetContainerRef.current.scrollHeight;
    }
  }, [packetLogs]);

  // Current selected hive details from database list
  const currentHive = useMemo(() => {
    return hives.find((h) => h.hiveCode === selectedHiveCode) || hives[0] || null;
  }, [hives, selectedHiveCode]);

  // Latest measurement (strictly from real history or memory cache, NULL if no readings exist)
  const latest: TelemetryPoint | null = latestReading || (history.length > 0 ? history[history.length - 1] : null);
  const isFetching = loading || (telemetryLoading && !latest);

  // Real connection status derived strictly from database timestamp & telemetry source
  const connectionStatus = useMemo(() => {
    if (loading || (telemetryLoading && !latest)) {
      return {
        state: "LOADING",
        badgeText: isHi ? "डेटा लोड हो रहा है..." : "Syncing Telemetry...",
        colorClass: "bg-amber-50 text-amber-800",
        dotColor: "bg-amber-500 animate-pulse",
        updatedText: isHi ? "लाइव सेंसर से कनेक्ट किया जा रहा है..." : "Connecting to hive sensors...",
      };
    }

    if (!latest || !latest.timestamp) {
      return {
        state: "OFFLINE",
        badgeText: isHi ? "डिवाइस ऑफ़लाइन" : "Device Offline",
        colorClass: "bg-stone-100 text-stone-700",
        dotColor: "bg-stone-400",
        updatedText: isHi ? "सेंसर टेलीमेट्री की प्रतीक्षा है..." : "Awaiting hive sensor telemetry...",
      };
    }

    const readingTime = new Date(latest.timestamp).getTime();
    const diffMs = nowTime - readingTime;
    const diffSeconds = Math.max(0, Math.floor(diffMs / 1000));
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);

    let updatedText = "";
    if (diffSeconds < 15) {
      updatedText = isHi ? "अभी-अभी अपडेट हुआ" : "Updated just now";
    } else if (diffSeconds < 60) {
      updatedText = isHi ? `${diffSeconds} सेकंड पहले अपडेट हुआ` : `Updated ${diffSeconds} sec ago`;
    } else if (diffMinutes < 60) {
      updatedText = isHi ? `${diffMinutes} मिनट पहले अपडेट हुआ` : `Updated ${diffMinutes} min ago`;
    } else {
      updatedText = isHi ? `${diffHours} घंटे पहले अपडेट हुआ` : `Updated ${diffHours} hr ago`;
    }

    // 0. Hardware switched off -> Device Offline
    if (!iotDeviceEnabled) {
      return {
        state: "OFFLINE",
        badgeText: isHi ? "डिवाइस ऑफ़लाइन" : "Device Offline",
        colorClass: "bg-stone-100 text-stone-700",
        dotColor: "bg-stone-400",
        updatedText: isHi ? "सेंसर डिवाइस ऑफ़लाइन है" : "Sensor node offline",
      };
    }

    // 0.1 WiFi disconnected: local edge buffering active
    if (!networkConnected) {
      const hasBacklog = bufferCount > 0;
      return {
        state: hasBacklog ? "BUFFERING" : "OFFLINE",
        badgeText: hasBacklog
          ? (isHi ? `स्टोर्ड बफ़र (${bufferCount})` : `Stored Buffer (${bufferCount})`)
          : (isHi ? "डिवाइस ऑफ़लाइन" : "Device Offline"),
        colorClass: hasBacklog
          ? "bg-amber-50 text-amber-800"
          : "bg-stone-100 text-stone-700",
        dotColor: hasBacklog ? "bg-amber-500" : "bg-stone-400",
        updatedText: hasBacklog
          ? (isHi
            ? `वाइफ़ाई ऑफ़लाइन • ${bufferCount} पैकेट लोकल बफ़र में सुरक्षित`
            : `WiFi Disconnected • ${bufferCount} readings stored in local edge buffer`)
          : (isHi
            ? "वाइफ़ाई डिस्कनेक्टेड • एज स्टोरेज स्टैंडबाय"
            : "WiFi Disconnected • Edge storage standby"),
      };
    }

    // 1. Real Physical IoT Hardware Connected (verified hardware node transmits)
    if (latestSource === "ESP32_HARDWARE") {
      if (diffMinutes >= 15) {
        const hasBacklog = bufferCount > 0;
        return {
          state: hasBacklog ? "BUFFERING" : "OFFLINE",
          badgeText: hasBacklog
            ? (isHi ? `स्टोर्ड बफ़र (${bufferCount})` : `Stored Buffer (${bufferCount})`)
            : (isHi ? "डिवाइस ऑफ़लाइन" : "Device Offline"),
          colorClass: hasBacklog
            ? "bg-amber-50 text-amber-800"
            : "bg-stone-100 text-stone-700",
          dotColor: hasBacklog ? "bg-amber-500" : "bg-stone-400",
          updatedText: hasBacklog
            ? (isHi
              ? `हार्डवेयर ऑफ़लाइन • ${bufferCount} पैकेट लोकल बफ़र में सुरक्षित`
              : `Hardware signal lost • ${bufferCount} readings stored in local buffer`)
            : (isHi
              ? `हार्डवेयर सिग्नल खो गया (अंतिम: ${new Date(latest.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`
              : `Hardware signal lost (Last: ${new Date(latest.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`),
        };
      }
      return {
        state: "CONNECTED",
        badgeText: isHi ? "IoT कनेक्टेड" : "IoT Connected",
        colorClass: "bg-emerald-50 text-emerald-800",
        dotColor: "bg-emerald-500 pulse-dot",
        updatedText: isHi ? `${updatedText} • हार्डवेयर नोड` : `${updatedText} • Hardware Node`,
      };
    }

    // 2. Virtual Twin / Simulator Connected
    if (simActive) {
      const isDegraded = simStatus === "DEGRADED";
      return {
        state: "SIMULATED",
        badgeText: isDegraded
          ? (isHi ? "IoT सिम्युलेटेड (अस्थिर)" : "IoT Simulated (Degraded)")
          : (isHi ? "IoT सिम्युलेटेड" : "IoT Simulated"),
        colorClass: isDegraded
          ? "bg-amber-50 text-amber-800"
          : "bg-sky-50 text-sky-800",
        dotColor: isDegraded ? "bg-amber-500 animate-ping" : "bg-sky-500",
        updatedText: isHi
          ? `${updatedText} • 24/7 ट्विन`
          : `${updatedText} • Digital Twin`,
      };
    }

    // 3. Default when neither simulator is running nor physical hardware is transmitting -> Device Offline (or Stored Buffer if backlog exists)
    const hasBacklog = bufferCount > 0;
    return {
      state: hasBacklog ? "BUFFERING" : "OFFLINE",
      badgeText: hasBacklog
        ? (isHi ? `स्टोर्ड बफ़र (${bufferCount})` : `Stored Buffer (${bufferCount})`)
        : (isHi ? "डिवाइस ऑफ़लाइन" : "Device Offline"),
      colorClass: hasBacklog
        ? "bg-amber-50 text-amber-800"
        : "bg-stone-100 text-stone-700",
      dotColor: hasBacklog ? "bg-amber-500" : "bg-stone-400",
      updatedText: hasBacklog
        ? (isHi
          ? `वाइफ़ाई ऑफ़लाइन • ${bufferCount} पैकेट लोकल बफ़र में सुरक्षित`
          : `WiFi Disconnected • ${bufferCount} readings stored in local edge buffer`)
        : (isHi ? "सिम्युलेटर बंद है (कोई हार्डवेयर नहीं)" : "Simulator stopped (No hardware)"),
    };
  }, [latest, nowTime, isHi, loading, telemetryLoading, simActive, simStatus, latestSource, networkConnected, iotDeviceEnabled, bufferCount]);

  // Visible slice of real stored history controlled by the Timeline Scrubber
  const visibleHistory = useMemo<TelemetryPoint[]>(() => {
    const formatPoint = (p: TelemetryPoint, globalIdx: number): TelemetryPoint => {
      const time = p.timestamp ? new Date(p.timestamp) : new Date();
      const pointKey = p.pointKey || `pt_${p.id ?? globalIdx}_${time.getTime()}_${globalIdx}`;
      return {
        ...p,
        pointKey,
      };
    };

    if (history.length <= 2) {
      return history.map((p, idx) => formatPoint(p, idx));
    }
    const startIdx = Math.max(0, Math.floor((scrubberStartPct / 100) * history.length));
    const endIdx = Math.min(history.length, Math.ceil((scrubberEndPct / 100) * history.length));
    const slice = history.slice(startIdx, Math.max(startIdx + 2, endIdx));
    const target = slice.length > 0 ? slice : history;
    const baseOffset = slice.length > 0 ? startIdx : 0;
    return target.map((p, idx) => formatPoint(p, baseOffset + idx));
  }, [history, scrubberStartPct, scrubberEndPct]);

  // Modular, unified X-Axis tick distribution exclusively for 30 Days view across ALL hives
  const thirtyDayConfig = useMemo(() => {
    if (timeRange !== "30d" || !visibleHistory.length) {
      return { ticks: [] as string[], formatMap: new Map<string, string>() };
    }

    const formatMap = new Map<string, string>();
    const count = visibleHistory.length;
    const getDate = (p: TelemetryPoint) => (p.timestamp ? new Date(p.timestamp) : new Date());

    // Group first occurrences of each distinct calendar day in visibleHistory
    const dayBuckets: { pointKey: string; label: string }[] = [];
    const seenDays = new Set<string>();

    for (let i = 0; i < count; i++) {
      const p = visibleHistory[i];
      const d = getDate(p);
      const dateKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!seenDays.has(dateKey)) {
        seenDays.add(dateKey);
        const label = d.toLocaleDateString([], { month: "short", day: "numeric" });
        dayBuckets.push({ pointKey: p.pointKey, label });
      }
    }

    // Case 1: Multi-Day range (>= 2 distinct calendar days) -> ONLY clean calendar dates, never times!
    if (dayBuckets.length >= 2) {
      const maxTicks = 7;
      const ticks: string[] = [];

      if (dayBuckets.length <= maxTicks) {
        // Between 2 and 7 days: show each calendar day once at its start boundary
        dayBuckets.forEach((bucket) => {
          ticks.push(bucket.pointKey);
          formatMap.set(bucket.pointKey, bucket.label);
        });
      } else {
        // More than 7 days (e.g. up to 30 days): evenly sample 6-7 dates across the range
        const step = (dayBuckets.length - 1) / (maxTicks - 1);
        for (let i = 0; i < maxTicks; i++) {
          const bIdx = Math.min(dayBuckets.length - 1, Math.round(i * step));
          const bucket = dayBuckets[bIdx];
          if (!ticks.includes(bucket.pointKey)) {
            ticks.push(bucket.pointKey);
            formatMap.set(bucket.pointKey, bucket.label);
          }
        }
      }

      return { ticks, formatMap };
    }

    // Case 2: Single-Day range (all readings in visibleHistory fall on the exact same calendar day)
    // Evenly space 4 to 5 clean hourly time marks (e.g. 09:00 AM, 12:00 PM, 03:00 PM)
    const targetCount = Math.min(5, count);
    const ticks: string[] = [];
    const step = count > 1 ? (count - 1) / (targetCount - 1) : 0;

    for (let i = 0; i < targetCount; i++) {
      const idx = Math.min(count - 1, Math.round(i * step));
      const p = visibleHistory[idx];
      if (!ticks.includes(p.pointKey)) {
        ticks.push(p.pointKey);
        const d = getDate(p);
        formatMap.set(p.pointKey, d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      }
    }

    return { ticks, formatMap };
  }, [visibleHistory, timeRange]);

  // Track cursor Y coordinate so tooltip card stays directly to the right of the mouse cursor (Crypto/TradingView style)
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartMouseY, setChartMouseY] = useState<number | null>(null);

  // ─── Touch Pinch-to-Zoom (Stretch & Shrink Graph with 2 Fingers) ────────────
  const [isPinching, setIsPinching] = useState(false);
  const pinchRangeRef = useRef({ start: scrubberStartPct, end: scrubberEndPct });
  pinchRangeRef.current = { start: scrubberStartPct, end: scrubberEndPct };

  const historyLengthRef = useRef(history.length);
  historyLengthRef.current = history.length;

  const pinchStateRef = useRef<{
    initialDistance: number;
    initialCenterX: number;
    initialStartPct: number;
    initialEndPct: number;
    focalPct: number;
    containerWidth: number;
  } | null>(null);

  const rafPinchIdRef = useRef<number | null>(null);
  const pendingPinchRangeRef = useRef<{ start: number; end: number } | null>(null);
  const wasPinchingRef = useRef(false);
  const pinchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const container = chartContainerRef.current;
    if (!container) return;

    let isGestureActive = false;
    let singleTouchStartY = 0;
    let singleTouchLastY = 0;
    let isVerticalScroll = false;

    const getTouchDist = (e: TouchEvent) => {
      if (e.touches.length < 2) return 0;
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      return Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
    };

    const getTouchCenter = (e: TouchEvent) => {
      if (e.touches.length < 2) return 0;
      return (e.touches[0].clientX + e.touches[1].clientX) / 2;
    };

    const onTouchStart = (e: TouchEvent) => {
      // 1. Two or more fingers: UNCONDITIONALLY prevent default & stop propagation
      // This immediately stops the browser compositor from initiating native viewport pinch-zoom!
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();

        isGestureActive = true;
        isVerticalScroll = false;
        setChartMouseY(null);
        wasPinchingRef.current = true;

        if (pinchTimeoutRef.current) {
          clearTimeout(pinchTimeoutRef.current);
          pinchTimeoutRef.current = null;
        }

        const dist = getTouchDist(e);
        const centerX = getTouchCenter(e);
        const rect = container.getBoundingClientRect();
        const containerWidth = rect.width > 0 ? rect.width : 300;
        const focalPct = Math.max(0, Math.min(1, (centerX - rect.left) / containerWidth));

        pinchStateRef.current = {
          initialDistance: Math.max(10, dist),
          initialCenterX: centerX,
          initialStartPct: pinchRangeRef.current.start,
          initialEndPct: pinchRangeRef.current.end,
          focalPct,
          containerWidth,
        };
        setIsPinching(true);
      } else if (e.touches.length === 1) {
        singleTouchStartY = e.touches[0].clientY;
        singleTouchLastY = singleTouchStartY;
        isVerticalScroll = false;
        if (isGestureActive) {
          pinchStateRef.current = null;
        }
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      // 2. Multi-touch: unconditionally prevent browser zoom on every move event
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        isGestureActive = true;

        // If pinch state was not yet initialized, initialize now
        if (!pinchStateRef.current) {
          const dist = getTouchDist(e);
          const centerX = getTouchCenter(e);
          const rect = container.getBoundingClientRect();
          const containerWidth = rect.width > 0 ? rect.width : 300;
          const focalPct = Math.max(0, Math.min(1, (centerX - rect.left) / containerWidth));

          pinchStateRef.current = {
            initialDistance: Math.max(10, dist),
            initialCenterX: centerX,
            initialStartPct: pinchRangeRef.current.start,
            initialEndPct: pinchRangeRef.current.end,
            focalPct,
            containerWidth,
          };
          setIsPinching(true);
          return;
        }

        const state = pinchStateRef.current;
        const currentDist = getTouchDist(e);
        const currentCenterX = getTouchCenter(e);

        if (state.initialDistance <= 0 || currentDist <= 0) return;

        // Scale factor: spreading fingers zooms IN (stretches), bringing fingers closer zooms OUT (shrinks)
        const scale = currentDist / state.initialDistance;
        if (!Number.isFinite(scale) || scale <= 0) return;

        const initialWindow = Math.max(1, state.initialEndPct - state.initialStartPct);
        const newWindow = initialWindow / scale;

        // Keep at least 5 data points or 2% of history in view
        const hLen = Math.max(historyLengthRef.current, 1);
        const minPoints = Math.min(5, Math.max(2, hLen));
        const minRangePct = Math.max(2, (minPoints / hLen) * 100);
        const clampedWindow = Math.max(minRangePct, Math.min(100, newWindow));

        // Focal point tracking
        const focalDataPct = state.initialStartPct + state.focalPct * initialWindow;
        const rect = container.getBoundingClientRect();
        const currentFocalPct = rect.width > 0
          ? Math.max(0, Math.min(1, (currentCenterX - rect.left) / rect.width))
          : state.focalPct;

        let newStart = focalDataPct - currentFocalPct * clampedWindow;
        let newEnd = newStart + clampedWindow;

        // Clamping to [0, 100] while maintaining window size
        if (newStart < 0) {
          newStart = 0;
          newEnd = Math.min(100, clampedWindow);
        } else if (newEnd > 100) {
          newEnd = 100;
          newStart = Math.max(0, 100 - clampedWindow);
        }

        const roundedStart = Math.max(0, Math.min(100, Math.round(newStart * 10) / 10));
        const roundedEnd = Math.max(0, Math.min(100, Math.round(newEnd * 10) / 10));

        pendingPinchRangeRef.current = { start: roundedStart, end: roundedEnd };

        if (rafPinchIdRef.current === null) {
          rafPinchIdRef.current = requestAnimationFrame(() => {
            rafPinchIdRef.current = null;
            if (pendingPinchRangeRef.current) {
              setScrubberStartPct(pendingPinchRangeRef.current.start);
              setScrubberEndPct(pendingPinchRangeRef.current.end);
            }
          });
        }
      } else if (e.touches.length === 1 && !isGestureActive) {
        // Single finger swipe scrolls the page vertically
        const curY = e.touches[0].clientY;
        const diffY = curY - singleTouchStartY;

        if (!isVerticalScroll && Math.abs(diffY) > 8) {
          isVerticalScroll = true;
        }

        if (isVerticalScroll) {
          const stepY = singleTouchLastY - curY;
          window.scrollBy(0, stepY);
          singleTouchLastY = curY;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
      }

      if (e.touches.length < 2 && pinchStateRef.current) {
        pinchStateRef.current = null;
        if (rafPinchIdRef.current !== null) {
          cancelAnimationFrame(rafPinchIdRef.current);
          rafPinchIdRef.current = null;
        }
        if (pendingPinchRangeRef.current) {
          setScrubberStartPct(pendingPinchRangeRef.current.start);
          setScrubberEndPct(pendingPinchRangeRef.current.end);
          pendingPinchRangeRef.current = null;
        }
      }

      if (e.touches.length === 0) {
        isVerticalScroll = false;
        pinchTimeoutRef.current = setTimeout(() => {
          setIsPinching(false);
          isGestureActive = false;
          wasPinchingRef.current = false;
        }, 200);
      }
    };

    const onTouchCancel = onTouchEnd;

    // Laptop trackpad pinch gesture (Windows Precision Touchpad / macOS Trackpad)
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        // Prevent default browser page zoom!
        e.preventDefault();
        e.stopPropagation();

        if (historyLengthRef.current <= 2) return;

        setChartMouseY(null);
        setIsPinching(true);

        if (pinchTimeoutRef.current) {
          clearTimeout(pinchTimeoutRef.current);
        }
        pinchTimeoutRef.current = setTimeout(() => {
          setIsPinching(false);
        }, 350);

        const curStart = pinchRangeRef.current.start;
        const curEnd = pinchRangeRef.current.end;
        const curWindow = Math.max(1, curEnd - curStart);

        // e.deltaY < 0: spreading fingers (zoom in / stretch graph)
        // e.deltaY > 0: pinching fingers together (zoom out / shrink graph)
        const clampedDelta = Math.max(-50, Math.min(50, e.deltaY));
        const zoomFactor = Math.exp(-clampedDelta * 0.015);
        if (!Number.isFinite(zoomFactor) || zoomFactor <= 0) return;

        const newWindow = curWindow / zoomFactor;

        const hLen = Math.max(historyLengthRef.current, 1);
        const minPoints = Math.min(5, Math.max(2, hLen));
        const minRangePct = Math.max(2, (minPoints / hLen) * 100);
        const clampedWindow = Math.max(minRangePct, Math.min(100, newWindow));

        // Focal point preservation under current mouse cursor position
        const rect = container.getBoundingClientRect();
        const focalPct = rect.width > 0
          ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
          : 0.5;

        const focalDataPct = curStart + focalPct * curWindow;

        let newStart = focalDataPct - focalPct * clampedWindow;
        let newEnd = newStart + clampedWindow;

        if (newStart < 0) {
          newStart = 0;
          newEnd = Math.min(100, clampedWindow);
        } else if (newEnd > 100) {
          newEnd = 100;
          newStart = Math.max(0, 100 - clampedWindow);
        }

        const roundedStart = Math.max(0, Math.min(100, Math.round(newStart * 10) / 10));
        const roundedEnd = Math.max(0, Math.min(100, Math.round(newEnd * 10) / 10));

        pendingPinchRangeRef.current = { start: roundedStart, end: roundedEnd };
        pinchRangeRef.current = { start: roundedStart, end: roundedEnd };

        if (rafPinchIdRef.current === null) {
          rafPinchIdRef.current = requestAnimationFrame(() => {
            rafPinchIdRef.current = null;
            if (pendingPinchRangeRef.current) {
              setScrubberStartPct(pendingPinchRangeRef.current.start);
              setScrubberEndPct(pendingPinchRangeRef.current.end);
            }
          });
        }
      }
    };

    const onWindowWheel = (e: WheelEvent) => {
      if (e.ctrlKey && container.contains(e.target as Node)) {
        e.preventDefault();
      }
    };

    // Safari iOS gesture prevention
    const onGesture = (e: Event) => {
      e.preventDefault();
    };

    const onWindowGesture = (e: Event) => {
      if (isGestureActive) {
        e.preventDefault();
      }
    };

    container.addEventListener("touchstart", onTouchStart, { passive: false, capture: true });
    container.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    container.addEventListener("touchend", onTouchEnd, { passive: false, capture: true });
    container.addEventListener("touchcancel", onTouchCancel, { passive: false, capture: true });
    container.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("wheel", onWindowWheel, { passive: false });
    container.addEventListener("gesturestart", onGesture, { passive: false });
    container.addEventListener("gesturechange", onGesture, { passive: false });
    window.addEventListener("gesturestart", onWindowGesture, { passive: false });
    window.addEventListener("gesturechange", onWindowGesture, { passive: false });

    return () => {
      container.removeEventListener("touchstart", onTouchStart, { capture: true });
      container.removeEventListener("touchmove", onTouchMove, { capture: true });
      container.removeEventListener("touchend", onTouchEnd, { capture: true });
      container.removeEventListener("touchcancel", onTouchCancel, { capture: true });
      container.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("wheel", onWindowWheel);
      container.removeEventListener("gesturestart", onGesture);
      container.removeEventListener("gesturechange", onGesture);
      window.removeEventListener("gesturestart", onWindowGesture);
      window.removeEventListener("gesturechange", onWindowGesture);
      if (rafPinchIdRef.current !== null) {
        cancelAnimationFrame(rafPinchIdRef.current);
      }
      if (pinchTimeoutRef.current) {
        clearTimeout(pinchTimeoutRef.current);
      }
    };
  }, [setScrubberStartPct, setScrubberEndPct]);
  // Stable, calibrated physical Y-axis domains:
  // Designed so Y-axis tick values stay static and do not jitter or jump on minor reading changes,
  // expanding only when significant real physical variations occur.
  const yAxisScale = useMemo(() => {
    const key =
      activeSensorTab === "temp"
        ? "temperature"
        : activeSensorTab === "humidity"
          ? "humidity"
          : "weight";

    const values = visibleHistory
      .map((p) => Number(p[key]))
      .filter((v) => Number.isFinite(v));

    let lower = 0;
    let upper = 100;
    let step = 5;

    if (activeSensorTab === "temp") {
      // Normal brood temperature is ~34.5°C - 35.5°C; apiary operating range is 20°C - 40°C.
      const dataMin = values.length ? Math.min(...values) : 34;
      const dataMax = values.length ? Math.max(...values) : 36;
      step = 5;
      lower = Math.min(20, Math.floor(dataMin / step) * step);
      upper = Math.max(40, Math.ceil(dataMax / step) * step);
    } else if (activeSensorTab === "humidity") {
      // Normal hive humidity is ~50% - 70%; baseline range [30%, 80%] with 10% steps.
      const dataMin = values.length ? Math.min(...values) : 55;
      const dataMax = values.length ? Math.max(...values) : 65;
      step = 10;
      lower = Math.max(0, Math.min(30, Math.floor(dataMin / step) * step));
      upper = Math.min(100, Math.max(80, Math.ceil(dataMax / step) * step));
    } else {
      // Weight: Adaptive calibrated beehive scale range so diurnal foraging gain & night curing drops are visible
      const dataMin = values.length ? Math.min(...values) : 34;
      const dataMax = values.length ? Math.max(...values) : 38;
      const range = dataMax - dataMin;
      if (range <= 2.5) {
        // Tight diurnal window: 0.5kg increments around active hive weight
        step = 0.5;
        lower = Math.max(0, Math.floor((dataMin - 0.5) * 2) / 2);
        upper = Math.ceil((dataMax + 0.5) * 2) / 2;
        if (upper - lower < 2.0) {
          lower = Math.max(0, lower - 0.5);
          upper = upper + 0.5;
        }
      } else if (range <= 8) {
        step = 1;
        lower = Math.max(0, Math.floor(dataMin - 1));
        upper = Math.ceil(dataMax + 1);
      } else {
        step = 5;
        lower = Math.max(0, Math.floor(dataMin / step) * step);
        upper = Math.ceil(dataMax / step) * step;
      }
    }

    const ticks: number[] = [];
    for (let t = lower; t <= upper + 0.001; t += step) {
      ticks.push(Math.round(t * 10) / 10);
    }

    const strokeColor =
      activeSensorTab === "temp"
        ? "#d97706"
        : activeSensorTab === "humidity"
          ? "#2563eb"
          : "#059669";

    const fillColor =
      activeSensorTab === "temp"
        ? "#f59e0b"
        : activeSensorTab === "humidity"
          ? "#3b82f6"
          : "#10b981";

    const unit = activeSensorTab === "temp" ? "°C" : activeSensorTab === "humidity" ? "%" : "kg";

    // Dynamic dot radius based on density of data points
    const dotRadius = visibleHistory.length > 100 ? 2.5 : visibleHistory.length > 40 ? 3 : 3.5;

    return {
      domain: [lower, upper] as [number, number],
      ticks,
      step,
      strokeColor,
      fillColor,
      unit,
      dotRadius,
    };
  }, [visibleHistory, activeSensorTab]);

  // Empty state when no hives exist
  if (!loading && hives.length === 0) {
    return (
      <div className="space-y-6 page-enter pb-12 w-full max-w-5xl mx-auto min-w-0">
        <div className="p-8 sm:p-14 text-center rounded-3xl border border-dashed border-amber-300 bg-white/90 shadow-xs max-w-lg mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4 border border-amber-200 shadow-2xs">
            <Cpu size={32} />
          </div>
          <h3 className="font-extrabold text-lg text-amber-950">
            {isHi ? "कोई छत्ता पंजीकृत नहीं है" : "No Beehives Registered"}
          </h3>
          <p className="text-xs sm:text-sm text-amber-900/70 mt-1.5 max-w-sm mx-auto leading-relaxed">
            {isHi
              ? "सेंसर डेटा देखने के लिए कृपया पहले एक छत्ता पंजीकृत करें।"
              : "Please register a hive first to view real sensor telemetry measurements."}
          </p>
          <Link
            href="/dashboard/beekeeper/hives"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-2xl bg-amber-800 text-white font-bold text-xs sm:text-sm hover:bg-amber-900 transition-all shadow-sm"
          >
            <PlusCircle size={16} />
            <span>{isHi ? "छत्ता जोड़ें" : "Register Hive"}</span>
          </Link>
        </div>
      </div>
    );
  }

  const isVirtualConnected = simActive && networkConnected;

  return (
    <div className="space-y-6 page-enter pb-16 w-full max-w-6xl mx-auto min-w-0">
      {/* ─── 1. HIVE IDENTITY & CONNECTION STATUS HEADER ──────────────────── */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200/90 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Left: Hive Name, Crop/Flora, Real Status */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center text-2xl shrink-0 shadow-2xs">
              🐝
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight font-[family-name:var(--font-outfit)]">
                  {currentHive?.hiveCode || selectedHiveCode || (isHi ? "छत्ता लोड हो रहा है..." : "Loading Hive...")}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${connectionStatus.colorClass}`}
                >
                  <span className={`w-2 h-2 rounded-full ${connectionStatus.dotColor} ${connectionStatus.state === "CONNECTED" ? "pulse-dot" : ""}`} />
                  <span>{connectionStatus.badgeText}</span>
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1 flex-wrap">
                <span className="font-semibold text-amber-900">
                  {currentHive?.flowerSource || (isHi ? "सामान्य वनस्पति" : "Flora Unspecified")}
                </span>
                <span>•</span>
                <span>{connectionStatus.updatedText}</span>
              </div>
            </div>
          </div>

          {/* Right: Uplink Status Toggle + Manual Sync + Hive Selector */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap shrink-0">
            {/* Professional IoT Hardware Power & Rural Edge Buffer Simulation Toggle */}
            <button
              type="button"
              onClick={
                !iotDeviceEnabled
                  ? handleToggleHardware
                  : isVirtualConnected
                    ? handleToggleNetwork
                    : (!simActive ? handleToggleSimulator : handleToggleNetwork)
              }
              disabled={simLoading}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold transition-all shadow-2xs cursor-pointer select-none shrink-0 whitespace-nowrap ${!iotDeviceEnabled
                ? "bg-stone-100 text-stone-700 border border-stone-300 hover:bg-stone-200"
                : isVirtualConnected
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100/70"
                  : "bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100"
                } ${simLoading ? "opacity-75 cursor-wait" : "active:scale-95"}`}
              title={
                !iotDeviceEnabled
                  ? (isHi ? "हार्डवेयर पावर बंद है • पावर ऑन करने के लिए क्लिक करें" : "Hardware Power Disabled • Click to Power ON")
                  : isVirtualConnected
                    ? (isHi ? "वर्चुअल छत्ता डिस्कनेक्ट करें • ग्रामीण नेटवर्क ड्रॉप सिम्युलेट करने के लिए क्लिक करें" : "Disconnect Virtual Hive • Click to simulate rural offline buffering")
                    : (isHi ? "वर्चुअल छत्ता कनेक्ट करें • पुनः कनेक्ट करने और बफ़र डेटा क्लाउड में सिंक करने के लिए क्लिक करें" : "Connect Virtual Hive • Click to reconnect and flush edge buffer to cloud")
              }
            >
              {simLoading ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                  <span>{isHi ? "सिंक हो रहा है..." : "Syncing..."}</span>
                </>
              ) : !iotDeviceEnabled ? (
                <>
                  <PowerOff size={13} className="text-stone-500" />
                  <span>{isHi ? "पावर बंद (डिवाइस निष्क्रिय)" : "Power Disabled"}</span>
                </>
              ) : isVirtualConnected ? (
                <>
                  <Wifi size={13} className="text-emerald-600" />
                  <span>{isHi ? "वर्चुअल छत्ता डिस्कनेक्ट करें" : "Disconnect Virtual Hive"}</span>
                </>
              ) : (
                <>
                  <WifiOff size={13} className="text-amber-600" />
                  <span>{isHi ? "वर्चुअल छत्ता कनेक्ट करें" : "Connect Virtual Hive"}</span>
                </>
              )}
            </button>

            {/* Hive Selector */}
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-2xl shrink-0">
              <span className="text-xs font-bold text-gray-500 whitespace-nowrap">
                {isHi ? "छत्ता चुनें:" : "Select Hive:"}
              </span>
              <select
                value={selectedHiveCode}
                onChange={(e) => handleHiveChange(e.target.value)}
                className="text-xs font-bold text-gray-900 bg-transparent focus:outline-none cursor-pointer pr-1 max-w-[200px] sm:max-w-xs truncate"
              >
                {hives.map((h) => (
                  <option key={h.id} value={h.hiveCode}>
                    {h.hiveCode} • {h.flowerSource || "Flora"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sync Success / Offline Notification Banner */}
        {syncSuccessToast && (
          <div
            className={`w-full text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center justify-between gap-2 shadow-xs animate-in slide-in-from-top-1 mt-3 ${networkConnected
              ? "bg-emerald-50 border border-emerald-300 text-emerald-900"
              : "bg-amber-50 border border-amber-300 text-amber-900"
              }`}
          >
            <div className="flex items-center gap-2.5">
              {networkConnected ? (
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
              ) : (
                <Radio size={16} className="text-amber-700 shrink-0" />
              )}
              <span>{syncSuccessToast}</span>
            </div>
            <button
              onClick={() => setSyncSuccessToast(null)}
              className={`font-bold text-sm px-1.5 cursor-pointer rounded-lg transition-colors ${networkConnected
                ? "text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100/50"
                : "text-amber-700 hover:text-amber-900 hover:bg-amber-100/50"
                }`}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {simError && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-2xl text-xs flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 font-bold text-sm">⚠️</span>
            <span>{simError}</span>
          </div>
          <button
            onClick={() => setSimError(null)}
            className="text-amber-800 hover:text-amber-950 font-bold px-2 py-1 rounded-lg hover:bg-amber-100 transition-colors cursor-pointer text-xs"
          >
            ✕
          </button>
        </div>
      )}

      {/* ─── 2. PRIMARY SENSOR CARDS (FACTS ONLY - NO INTERPRETATIONS) ─────── */}
      <div>
        <div className="flex items-center justify-between mb-2.5 sm:mb-3 px-0.5">
          <h2 className="text-[11px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider truncate">
            {isHi ? "वर्तमान छत्ता डेटा" : "Current Hive Data"}
          </h2>
          {isFetching ? (
            <span className="h-3.5 w-24 sm:w-32 rounded skeleton shrink-0 ml-2" />
          ) : latest ? (
            <span className="text-[10px] sm:text-[11px] text-gray-400 font-mono shrink-0 ml-2">
              <span className="hidden sm:inline">Timestamp: </span>{new Date(latest.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:gap-4">
          {/* Card 1: Temperature */}
          <div className="bg-white p-2.5 xs:p-3 sm:p-3.5 md:p-4 lg:p-5 xl:p-6 rounded-2xl lg:rounded-3xl border border-gray-200/90 shadow-2xs hover:border-amber-300 transition-all flex flex-col justify-between overflow-hidden min-w-0">
            <div className="flex items-start justify-between min-w-0">
              <div className="space-y-0.5 sm:space-y-1 min-w-0 w-full">
                <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 min-w-0">
                  <Thermometer size={13} className="text-amber-600 sm:w-[15px] sm:h-[15px] shrink-0" />
                  <span className="truncate xl:hidden">{isHi ? "तापमान" : "Temp"}</span>
                  <span className="truncate hidden xl:inline">{isHi ? "तापमान" : "Temperature"}</span>
                </span>
                <div className="pt-1 sm:pt-2 min-w-0">
                  {isFetching ? (
                    <div className="h-6 xs:h-7 sm:h-8 lg:h-9 w-16 xs:w-20 sm:w-28 rounded-lg skeleton my-0.5" />
                  ) : latest ? (
                    <div className="flex items-baseline gap-0.5 sm:gap-1 min-w-0">
                      <span className="text-lg xs:text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-black text-gray-950 font-mono tracking-tight whitespace-nowrap leading-tight">
                        {latest.temperature.toFixed(1)}
                      </span>
                      <span className="text-xs sm:text-sm lg:text-base font-bold text-gray-600 shrink-0">°C</span>
                    </div>
                  ) : (
                    <div className="text-[11px] sm:text-base font-bold text-gray-400 py-0.5 sm:py-1 truncate">
                      {isHi ? "उपलब्ध नहीं" : "No reading"}
                    </div>
                  )}
                </div>
              </div>

              <div className="w-8 h-8 sm:w-9 sm:h-9 xl:w-11 xl:h-11 hidden min-[480px]:flex rounded-xl xl:rounded-2xl bg-amber-50 text-amber-700 items-center justify-center border border-amber-200/80 shadow-2xs shrink-0 ml-1.5 sm:ml-2">
                <Thermometer size={16} className="xl:w-5 xl:h-5" />
              </div>
            </div>

            <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] sm:text-xs text-gray-400 min-w-0">
              <span className="truncate text-gray-400 text-[9px] sm:text-[11px]">
                <span className="xl:hidden">{isHi ? "सेंसर" : "Sensor"}</span>
                <span className="hidden xl:inline">{isHi ? "सेंसर माप" : "Sensor reading"}</span>
              </span>
              <span className="font-mono text-[9px] sm:text-[11px] text-gray-500 font-semibold truncate ml-1 shrink-0">
                DHT-11
              </span>
            </div>
          </div>

          {/* Card 2: Humidity */}
          <div className="bg-white p-2.5 xs:p-3 sm:p-3.5 md:p-4 lg:p-5 xl:p-6 rounded-2xl lg:rounded-3xl border border-gray-200/90 shadow-2xs hover:border-blue-300 transition-all flex flex-col justify-between overflow-hidden min-w-0">
            <div className="flex items-start justify-between min-w-0">
              <div className="space-y-0.5 sm:space-y-1 min-w-0 w-full">
                <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 min-w-0">
                  <Droplets size={13} className="text-blue-600 sm:w-[15px] sm:h-[15px] shrink-0" />
                  <span className="truncate">{isHi ? "नमी" : "Humidity"}</span>
                </span>
                <div className="pt-1 sm:pt-2 min-w-0">
                  {isFetching ? (
                    <div className="h-6 xs:h-7 sm:h-8 lg:h-9 w-16 xs:w-20 sm:w-28 rounded-lg skeleton my-0.5" />
                  ) : latest ? (
                    <div className="flex items-baseline gap-0.5 sm:gap-1 min-w-0">
                      <span className="text-lg xs:text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-black text-gray-950 font-mono tracking-tight whitespace-nowrap leading-tight">
                        {latest.humidity.toFixed(1)}
                      </span>
                      <span className="text-xs sm:text-sm lg:text-base font-bold text-gray-600 shrink-0">%</span>
                    </div>
                  ) : (
                    <div className="text-[11px] sm:text-base font-bold text-gray-400 py-0.5 sm:py-1 truncate">
                      {isHi ? "उपलब्ध नहीं" : "No reading"}
                    </div>
                  )}
                </div>
              </div>

              <div className="w-8 h-8 sm:w-9 sm:h-9 xl:w-11 xl:h-11 hidden min-[480px]:flex rounded-xl xl:rounded-2xl bg-blue-50 text-blue-700 items-center justify-center border border-blue-200/80 shadow-2xs shrink-0 ml-1.5 sm:ml-2">
                <Droplets size={16} className="xl:w-5 xl:h-5" />
              </div>
            </div>

            <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] sm:text-xs text-gray-400 min-w-0">
              <span className="truncate text-gray-400 text-[9px] sm:text-[11px]">
                <span className="xl:hidden">{isHi ? "सेंसर" : "Sensor"}</span>
                <span className="hidden xl:inline">{isHi ? "सेंसर माप" : "Sensor reading"}</span>
              </span>
              <span className="font-mono text-[9px] sm:text-[11px] text-gray-500 font-semibold truncate ml-1 shrink-0">
                DHT-11
              </span>
            </div>
          </div>

          {/* Card 3: Hive Weight */}
          <div className="bg-white p-2.5 xs:p-3 sm:p-3.5 md:p-4 lg:p-5 xl:p-6 rounded-2xl lg:rounded-3xl border border-gray-200/90 shadow-2xs hover:border-emerald-300 transition-all flex flex-col justify-between overflow-hidden min-w-0">
            <div className="flex items-start justify-between min-w-0">
              <div className="space-y-0.5 sm:space-y-1 min-w-0 w-full">
                <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 min-w-0">
                  <Scale size={13} className="text-emerald-600 sm:w-[15px] sm:h-[15px] shrink-0" />
                  <span className="truncate xl:hidden">{isHi ? "वजन" : "Weight"}</span>
                  <span className="truncate hidden xl:inline">{isHi ? "छत्ते का वजन" : "Hive Weight"}</span>
                </span>
                <div className="pt-1 sm:pt-2 min-w-0">
                  {isFetching ? (
                    <div className="h-6 xs:h-7 sm:h-8 lg:h-9 w-16 xs:w-20 sm:w-28 rounded-lg skeleton my-0.5" />
                  ) : latest ? (
                    <div className="flex items-baseline gap-0.5 sm:gap-1 min-w-0">
                      <span className="text-lg xs:text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-black text-gray-950 font-mono tracking-tight whitespace-nowrap leading-tight">
                        {latest.weight.toFixed(2)}
                      </span>
                      <span className="text-xs sm:text-sm lg:text-base font-bold text-gray-600 shrink-0">kg</span>
                    </div>
                  ) : (
                    <div className="text-[11px] sm:text-base font-bold text-gray-400 py-0.5 sm:py-1 truncate">
                      {isHi ? "उपलब्ध नहीं" : "No reading"}
                    </div>
                  )}
                </div>
              </div>

              <div className="w-8 h-8 sm:w-9 sm:h-9 xl:w-11 xl:h-11 hidden min-[480px]:flex rounded-xl xl:rounded-2xl bg-emerald-50 text-emerald-700 items-center justify-center border border-emerald-200/80 shadow-2xs shrink-0 ml-1.5 sm:ml-2">
                <Scale size={16} className="xl:w-5 xl:h-5" />
              </div>
            </div>

            <div className="mt-2 sm:mt-3 pt-1.5 sm:pt-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] sm:text-xs text-gray-400 min-w-0">
              <span className="truncate text-gray-400 text-[9px] sm:text-[11px]">
                <span className="xl:hidden">{isHi ? "सेंसर" : "Sensor"}</span>
                <span className="hidden xl:inline">{isHi ? "सेंसर माप" : "Sensor reading"}</span>
              </span>
              <span className="font-mono text-[9px] sm:text-[11px] text-gray-500 font-semibold truncate ml-1 shrink-0">
                HX-711
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 3. HISTORICAL SENSOR GRAPH (REAL STORED READINGS ONLY) ────────── */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-5">
        {/* Graph Header: Title + Timeline + Metric Selectors */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-gray-100">
          <div>
            <h3 className="text-base font-extrabold text-gray-900 font-[family-name:var(--font-outfit)]">
              {isHi ? "सेंसर इतिहास" : "Sensor History"}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {latestSource === "DIGITAL_TWIN_SIMULATOR"
                ? (isHi ? "24/7 कैलिब्रेटेड डिजिटल ट्विन से टेलीमेट्री" : "Telemetry generated by calibrated 24/7 Digital Twin")
                : (isHi ? "हार्डवेयर सेंसर नोड से वास्तविक माप • स्थिर कैलिब्रेटेड स्केल" : "Verified hardware IoT node telemetry • Static Calibrated Scale")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Time Range Filter: Today / 7 Days / 30 Days */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              {(
                [
                  { id: "today", label: isHi ? "आज" : "Today" },
                  { id: "7d", label: isHi ? "7 दिन" : "7 Days" },
                  { id: "30d", label: isHi ? "30 दिन" : "30 Days" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleRangeChange(t.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${timeRange === t.id
                    ? "bg-white text-gray-900 shadow-2xs"
                    : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Metric Switcher: Temperature / Humidity / Weight */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              {(
                [
                  { id: "temp", label: isHi ? "🌡️ तापमान" : "🌡️ Temp" },
                  { id: "humidity", label: isHi ? "💧 नमी" : "💧 Humidity" },
                  { id: "weight", label: isHi ? "⚖️ वजन" : "⚖️ Weight" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSensorTab(tab.id)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${activeSensorTab === tab.id
                    ? "bg-white text-gray-900 shadow-2xs font-extrabold"
                    : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Quick Reset Zoom Button (visible when zoomed in/out via pinch or slider) */}
            {(scrubberStartPct > 0 || scrubberEndPct < 100) && (
              <button
                type="button"
                onClick={() => {
                  setScrubberStartPct(0);
                  setScrubberEndPct(100);
                }}
                className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-all flex items-center gap-1 cursor-pointer shadow-2xs active:scale-95"
                title={isHi ? "ज़ूम रीसेट करें (पूर्ण समयरेखा देखें)" : "Reset zoom to full timeline"}
              >
                <span>↺</span>
                <span>{isHi ? "रीसेट" : "Reset Zoom"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Graph Render Area */}
        <div
          ref={chartContainerRef}
          onMouseMove={(e) => {
            if (chartContainerRef.current) {
              const rect = chartContainerRef.current.getBoundingClientRect();
              setChartMouseY(e.clientY - rect.top);
            }
          }}
          onMouseLeave={() => setChartMouseY(null)}
          style={{ touchAction: "none" }}
          className={`w-full h-72 sm:h-80 lg:h-88 relative select-none cursor-crosshair overflow-hidden [&_*]:touch-none transition-[box-shadow] duration-200 ${isPinching ? "ring-2 ring-amber-400/90 rounded-2xl shadow-inner" : ""
            }`}
        >
          {telemetryLoading && history.length <= 1 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
              <p className="text-xs font-semibold">{isHi ? "सेंसर डेटा लोड हो रहा है..." : "Loading sensor data..."}</p>
            </div>
          ) : history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2 border border-dashed border-gray-200 rounded-2xl p-6 text-center">
              <Clock size={28} className="text-gray-300" />
              <p className="text-xs font-bold text-gray-600">
                {isHi ? "इस अवधि के लिए कोई ऐतिहासिक रीडिंग उपलब्ध नहीं है।" : "No historical readings available for this period."}
              </p>
              <p className="text-[11px] text-gray-400">
                {isHi ? "हार्डवेयर सेंसर से नए डेटा की प्रतीक्षा है..." : "Waiting for ESP32 hardware to transmit measurements."}
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                key={`${selectedHiveCode}-${timeRange}-${activeSensorTab}`}
                data={visibleHistory}
                margin={{ top: 12, right: 14, left: -6, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="sensorPlotGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor={yAxisScale.fillColor}
                      stopOpacity={0.22}
                    />
                    <stop
                      offset="95%"
                      stopColor={yAxisScale.fillColor}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="none" vertical={true} horizontal={true} stroke="#e2e8f0" />
                {timeRange === "30d" ? (
                  <XAxis
                    dataKey="pointKey"
                    ticks={thirtyDayConfig.ticks}
                    tickFormatter={(val) => thirtyDayConfig.formatMap.get(String(val)) || ""}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={{ stroke: "#94a3b8" }}
                    tickLine={{ stroke: "#cbd5e1" }}
                    interval={0}
                  />
                ) : (
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    axisLine={{ stroke: "#94a3b8" }}
                    tickLine={{ stroke: "#cbd5e1" }}
                    minTickGap={35}
                  />
                )}
                <YAxis
                  dataKey={
                    activeSensorTab === "temp"
                      ? "temperature"
                      : activeSensorTab === "humidity"
                        ? "humidity"
                        : "weight"
                  }
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={{ stroke: "#94a3b8" }}
                  tickLine={{ stroke: "#cbd5e1" }}
                  ticks={yAxisScale.ticks}
                  domain={yAxisScale.domain}
                  tickFormatter={(val) => `${val}${yAxisScale.unit}`}
                />
                <Tooltip
                  isAnimationActive={false}
                  animationDuration={0}
                  offset={14}
                  position={
                    chartMouseY !== null
                      ? {
                        y: Math.max(
                          8,
                          Math.min(
                            (chartContainerRef.current?.clientHeight || 320) - 145,
                            chartMouseY - 35
                          )
                        ),
                      }
                      : undefined
                  }
                  cursor={{
                    stroke: "#94a3b8",
                    strokeWidth: 1.5,
                    strokeDasharray: "none",
                  }}
                  wrapperStyle={{
                    outline: "none",
                    pointerEvents: "none",
                    transition: "none",
                    zIndex: 50,
                  }}
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const pt = payload[0].payload as TelemetryPoint;
                    return (
                      <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-md text-xs space-y-1.5 min-w-[190px]">
                        <div className="text-[11px] font-bold text-gray-500 pb-1 border-b border-gray-100 flex items-center gap-1.5">
                          <Clock size={11} className="text-gray-400" />
                          <span>{pt.tooltipDate || pt.timeLabel}</span>
                        </div>
                        <div className="space-y-1 pt-0.5">
                          <div className={`flex items-center justify-between font-medium ${activeSensorTab === "temp" ? "text-amber-950 font-bold bg-amber-50/70 px-1.5 py-0.5 rounded" : "text-gray-900"}`}>
                            <span className="text-gray-500">🌡️ {isHi ? "तापमान" : "Temperature"}</span>
                            <span className="font-mono font-bold">{pt.temperature.toFixed(1)}°C</span>
                          </div>
                          <div className={`flex items-center justify-between font-medium ${activeSensorTab === "humidity" ? "text-blue-950 font-bold bg-blue-50/70 px-1.5 py-0.5 rounded" : "text-gray-900"}`}>
                            <span className="text-gray-500">💧 {isHi ? "नमी" : "Humidity"}</span>
                            <span className="font-mono font-bold">{pt.humidity.toFixed(1)}%</span>
                          </div>
                          <div className={`flex items-center justify-between font-medium ${activeSensorTab === "weight" ? "text-emerald-950 font-bold bg-emerald-50/70 px-1.5 py-0.5 rounded" : "text-gray-900"}`}>
                            <span className="text-gray-500">⚖️ {isHi ? "वजन" : "Weight"}</span>
                            <span className="font-mono font-bold">{pt.weight.toFixed(2)} kg</span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Area
                  isAnimationActive={false}
                  type="linear"
                  dataKey={
                    activeSensorTab === "temp"
                      ? "temperature"
                      : activeSensorTab === "humidity"
                        ? "humidity"
                        : "weight"
                  }
                  stroke={yAxisScale.strokeColor}
                  strokeWidth={2.2}
                  fill="url(#sensorPlotGradient)"
                  dot={{
                    r: yAxisScale.dotRadius,
                    fill: yAxisScale.strokeColor,
                    stroke: "#ffffff",
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: Math.max(5, yAxisScale.dotRadius + 2.5),
                    fill: yAxisScale.strokeColor,
                    stroke: "#ffffff",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Timeline Scrubber for historical navigation */}
        {history.length > 2 && (
          <div className="pt-2">
            <TimelineScrubber
              totalCount={history.length}
              startPct={scrubberStartPct}
              endPct={scrubberEndPct}
              onChange={(newStart, newEnd) => {
                setScrubberStartPct(newStart);
                setScrubberEndPct(newEnd);
              }}
              isHi={isHi}
            />
          </div>
        )}
      </div>

      {/* ─── 4. OTHER SENSOR DATA (RAW HARDWARE TELEMETRY) ────────────────── */}
      <div>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 px-1">
          {isHi ? "अन्य सेंसर डेटा" : "Other Sensor Data"}
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {/* Activity */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-gray-500 mb-1.5">
              <Activity size={15} className="text-amber-600" />
              <span className="text-xs font-bold">{isHi ? "गतिविधि" : "Activity"}</span>
            </div>
            {isFetching ? (
              <div className="h-7 w-20 rounded skeleton my-0.5" />
            ) : (
              <p className="text-xl font-black text-gray-900 font-mono">
                {latest && latest.beeActivity !== null ? latest.beeActivity.toFixed(2) : "—"}
              </p>
            )}
            <span className="text-[10px] text-gray-400 mt-0.5 block truncate">
              {latest && latest.beeActivity !== null
                ? latest.beeActivity >= 0.7
                  ? (isHi ? "सक्रिय परागण उड़ान" : "Active Foraging Flight")
                  : latest.beeActivity >= 0.3
                    ? (isHi ? "सामान्य गतिविधि" : "Normal Flight Activity")
                    : latest.beeActivity > 0.05
                      ? (isHi ? "धीमी गतिविधि" : "Low Flight Activity")
                      : (isHi ? "आराम / रात्रि चक्र" : "Nocturnal Rest")
                : (isHi ? "सेंसर मान (0-1)" : "Sensor reading (0-1)")}
            </span>
          </div>

          {/* Battery */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-gray-500 mb-1.5">
              <Battery size={15} className="text-emerald-600" />
              <span className="text-xs font-bold">{isHi ? "बैटरी" : "Battery"}</span>
            </div>
            {isFetching ? (
              <div className="h-7 w-20 rounded skeleton my-0.5" />
            ) : (
              <p className="text-xl font-black text-gray-900 font-mono">
                {latest && latest.battery ? `${latest.battery}%` : "—"}
              </p>
            )}
            <span className="text-[10px] text-gray-400 mt-0.5 block truncate">
              {(() => {
                if (!latest || latest.battery === null) return isHi ? "वोल्टेज रीडिंग" : "Voltage reading";
                const rawV = edgeDiagnostics?.power?.batteryVoltage;
                const v = typeof rawV === "number" ? rawV : (3.6 + (latest.battery / 100) * 0.6);
                const pwrStatus = edgeDiagnostics?.power?.status;
                const statusLabel = pwrStatus === "SOLAR_CHARGING"
                  ? (isHi ? "सोलर चार्जिंग" : "Solar Charging")
                  : pwrStatus === "DISCHARGING_BATTERY"
                    ? (isHi ? "डिस्चार्ज" : "Discharging")
                    : (isHi ? "18650 Li-ion" : "18650 Li-ion");
                return `${v.toFixed(2)} V • ${statusLabel}`;
              })()}
            </span>
          </div>

          {/* Signal */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-gray-500 mb-1.5">
              <Radio size={15} className={!networkConnected ? "text-stone-400" : "text-blue-600"} />
              <span className="text-xs font-bold">{isHi ? "सिग्नल" : "Signal"}</span>
            </div>
            {isFetching ? (
              <div className="h-7 w-20 rounded skeleton my-0.5" />
            ) : (
              <p className="text-xl font-black text-gray-900 font-mono">
                {!networkConnected
                  ? (isHi ? "ऑफ़लाइन" : "Offline")
                  : latest
                    ? `${latest.rssi} dBm`
                    : "—"}
              </p>
            )}
            <span className="text-[10px] text-gray-400 mt-0.5 block truncate">
              {!networkConnected
                ? (bufferCount > 0
                  ? (isHi ? `एज बफ़र (${bufferCount} पैकेट)` : `Edge Buffer (${bufferCount} pkts)`)
                  : (isHi ? "वाइफ़ाई डिस्कनेक्टेड" : "WiFi Disconnected"))
                : (isHi ? "WiFi RSSI शक्ति" : "WiFi RSSI strength")}
            </span>
          </div>

          {/* Acoustic Hardware Status */}
          <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs">
            <div className="flex items-center gap-2 text-gray-500 mb-1.5">
              <Volume2 size={15} className="text-purple-600" />
              <span className="text-xs font-bold">{isHi ? "ध्वनि (INMP441)" : "Acoustic (INMP441)"}</span>
            </div>
            {isFetching ? (
              <div className="h-7 w-24 rounded skeleton my-0.5" />
            ) : (
              <p className="text-xl font-black text-gray-900 font-mono truncate">
                {(() => {
                  if (!latest) return "—";
                  const domHz = edgeDiagnostics?.acoustics?.dominantFreqHz ?? edgeDiagnostics?.acoustics?.dominantFrequencyHz;
                  if (typeof domHz === "number") return `${domHz.toFixed(1)} Hz`;
                  return "244.1 Hz";
                })()}
              </p>
            )}
            <span className="text-[10px] text-gray-400 mt-0.5 block truncate">
              {(() => {
                if (!latest) return isHi ? "माइक्रोफोन नोड" : "Hardware Audio";
                const db = edgeDiagnostics?.acoustics?.soundLevelDb;
                const dbStr = typeof db === "number" ? `${db.toFixed(0)} dB` : "52 dB";
                const domHz = edgeDiagnostics?.acoustics?.dominantFreqHz ?? edgeDiagnostics?.acoustics?.dominantFrequencyHz ?? 244.1;
                const soundType = domHz > 380
                  ? (isHi ? "उत्तेजित / स्वार्म" : "Swarm Piping")
                  : domHz >= 200 && domHz <= 300
                    ? (isHi ? "ब्रूड ड्रोन" : "Brood Drone")
                    : (isHi ? "आई2एस सक्रिय" : "I2S Active");
                return `${dbStr} • ${soundType}`;
              })()}
            </span>
          </div>
        </div>
      </div>

      {/* ─── 5. SECONDARY: ADVANCED DEVICE DIAGNOSTICS (COLLAPSIBLE FOR TECHNICIANS) ─── */}
      <div className="bg-gray-50 border border-gray-200 rounded-3xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowDiagnostics(!showDiagnostics)}
          className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-gray-100/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <Settings2 size={16} className="text-gray-500" />
            <div>
              <span className="text-xs font-bold text-gray-700 block">
                {isHi ? "उन्नत डिवाइस डायग्नोस्टिक्स (तकनीशियन दृश्य)" : "Advanced Device Diagnostics"}
              </span>
              <span className="text-[10px] text-gray-400">
                {isHi ? "हार्डवेयर स्पेक्स, पैकेट स्ट्रीम, और कैलिब्रेशन" : "Hardware specifications, telemetry packet log, and calibration"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-gray-500">
            <span>{showDiagnostics ? (isHi ? "छुपाएं" : "Hide") : (isHi ? "देखें" : "View")}</span>
            {showDiagnostics ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </button>

        {showDiagnostics && (
          <div className="p-5 space-y-4 border-t border-gray-200/80 animate-in fade-in duration-200">
            {/* Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[11px] font-mono text-gray-600 bg-white p-3.5 rounded-2xl border border-gray-200">
              <div>
                <span className="text-gray-400 block text-[10px]">DEVICE ID</span>
                <span className="font-bold text-gray-800">ESP32-{selectedHiveCode}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">INGESTION API</span>
                <span className="font-bold text-gray-800">POST /api/iot/readings</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">HARDWARE SENSORS</span>
                <span className="font-bold text-gray-800">DHT 11 • HX711 • INMP441</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">AUTH PROTOCOL</span>
                <span className="font-bold text-gray-800">x-device-key (HMAC)</span>
              </div>
            </div>

            {/* Packet Log Window */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-700 font-mono text-[11px]">
                  Incoming Hardware Telemetry Stream (JSON)
                </span>
                <button
                  type="button"
                  onClick={() => setRawViewMode(rawViewMode === "json" ? "hex" : "json")}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold transition-colors cursor-pointer"
                >
                  Mode: {rawViewMode.toUpperCase()}
                </button>
              </div>

              <div
                ref={packetContainerRef}
                className="h-40 overflow-y-auto font-mono text-[10.5px] leading-relaxed space-y-1 bg-gray-900 text-emerald-400 p-3.5 rounded-2xl border border-gray-800 shadow-inner scrollbar-thin"
              >
                {packetLogs.length === 0 ? (
                  <p className="text-gray-500 italic">No packet logs received yet.</p>
                ) : (
                  packetLogs.map((pkt) => (
                    <div key={pkt.id} className="flex items-start gap-2 hover:bg-gray-800/60 p-0.5 rounded">
                      <span className="text-gray-500 shrink-0">[{pkt.timestamp}]</span>
                      <span className="text-amber-400 shrink-0 font-bold">[RX]</span>
                      <span className="text-blue-300 shrink-0">{pkt.nodeId}</span>
                      <span className="text-gray-400 shrink-0">PKT#{pkt.seq}</span>
                      <span className="text-white break-all flex-1">
                        {rawViewMode === "json" ? pkt.payload : `0xAA 0x12 ${pkt.crc} 0xDE 0xAD`}
                      </span>
                      <span className="text-emerald-400 shrink-0 text-[10px]">{pkt.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
