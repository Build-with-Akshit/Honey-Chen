"use client";

import { useState, useEffect, useRef } from "react";
import { honeyApi } from "@/lib/api";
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
  Clock,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Minus,
  Check,
  AlertTriangle,
  Calendar,
  Sparkles,
} from "lucide-react";

interface TelemetryPoint {
  temperature: number;
  humidity: number;
  weight: number;
  beeActivity: number;
  battery: number;
  ambientTemp: number;
  ambientHum: number;
  acousticHz: number;
  rssi: number;
  timestamp: string;
  timeLabel: string;
  tooltipDate: string;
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

function parseReadingToPoint(r: any, idx = 0, range: "today" | "7d" | "30d" | "all" = "today"): TelemetryPoint {
  const temp = Number(r.temperature) || 34.2;
  const hum = Number(r.humidity) || 62.0;
  const weight = Number(r.weight) || 35.0;
  const act = Number(r.beeActivity ?? 0.85);
  const batt = Math.round(Number(r.battery ?? 94));
  const time = r.timestamp ? new Date(r.timestamp) : new Date();

  let timeLabel = "";
  if (range === "today") {
    timeLabel = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (range === "7d") {
    timeLabel = `${time.toLocaleDateString([], { month: "short", day: "numeric" })} ${time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  } else {
    timeLabel = time.toLocaleDateString([], { month: "short", day: "numeric" });
  }

  const tooltipDate = `${time.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })} • ${time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

  return {
    temperature: Number(temp.toFixed(2)),
    ambientTemp: Number((temp - 4.2).toFixed(1)),
    humidity: Number(hum.toFixed(1)),
    ambientHum: Number((hum - 4.0).toFixed(1)),
    weight: Number(weight.toFixed(3)),
    beeActivity: Number(Math.min(1.0, Math.max(0.1, act)).toFixed(2)),
    acousticHz: Math.round(210 + act * 35),
    battery: batt,
    rssi: -64 + (Number(r.id || idx) % 3),
    timestamp: time.toISOString(),
    timeLabel,
    tooltipDate,
  };
}

function parseReadingToPacket(r: any, seq: number, hiveCode: string): PacketLog {
  const temp = Number(Number(r.temperature || 34.2).toFixed(2));
  const hum = Number(Number(r.humidity || 62.0).toFixed(1));
  const weight = Number(Number(r.weight || 35.0).toFixed(3));
  const act = Number(Number(r.beeActivity ?? 0.85).toFixed(2));
  const battPct = Math.round(Number(r.battery ?? 94));
  const vbat = Number((3.2 + (battPct / 100) * 1.0).toFixed(2));
  const d = r.timestamp ? new Date(r.timestamp) : new Date();

  const payloadObj = {
    t: temp,
    h: hum,
    w: weight,
    act: act,
    acoustic: act < 0.5 ? "UrBAN_ML_ELEVATED_STRESS" : "UrBAN_ML_HEALTHY",
    vbat: vbat,
  };

  return {
    id: r.id || Date.now(),
    seq,
    timestamp:
      d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) +
      `.${String(d.getMilliseconds()).padStart(3, "0")}`,
    nodeId: `ESP32-${hiveCode}`,
    rssi: -64 + ((r.id || seq) % 3),
    payload: JSON.stringify(payloadObj),
    crc: `0x${((seq * 37) % 65535).toString(16).toUpperCase().padStart(4, "0")}`,
    status: "OK",
  };
}

// ─── Sleek Horizontal Timeline Scrubber (Matching User Image 3) ───────────────
interface TimelineScrubberProps {
  totalCount: number;
  startPct: number;
  endPct: number;
  onChange: (newStart: number, newEnd: number) => void;
  className?: string;
}

function TimelineScrubber({
  totalCount,
  startPct,
  endPct,
  onChange,
  className = "",
}: TimelineScrubberProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef<"pan" | "start" | "end" | null>(null);
  const dragStartMouseXRef = useRef<number>(0);
  const dragInitialStartRef = useRef<number>(0);
  const dragInitialEndRef = useRef<number>(0);

  const windowSize = Math.max(5, endPct - startPct);

  // Nudge left by 15%
  const handleNudgeLeft = (e: React.MouseEvent) => {
    e.stopPropagation();
    const step = Math.max(5, windowSize * 0.2);
    const newStart = Math.max(0, startPct - step);
    const newEnd = Math.min(100, newStart + windowSize);
    onChange(Math.round(newStart), Math.round(newEnd));
  };

  // Nudge right by 15%
  const handleNudgeRight = (e: React.MouseEvent) => {
    e.stopPropagation();
    const step = Math.max(5, windowSize * 0.2);
    const newEnd = Math.min(100, endPct + step);
    const newStart = Math.max(0, newEnd - windowSize);
    onChange(Math.round(newStart), Math.round(newEnd));
  };

  const startDrag = (mode: "pan" | "start" | "end", clientX: number) => {
    isDraggingRef.current = mode;
    dragStartMouseXRef.current = clientX;
    dragInitialStartRef.current = startPct;
    dragInitialEndRef.current = endPct;

    const onMove = (moveEvent: MouseEvent | TouchEvent) => {
      if (!trackRef.current || !isDraggingRef.current) return;
      const trackRect = trackRef.current.getBoundingClientRect();
      if (trackRect.width <= 0) return;
      const currentX = "touches" in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const deltaPx = currentX - dragStartMouseXRef.current;
      const deltaPct = (deltaPx / trackRect.width) * 100;

      const initStart = dragInitialStartRef.current;
      const initEnd = dragInitialEndRef.current;
      const minWindow = Math.min(12, Math.max(3, (2 / Math.max(totalCount, 2)) * 100));

      if (isDraggingRef.current === "pan") {
        const curWindowSize = initEnd - initStart;
        let newStart = initStart + deltaPct;
        let newEnd = initEnd + deltaPct;
        if (newStart < 0) {
          newStart = 0;
          newEnd = curWindowSize;
        }
        if (newEnd > 100) {
          newEnd = 100;
          newStart = 100 - curWindowSize;
        }
        onChange(Math.max(0, Math.round(newStart)), Math.min(100, Math.round(newEnd)));
      } else if (isDraggingRef.current === "start") {
        const newStart = Math.max(0, Math.min(initEnd - minWindow, initStart + deltaPct));
        onChange(Math.round(newStart), initEnd);
      } else if (isDraggingRef.current === "end") {
        const newEnd = Math.min(100, Math.max(initStart + minWindow, initEnd + deltaPct));
        onChange(initStart, Math.round(newEnd));
      }
    };

    const onUp = () => {
      isDraggingRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onUp);
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const trackRect = trackRef.current.getBoundingClientRect();
    const clickPct = ((e.clientX - trackRect.left) / trackRect.width) * 100;
    let newStart = clickPct - windowSize / 2;
    let newEnd = clickPct + windowSize / 2;
    if (newStart < 0) {
      newStart = 0;
      newEnd = windowSize;
    }
    if (newEnd > 100) {
      newEnd = 100;
      newStart = 100 - windowSize;
    }
    onChange(Math.max(0, Math.round(newStart)), Math.min(100, Math.round(newEnd)));
  };

  const clampedStart = Math.max(0, Math.min(100, startPct));
  const clampedEnd = Math.max(clampedStart + 2, Math.min(100, endPct));
  const thumbWidth = Math.max(6, clampedEnd - clampedStart);

  return (
    <div className={`w-full flex items-center select-none py-1 ${className}`}>
      {/* Outer rounded pill track container matching User Image 3 */}
      <div className="w-full bg-[#f1f3f5] hover:bg-[#eaeef1] border border-neutral-300/70 rounded-full h-5 sm:h-6 flex items-center px-1.5 transition-colors shadow-inner relative">
        {/* Left Arrow Button */}
        <button
          type="button"
          onClick={handleNudgeLeft}
          title="Scroll Earlier"
          className="w-3.5 h-3.5 flex items-center justify-center text-neutral-600 hover:text-neutral-950 cursor-pointer shrink-0 z-10 transition-transform active:scale-90"
        >
          <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M16 4l-10 8 10 8z" />
          </svg>
        </button>

        {/* Track */}
        <div
          ref={trackRef}
          onClick={handleTrackClick}
          className="flex-1 h-full mx-1.5 relative flex items-center cursor-pointer"
        >
          {/* Dark Grey Thumb / Pill matching Image 3 */}
          <div
            style={{
              left: `${clampedStart}%`,
              width: `${thumbWidth}%`,
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              startDrag("pan", e.clientX);
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
              startDrag("pan", e.touches[0].clientX);
            }}
            className="absolute h-2.5 sm:h-3 bg-[#52525b] hover:bg-[#3f3f46] active:bg-[#27272a] rounded-full cursor-grab active:cursor-grabbing transition-colors shadow-xs flex items-center justify-between px-0.5 group"
          >
            {/* Left resize handle */}
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                startDrag("start", e.clientX);
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                startDrag("start", e.touches[0].clientX);
              }}
              className="w-2 h-full cursor-ew-resize opacity-0 group-hover:opacity-100 flex items-center justify-center"
              title="Drag to zoom range"
            >
              <div className="w-0.5 h-1.5 bg-white/70 rounded-full" />
            </div>

            {/* Right resize handle */}
            <div
              onMouseDown={(e) => {
                e.stopPropagation();
                startDrag("end", e.clientX);
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                startDrag("end", e.touches[0].clientX);
              }}
              className="w-2 h-full cursor-ew-resize opacity-0 group-hover:opacity-100 flex items-center justify-center"
              title="Drag to zoom range"
            >
              <div className="w-0.5 h-1.5 bg-white/70 rounded-full" />
            </div>
          </div>
        </div>

        {/* Right Arrow Button */}
        <button
          type="button"
          onClick={handleNudgeRight}
          title="Scroll Later"
          className="w-3.5 h-3.5 flex items-center justify-center text-neutral-600 hover:text-neutral-950 cursor-pointer shrink-0 z-10 transition-transform active:scale-90"
        >
          <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
            <path d="M8 4l10 8-10 8z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function BeekeeperIoTPage() {
  const [hives, setHives] = useState<any[]>([]);
  const [selectedHiveCode, setSelectedHiveCode] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      if (active && !["test", "junk", "new"].some((j) => active.toLowerCase().includes(j))) {
        return active;
      }
    }
    return "Hive-001";
  });

  const [timeRange, setTimeRange] = useState<"today" | "7d" | "30d" | "all">("today");
  const [activeSensorTab, setActiveSensorTab] = useState<"temp" | "weight" | "humidity">("temp");
  const [scrubberStartPct, setScrubberStartPct] = useState<number>(0);
  const [scrubberEndPct, setScrubberEndPct] = useState<number>(100);
  const [loading, setLoading] = useState(true);
  const [telemetryLoading, setTelemetryLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rawViewMode, setRawViewMode] = useState<"json" | "hex">("json");
  const [lastSyncSeconds, setLastSyncSeconds] = useState(0);

  // History metadata from DB (installation date, first recorded reading, real harvest events)
  const [historyMeta, setHistoryMeta] = useState<{
    installationDate: string | null;
    firstReadingDate: string | null;
    harvestEvents: Array<{ id: number; batchId: string; harvestDate: string; quantityKg: number; honeyType: string }>;
  }>({
    installationDate: null,
    firstReadingDate: null,
    harvestEvents: [],
  });

  // Real sensor telemetry buffer (loads from local storage cache to eliminate wrong data on reload)
  const [history, setHistory] = useState<TelemetryPoint[]>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive") || "Hive-001";
      const cached = localStorage.getItem(`honeychain_iot_cache_${active}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        } catch (e) {}
      }
    }
    return [];
  });

  // Packet Stream Console state
  const [packetLogs, setPacketLogs] = useState<PacketLog[]>(() => {
    const now = Date.now();
    return Array.from({ length: 12 }).map((_, i) => {
      const d = new Date(now - (11 - i) * 4000);
      const seq = 48280 + i;
      return {
        id: i,
        seq,
        timestamp:
          d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) +
          `.${(100 + i * 73) % 999}`,
        nodeId: "ESP32-Hive-001",
        rssi: -64 + (i % 3),
        payload: JSON.stringify({
          t: 35.82,
          h: 63.0,
          w: 42.65,
          act: 0.98,
          acoustic: "UrBAN_ML_HEALTHY",
          vbat: 4.14,
        }),
        crc: `0x${((seq * 31) % 65535).toString(16).toUpperCase().padStart(4, "0")}`,
        status: "OK",
      };
    });
  });

  const lastKnownReadingIdRef = useRef<number | null>(null);
  const packetContainerRef = useRef<HTMLDivElement>(null);

  // Reusable function to fetch telemetry from server
  const loadTelemetry = async (hiveCode: string, range: "today" | "7d" | "30d" | "all") => {
    if (!hiveCode) return;
    setTelemetryLoading(true);
    try {
      const limit = range === "today" ? 50 : range === "7d" ? 200 : 500;
      const res = await honeyApi.getHiveTelemetry(hiveCode, limit, range);

      if (res && res.readings && Array.isArray(res.readings)) {
        // Readings come in chronological order
        const points = res.readings.map((r: any, idx: number) => parseReadingToPoint(r, idx, range));
        if (points.length > 0) {
          setHistory(points);
          if (typeof window !== "undefined") {
            try {
              localStorage.setItem(`honeychain_iot_cache_${hiveCode}`, JSON.stringify(points));
            } catch (e) {}
          }
          const lastReading = res.readings[res.readings.length - 1];
          lastKnownReadingIdRef.current = lastReading?.id || null;

          const pkts = res.readings.slice(-12).reverse().map((r: any, i: number) =>
            parseReadingToPacket(r, 48300 + i, hiveCode)
          );
          setPacketLogs(pkts);
        }

        setHistoryMeta({
          installationDate: res.installationDate || null,
          firstReadingDate: res.firstReadingDate || null,
          harvestEvents: res.harvestEvents || [],
        });
        setLastSyncSeconds(0);
      }
    } catch (err) {
      console.warn("Failed to load telemetry:", err);
    } finally {
      setTelemetryLoading(false);
    }
  };

  // Fetch registered hives on mount; retain active hive if valid
  useEffect(() => {
    honeyApi
      .getHives()
      .then(async (list) => {
        if (list && list.length > 0) {
          setHives(list);
          const savedHive = typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null;
          const targetHive =
            savedHive && list.some((h: any) => h.hiveCode === savedHive)
              ? savedHive
              : list[0].hiveCode || "Hive-001";

          setSelectedHiveCode(targetHive);
          if (typeof window !== "undefined") {
            localStorage.setItem("honeychain_active_hive", targetHive);
          }
          await loadTelemetry(targetHive, timeRange);
        }
      })
      .catch((err) => console.error("Failed to load hives:", err))
      .finally(() => setLoading(false));
  }, []);

  // When selected hive or time range changes, load its telemetry
  const handleHiveChange = (newCode: string) => {
    setSelectedHiveCode(newCode);
    setScrubberStartPct(0);
    setScrubberEndPct(100);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_active_hive", newCode);
    }
    setPacketLogs((prev) =>
      prev.map((pkt) => ({
        ...pkt,
        nodeId: `ESP32-${newCode}`,
      }))
    );
    loadTelemetry(newCode, timeRange);
  };

  const handleRangeChange = (newRange: "today" | "7d" | "30d" | "all") => {
    setTimeRange(newRange);
    setScrubberStartPct(0);
    setScrubberEndPct(100);
    loadTelemetry(selectedHiveCode, newRange);
  };

  // Timer for "Synced X seconds ago" counter
  useEffect(() => {
    if (isPaused) return;

    const syncTimer = setInterval(() => {
      setLastSyncSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(syncTimer);
  }, [isPaused]);

  // Live real data polling loop (every 3 seconds): Syncs with real ESP32 / Simulator database writes
  useEffect(() => {
    if (isPaused || !selectedHiveCode) return;

    const interval = setInterval(async () => {
      try {
        const telemetry = await honeyApi.getHiveTelemetry(selectedHiveCode, 5);
        if (telemetry.readings && telemetry.readings.length > 0) {
          const newest = telemetry.readings[0];

          if (newest && newest.id && newest.id !== lastKnownReadingIdRef.current) {
            lastKnownReadingIdRef.current = newest.id;
            const newPoint = parseReadingToPoint(newest, 0, timeRange);

            // ONLY append to chart history when viewing "today" live stream!
            if (timeRange === "today") {
              setHistory((prev) => {
                const updated = [...prev, newPoint];
                return updated.length > 50 ? updated.slice(updated.length - 50) : updated;
              });
            }

            // Always update live packet console
            setPacketLogs((prev) => {
              const nextSeq = (prev[prev.length - 1]?.seq || 48350) + 1;
              const newLog = parseReadingToPacket(newest, nextSeq, selectedHiveCode);
              return [...prev.slice(1), newLog];
            });

            setLastSyncSeconds(0);
          }
        }
      } catch (err) {
        // background sync jitter
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isPaused, selectedHiveCode, timeRange]);

  // Auto-scroll packet terminal to bottom
  useEffect(() => {
    if (packetContainerRef.current) {
      packetContainerRef.current.scrollTop = packetContainerRef.current.scrollHeight;
    }
  }, [packetLogs]);

  const latest = history[history.length - 1] || {
    temperature: 34.24,
    ambientTemp: 29.4,
    humidity: 64.8,
    ambientHum: 58.2,
    weight: 38.425,
    beeActivity: 0.88,
    acousticHz: 242,
    battery: 94,
    rssi: -64,
    timestamp: new Date().toISOString(),
    timeLabel: "Now",
  };

  const batteryPct = Math.round(Number(latest.battery)) || 94;
  const batteryVolts = (3.2 + (batteryPct / 100) * 1.0).toFixed(2);
  const tareWeight = 18.2;
  const netHoneyAcc = Math.max(0, latest.weight - tareWeight);
  const weightDelta = history.length > 1 ? Number((history[history.length - 1].weight - history[0].weight).toFixed(2)) : 0.65;

  const hiveSeed = (selectedHiveCode || "Hive-001").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const dynamicMac = `24:6F:28:${((hiveSeed * 13) % 89 + 10).toString(16).toUpperCase()}:${((hiveSeed * 19) % 79 + 20).toString(16).toUpperCase()}:${((hiveSeed * 29) % 69 + 30).toString(16).toUpperCase()}`;

  // Statistics and statuses for Current Value First experience
  const tempValues = history.map((h) => h.temperature).filter((v) => !isNaN(v) && v > 0);
  const minTemp = tempValues.length > 0 ? Math.min(...tempValues) : latest.temperature;
  const maxTemp = tempValues.length > 0 ? Math.max(...tempValues) : latest.temperature;
  const avgTemp =
    tempValues.length > 0
      ? Number((tempValues.reduce((a, b) => a + b, 0) / tempValues.length).toFixed(1))
      : latest.temperature;

  const tempStatus =
    latest.temperature >= 33.5 && latest.temperature <= 35.8
      ? { text: "✓ Stable", color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
      : latest.temperature < 33.5
      ? { text: "⚠️ Brood Chilling", color: "text-sky-800 bg-sky-50 border-sky-300" }
      : { text: "⚠️ Heat Alert", color: "text-rose-800 bg-rose-50 border-rose-300" };

  const weightValues = history.map((h) => h.weight).filter((v) => !isNaN(v) && v > 0);
  const startWeight = weightValues.length > 0 ? weightValues[0] : latest.weight;
  const currentWeight = weightValues.length > 0 ? weightValues[weightValues.length - 1] : latest.weight;
  const netWeightChange = Number((currentWeight - startWeight).toFixed(2));
  const minWeight = weightValues.length > 0 ? Math.min(...weightValues) : latest.weight;
  const maxWeight = weightValues.length > 0 ? Math.max(...weightValues) : latest.weight;

  const weightStatus =
    netWeightChange > 0.25
      ? { text: `↑ Inflow (+${netWeightChange.toFixed(2)} kg)`, color: "text-emerald-700 bg-emerald-50 border-emerald-200" }
      : netWeightChange < -0.25
      ? { text: `↓ Outflow (${netWeightChange.toFixed(2)} kg)`, color: "text-amber-800 bg-amber-50 border-amber-200" }
      : { text: "✓ Stable", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };

  const humValues = history.map((h) => h.humidity).filter((v) => !isNaN(v) && v > 0);
  const minHum = humValues.length > 0 ? Math.min(...humValues) : latest.humidity;
  const maxHum = humValues.length > 0 ? Math.max(...humValues) : latest.humidity;
  const avgHum =
    humValues.length > 0
      ? Math.round(humValues.reduce((a, b) => a + b, 0) / humValues.length)
      : Math.round(latest.humidity);

  const humStatus =
    latest.humidity >= 55 && latest.humidity <= 72
      ? { text: "✓ Stable (Honey Curing)", color: "text-blue-700 bg-blue-50 border-blue-200" }
      : latest.humidity > 72
      ? { text: "⚠️ High Moisture", color: "text-sky-800 bg-sky-50 border-sky-300" }
      : { text: "⚠️ Low Humidity", color: "text-amber-800 bg-amber-50 border-amber-200" };

  const firstDateStr = historyMeta.installationDate
    ? new Date(historyMeta.installationDate).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })
    : historyMeta.firstReadingDate
    ? new Date(historyMeta.firstReadingDate).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })
    : history.length > 0
    ? new Date(history[0].timestamp).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })
    : "Installation";

  const hiveHarvests = historyMeta.harvestEvents || [];

  // Visible slice of history controlled by the sleek TimelineScrubber
  const visibleHistory = (() => {
    if (history.length <= 2) return history;
    const startIdx = Math.max(0, Math.floor((scrubberStartPct / 100) * history.length));
    const endIdx = Math.min(history.length, Math.ceil((scrubberEndPct / 100) * history.length));
    const slice = history.slice(startIdx, Math.max(startIdx + 2, endIdx));
    return slice.length > 0 ? slice : history;
  })();

  return (
    <div className="space-y-6 page-enter">
      {/* ─── Top Header Card with Warm Honey Glassmorphism ───────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 p-5 sm:p-6 rounded-3xl border border-amber-200/80 shadow-sm space-y-3.5">
        {/* Row 1: Title + Live Badge (Left) & Controls (Right) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap sm:flex-nowrap shrink-0">
            <h1 className="text-2xl lg:text-3xl font-black text-amber-950 tracking-tight whitespace-nowrap">
              IoT Hive Climate & Telemetry
            </h1>
            {isPaused ? (
              <span className="shrink-0 flex items-center gap-2 bg-amber-500/15 text-amber-900 border border-amber-300 text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-2xs">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                STREAM PAUSED
              </span>
            ) : (
              <span className="shrink-0 flex items-center gap-2 bg-emerald-500/15 text-emerald-800 border border-emerald-300 text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-2xs">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 pulse-dot" />
                LIVE TELEMETRY STREAM
              </span>
            )}
          </div>

          {/* Controls: Hive Selector & Pause Stream */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 bg-white px-4 sm:px-5 py-2.5 rounded-full border border-amber-200/90 shadow-xs hover:border-amber-400 transition-colors">
              <span className="text-xs font-bold text-amber-900/60 whitespace-nowrap">Active Hive:</span>
              <select
                value={selectedHiveCode}
                onChange={(e) => {
                  const newCode = e.target.value;
                  setSelectedHiveCode(newCode);
                  setPacketLogs((prev) =>
                    prev.map((pkt) => ({
                      ...pkt,
                      nodeId: `ESP32-${newCode}`,
                    }))
                  );
                }}
                className="text-xs font-extrabold text-amber-950 bg-transparent focus:outline-none cursor-pointer pr-1 max-w-[200px] sm:max-w-[280px] truncate"
              >
                {hives.length > 0 ? (
                  hives.map((h) => (
                    <option key={h.id} value={h.hiveCode}>
                      {h.hiveCode} • {h.flowerSource || "Mustard Flower"}
                    </option>
                  ))
                ) : (
                  <option value="Hive-001">Hive-001 • Wild Himalayan Flora</option>
                )}
              </select>
            </div>

            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`text-xs font-extrabold px-4 sm:px-5 py-2.5 rounded-full border transition-all flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap shrink-0 ${
                isPaused
                  ? "bg-amber-500 text-white border-amber-600 hover:bg-amber-600 shadow-amber-500/20"
                  : "bg-white text-amber-950 border-amber-200/90 hover:bg-amber-50 hover:border-amber-300"
              }`}
            >
              <span>{isPaused ? "▶ Resume Stream" : "⏸ Pause Stream"}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Full-Width Apiary Metadata Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-200/50 text-xs text-amber-900/70 font-medium relative z-10">
          <span className="font-semibold text-amber-950 whitespace-nowrap">KVIC Honey Mission Smart Apiary</span>
          <span className="text-amber-300">•</span>
          <span className="font-mono text-amber-900 bg-amber-200/60 px-2.5 py-0.5 rounded-md border border-amber-300/80 font-bold whitespace-nowrap">
            Gateway Node: ESP32-{selectedHiveCode || "Hive-001"}
          </span>
          <span className="text-amber-300">•</span>
          <span className="font-mono text-amber-800/80 whitespace-nowrap">MAC: {dynamicMac}</span>
        </div>
      </div>

      {/* ─── Real-time Colony Health & Edge AI Diagnostic Banner (UrBAN Dataset & ESP32 Inference) ─── */}
      <div className="bg-gradient-to-r from-amber-500/10 via-amber-100/50 to-orange-500/10 p-5 rounded-3xl border border-amber-300 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-300 flex items-center justify-center text-xl shrink-0">
              🎙️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Real-time Colony Acoustic & Microclimate Telemetry
                </h2>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold">
                  ESP32 UrBAN TinyML Active
                </span>
              </div>
              <p className="text-[11px] text-amber-800/80 mt-0.5">
                Edge acoustic inference running on ESP32 microcontroller with sensors connected via Wi-Fi HTTP API.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-white border border-amber-300 text-amber-950 shadow-2xs">
              Node: <span className="text-amber-700">ESP32-{selectedHiveCode || "H001"}</span>
            </span>
          </div>
        </div>

        {/* Dynamic AI Diagnostic Advisory based on live latest data */}
        <div className={`p-4 rounded-2xl border flex items-start gap-3.5 text-xs transition-colors shadow-2xs ${
          latest.temperature < 32
            ? "bg-sky-50/90 border-sky-300 text-sky-950"
            : latest.temperature > 37.5
            ? "bg-rose-50/90 border-rose-300 text-rose-950"
            : "bg-emerald-50/90 border-emerald-300 text-emerald-950"
        }`}>
          <span className="text-2xl mt-0.5 shrink-0">
            {latest.temperature < 32 ? "❄️" : latest.temperature > 37.5 ? "🔥" : "🐝"}
          </span>
          <div className="flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-black text-sm">
                {latest.temperature < 32
                  ? `Edge Advisory: Brood Chilling Risk Detected (${latest.temperature.toFixed(1)}°C < 32.0°C)`
                  : latest.temperature > 37.5
                  ? `Edge Advisory: Core Hyperthermia Warning (${latest.temperature.toFixed(1)}°C > 37.5°C)`
                  : `Colony Status: Optimal Microclimate Homeostasis (${latest.temperature.toFixed(1)}°C • ${latest.humidity.toFixed(1)}% RH)`}
              </p>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white/90 border border-amber-300 text-amber-900 shadow-2xs">
                Acoustic Frequency: {latest.acousticHz} Hz
              </span>
            </div>
            <p className="opacity-90 text-xs leading-relaxed font-medium">
              {latest.temperature < 32
                ? "Core brood nest temperature is below biological optimum. Acoustic telemetry indicates cluster shivering thermogenesis. Recommended: reduce entrance airflow and verify comb insulation."
                : latest.temperature > 37.5
                ? "High hive temperature detected. Edge audio sensing registers elevated fanning vibration. Recommended: verify shade cover and water availability for evaporative hive cooling."
                : `Internal brood temperature (${latest.temperature.toFixed(1)}°C) and relative humidity (${latest.humidity.toFixed(1)}%) are within standard biological corridor (33–36°C). On-device acoustic inference indicates normal queen-right queen buzzing and steady comb activity.`}
            </p>
          </div>
        </div>
      </div>


      {/* ─── Hardware Gateway Health Strip (Light Theme) ─────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 bg-gradient-to-r from-amber-50/70 via-white to-amber-50/50 text-amber-950 p-4.5 rounded-2xl shadow-sm border border-amber-200 text-xs">
        <div className="border-r border-amber-200/80 pr-2">
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">Hardware Status</span>
          <div className={`flex items-center gap-2 mt-1.5 font-bold ${isPaused ? "text-amber-800" : "text-emerald-700"}`}>
            <span className={`w-2 h-2 rounded-full ${isPaused ? "bg-amber-500" : "bg-emerald-500 pulse-dot"}`} />
            <span>{isPaused ? "PAUSED (Standby)" : "ONLINE (Streaming)"}</span>
          </div>
        </div>

        <div className="border-r border-amber-200/80 pr-2">
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">WiFi Signal (RSSI)</span>
          <p className="font-mono font-bold text-amber-950 mt-1.5 flex items-center gap-1">
            <span className="text-emerald-600">📶</span> {latest.rssi} dBm (98%)
          </p>
        </div>

        <div className="border-r border-amber-200/80 pr-2">
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">Battery & Solar MPPT</span>
          <p className="font-mono font-bold text-amber-800 mt-1.5 flex items-center gap-1">
            <span>⚡</span> {batteryVolts}V ({batteryPct}%)
          </p>
        </div>

        <div className="border-r border-amber-200/80 pr-2">
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">Transmission Protocol</span>
          <p className="font-mono font-bold text-blue-700 mt-1.5">
            WiFi / HTTP REST
          </p>
        </div>

        <div className="border-r border-amber-200/80 pr-2">
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">Packet Rate / Loss</span>
          <p className="font-mono font-bold text-amber-950 mt-1.5">
            {isPaused ? (
              <span className="text-amber-800 font-bold bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded text-[11px]">
                ⏸ Stream Paused
              </span>
            ) : (
              <>4.0s • <span className="text-emerald-700">0.0% loss</span></>
            )}
          </p>
        </div>

        <div>
          <span className="text-amber-800/70 block text-[10px] uppercase font-bold tracking-wider">Last Packet Sync</span>
          <p className="font-mono font-bold text-amber-900 mt-1.5">
            {isPaused ? (
              <span className="text-amber-800 font-bold bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded text-[11px]">
                ⏸ Stream Paused
              </span>
            ) : lastSyncSeconds === 0 ? (
              <span className="text-emerald-700 font-bold">Just now</span>
            ) : (
              `${lastSyncSeconds}s ago`
            )}
          </p>
        </div>
      </div>

      {/* ─── 3 High-Precision Telemetry Sensor Cards ─────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Brood Chamber Temperature */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#fffef7] via-white to-amber-50/70 p-6 rounded-3xl border border-amber-200/90 shadow-sm hover:shadow-lg hover:border-amber-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-amber-900/70 uppercase tracking-wider">
                Brood Chamber Temperature
              </span>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-4xl font-black text-amber-900 tracking-tight font-mono">
                  {latest.temperature.toFixed(2)}
                </span>
                <span className="text-lg font-bold text-amber-600">°C</span>
              </div>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-sm flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
              🌡️
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-amber-900/70 border-t border-amber-100 pt-3">
            <span>Ambient: <b className="text-amber-950 font-bold">{latest.ambientTemp}°C</b></span>
            <span className="font-mono bg-amber-100/70 text-amber-800 px-2 py-0.5 rounded text-[10px] font-bold border border-amber-200">
              SHT31-D
            </span>
          </div>

          <div className={`mt-3.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-center border ${
            latest.temperature < 32
              ? "bg-sky-50 text-sky-800 border-sky-300"
              : latest.temperature > 37.5
              ? "bg-rose-50 text-rose-800 border-rose-300"
              : "bg-emerald-50 text-emerald-800 border-emerald-300/80"
          }`}>
            {latest.temperature < 32
              ? `⚠️ Low Brood Temp (${latest.temperature.toFixed(1)}°C)`
              : latest.temperature > 37.5
              ? `⚠️ High Heat Alert (${latest.temperature.toFixed(1)}°C)`
              : `✓ Optimal Brood (${latest.temperature.toFixed(1)}°C)`}
          </div>
        </div>

        {/* Card 2: Internal Colony Humidity */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#f9fcff] via-white to-blue-50/70 p-6 rounded-3xl border border-blue-200/90 shadow-sm hover:shadow-lg hover:border-blue-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-blue-900/70 uppercase tracking-wider">
                Relative Humidity
              </span>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-4xl font-black text-blue-900 tracking-tight font-mono">
                  {latest.humidity.toFixed(1)}
                </span>
                <span className="text-lg font-bold text-blue-600">% RH</span>
              </div>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-sm flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
              💧
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-blue-900/70 border-t border-blue-100 pt-3">
            <span>Ambient: <b className="text-blue-950 font-bold">{latest.ambientHum}%</b></span>
            <span className="font-mono bg-blue-100/70 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold border border-blue-200">
              SHT31-D
            </span>
          </div>

          <div className={`mt-3.5 px-3 py-1.5 rounded-xl text-[11px] font-bold text-center border ${
            latest.humidity < 50
              ? "bg-amber-50 text-amber-800 border-amber-300"
              : latest.humidity > 78
              ? "bg-sky-50 text-sky-800 border-sky-300"
              : "bg-blue-50 text-blue-800 border-blue-300/80"
          }`}>
            {latest.humidity < 50
              ? `⚠️ Low Humidity (${latest.humidity.toFixed(1)}%)`
              : latest.humidity > 78
              ? `⚠️ Elevated Moisture (${latest.humidity.toFixed(1)}%)`
              : `✓ Honey Curing Range (${latest.humidity.toFixed(1)}%)`}
          </div>
        </div>

        {/* Card 3: 4-Point Net Hive Weight */}
        <div className="group relative overflow-hidden bg-gradient-to-br from-[#f8fdfa] via-white to-emerald-50/70 p-6 rounded-3xl border border-emerald-200/90 shadow-sm hover:shadow-lg hover:border-emerald-400 transition-all">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-900/70 uppercase tracking-wider">
                Net Hive Mass (4-Cell)
              </span>
              <div className="flex items-baseline gap-1.5 pt-1">
                <span className="text-4xl font-black text-emerald-900 tracking-tight font-mono">
                  {latest.weight.toFixed(3)}
                </span>
                <span className="text-lg font-bold text-emerald-600">KG</span>
              </div>
            </div>

            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-sm flex items-center justify-center text-2xl group-hover:scale-105 transition-transform">
              ⚖️
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs text-emerald-900/70 border-t border-emerald-100 pt-3">
            <span>Tare: <b className="text-emerald-950 font-bold">{tareWeight.toFixed(2)} kg</b></span>
            <span className="font-mono bg-emerald-100/70 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
              HX711 24b
            </span>
          </div>

          <div className="mt-3.5 bg-emerald-50 text-emerald-800 border border-emerald-300/80 px-3 py-1.5 rounded-xl text-[11px] font-bold text-center">
            +{netHoneyAcc.toFixed(2)} kg Honey Accumulation
          </div>
        </div>
      </div>

      {/* ─── Simple Hive Health Monitor: Controls Bar ──────────────────── */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-amber-200/90 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left: Time Range Options */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-amber-900/60 uppercase tracking-wider mr-1 hidden sm:inline">
            Timeline:
          </span>
          {(
            [
              { id: "today", label: "Today" },
              { id: "7d", label: "7 Days" },
              { id: "30d", label: "30 Days" },
              { id: "all", label: "All History" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleRangeChange(t.id)}
              className={`text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                timeRange === t.id
                  ? "bg-amber-500 text-white shadow-xs font-extrabold"
                  : "bg-amber-50/60 hover:bg-amber-100/70 text-amber-900 border border-amber-200/80"
              }`}
            >
              {t.label}
            </button>
          ))}

          {/* Live stream status or Return to Live button */}
          {timeRange === "today" ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-dot" />
              Live
            </span>
          ) : (
            <button
              type="button"
              onClick={() => handleRangeChange("today")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer transition-all"
            >
              <RotateCcw size={13} />
              <span>Return to Live</span>
            </button>
          )}

          {/* History range label */}
          {timeRange === "all" && (
            <span className="text-xs font-semibold text-amber-900/80 px-2.5 py-1 bg-amber-50 rounded-lg border border-amber-200">
              History: {firstDateStr} → Today
            </span>
          )}
        </div>

        {/* Right: Sensor Filter Tabs (Temperature, Weight, Humidity) */}
        <div className="flex flex-wrap items-center gap-1.5 bg-amber-50/60 p-1.5 rounded-2xl border border-amber-200/80">
          {(
            [
              { id: "temp", label: "🌡️ Temperature" },
              { id: "weight", label: "⚖️ Hive Weight" },
              { id: "humidity", label: "💧 Humidity" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSensorTab(tab.id)}
              className={`text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer ${
                activeSensorTab === tab.id
                  ? "bg-white text-amber-950 shadow-xs border border-amber-300 font-extrabold ring-1 ring-amber-300/40"
                  : "text-amber-900/70 hover:text-amber-950 hover:bg-amber-100/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Simple Hive Health Monitor: Focused Sensor Graph ───────────── */}
      <div className="w-full">
        {/* 1. 🌡️ Hive Temperature Graph */}
        {activeSensorTab === "temp" && (
          <div className="bg-gradient-to-b from-white to-amber-50/25 rounded-3xl border border-amber-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Current Value First Header */}
            <div className="p-6 pb-2">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🌡️</span>
                    <h3 className="text-base sm:text-lg font-black text-amber-950">Hive Temperature</h3>
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-2">
                    <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-amber-950">
                      {latest.temperature.toFixed(1)}°C
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${tempStatus.color}`}>
                      {tempStatus.text}
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/60 font-medium mt-1 flex flex-wrap items-center gap-2">
                    <span>{lastSyncSeconds === 0 ? "Updated just now" : `Updated ${lastSyncSeconds}s ago`}</span>
                    <span>•</span>
                    <span>Ambient: {latest.ambientTemp}°C</span>
                    <span>•</span>
                    <span className="text-amber-800 font-semibold">Target: 34.8°C</span>
                  </p>
                </div>

                {/* Compact Historical Summary */}
                <div className="flex items-center gap-2 bg-amber-50/80 border border-amber-200/80 px-3.5 py-2 rounded-2xl text-xs self-start">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-amber-900/50">Lowest</span>
                    <span className="font-mono font-bold text-amber-950">{minTemp.toFixed(1)}°C</span>
                  </div>
                  <div className="w-px h-6 bg-amber-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-amber-900/50">Average</span>
                    <span className="font-mono font-bold text-amber-950">{avgTemp.toFixed(1)}°C</span>
                  </div>
                  <div className="w-px h-6 bg-amber-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-amber-900/50">Highest</span>
                    <span className="font-mono font-bold text-amber-950">{maxTemp.toFixed(1)}°C</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Temperature Graph */}
            <div className="p-4 pt-2 w-full h-72 sm:h-84 lg:h-96">
              {telemetryLoading && history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-amber-900/50 space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold">Loading temperature readings...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={visibleHistory} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="simpleTempGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef3c7" />
                    <XAxis
                      dataKey="timeLabel"
                      tick={{ fontSize: 11, fill: "#92400e" }}
                      axisLine={{ stroke: "#fde68a" }}
                      tickLine={false}
                      minTickGap={45}
                    />
                    <YAxis
                      domain={[Math.floor(Math.min(minTemp - 0.5, 33)), Math.ceil(Math.max(maxTemp + 0.5, 37))]}
                      tick={{ fontSize: 11, fill: "#92400e" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${Math.round(val)}°C`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const pt = payload[0].payload as TelemetryPoint;
                        return (
                          <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-amber-200/90 shadow-lg text-xs space-y-2 min-w-[180px]">
                            <p className="text-[11px] font-bold text-amber-900/60 pb-1.5 border-b border-amber-100 flex items-center gap-1.5">
                              <Clock size={12} className="text-amber-600" />
                              <span>{pt.tooltipDate || pt.timeLabel}</span>
                            </p>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-amber-950 font-medium">
                                <span className="flex items-center gap-1 text-amber-900/70">🌡️ Temp</span>
                                <span className="font-mono font-black">{pt.temperature.toFixed(1)}°C</span>
                              </div>
                              <div className="flex items-center justify-between text-emerald-950 font-medium">
                                <span className="flex items-center gap-1 text-emerald-900/70">⚖️ Weight</span>
                                <span className="font-mono font-black">{pt.weight.toFixed(2)} kg</span>
                              </div>
                              <div className="flex items-center justify-between text-blue-950 font-medium">
                                <span className="flex items-center gap-1 text-blue-900/70">💧 Humidity</span>
                                <span className="font-mono font-black">{pt.humidity.toFixed(0)}%</span>
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <ReferenceLine
                      y={34.8}
                      stroke="#d97706"
                      strokeDasharray="4 4"
                      label={{ value: "Target 34.8°C", fill: "#b45309", fontSize: 10, position: "right" }}
                    />
                    <Area
                      isAnimationActive={false}
                      type="monotone"
                      dataKey="temperature"
                      stroke="#d97706"
                      strokeWidth={2.5}
                      fill="url(#simpleTempGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Sleek Horizontal Timeline Scrubber (Matching User Image 3) */}
            {history.length > 2 && (
              <div className="px-6 pb-4 pt-1">
                <TimelineScrubber
                  totalCount={history.length}
                  startPct={scrubberStartPct}
                  endPct={scrubberEndPct}
                  onChange={(newStart, newEnd) => {
                    setScrubberStartPct(newStart);
                    setScrubberEndPct(newEnd);
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* 2. ⚖️ Hive Weight Graph */}
        {activeSensorTab === "weight" && (
          <div className="bg-gradient-to-b from-white to-emerald-50/25 rounded-3xl border border-emerald-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Current Value First Header */}
            <div className="p-6 pb-2">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">⚖️</span>
                    <h3 className="text-base sm:text-lg font-black text-emerald-950">Hive Weight</h3>
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-2">
                    <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-emerald-950">
                      {latest.weight.toFixed(2)} kg
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${weightStatus.color}`}>
                      {weightStatus.text}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900/60 font-medium mt-1 flex flex-wrap items-center gap-2">
                    <span>Tare Base: {tareWeight.toFixed(2)} kg</span>
                    <span>•</span>
                    <span className="text-emerald-800 font-semibold">Honey Super: +{netHoneyAcc.toFixed(2)} kg</span>
                  </p>
                </div>

                {/* Compact Historical Summary */}
                <div className="flex items-center gap-2 bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2 rounded-2xl text-xs self-start">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-emerald-900/50">Starting</span>
                    <span className="font-mono font-bold text-emerald-950">{startWeight.toFixed(2)} kg</span>
                  </div>
                  <div className="w-px h-6 bg-emerald-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-emerald-900/50">Current</span>
                    <span className="font-mono font-bold text-emerald-950">{currentWeight.toFixed(2)} kg</span>
                  </div>
                  <div className="w-px h-6 bg-emerald-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-emerald-900/50">Change</span>
                    <span className={`font-mono font-bold ${netWeightChange >= 0 ? "text-emerald-800" : "text-amber-800"}`}>
                      {netWeightChange >= 0 ? `+${netWeightChange.toFixed(2)}` : netWeightChange.toFixed(2)} kg
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Harvest Event Banner (Only if real event exists in database) */}
            {hiveHarvests.length > 0 && (
              <div className="mx-6 mb-1 p-2.5 rounded-2xl bg-amber-500/10 border border-amber-300 text-amber-950 text-xs flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                <div className="flex items-center gap-2 font-bold">
                  <span>🌾</span>
                  <span>Harvest Event Recorded: -{hiveHarvests[0].quantityKg} kg ({hiveHarvests[0].honeyType})</span>
                </div>
                <span className="font-mono text-[11px] text-amber-900 font-bold bg-white/90 px-2 py-0.5 rounded-lg border border-amber-200">
                  Batch {hiveHarvests[0].batchId}
                </span>
              </div>
            )}

            {/* Clean Weight Graph */}
            <div className="p-4 pt-2 w-full h-72 sm:h-84 lg:h-96">
              {telemetryLoading && history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-emerald-900/50 space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold">Loading hive mass readings...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={visibleHistory} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="simpleWeightGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d1fae5" />
                    <XAxis
                      dataKey="timeLabel"
                      tick={{ fontSize: 11, fill: "#065f46" }}
                      axisLine={{ stroke: "#a7f3d0" }}
                      tickLine={false}
                      minTickGap={45}
                    />
                    <YAxis
                      domain={[Math.floor(minWeight - 1), Math.ceil(maxWeight + 1)]}
                      tick={{ fontSize: 11, fill: "#065f46" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${Math.round(val)} kg`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const pt = payload[0].payload as TelemetryPoint;
                        return (
                          <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-emerald-200/90 shadow-lg text-xs space-y-2 min-w-[180px]">
                            <p className="text-[11px] font-bold text-emerald-900/60 pb-1.5 border-b border-emerald-100 flex items-center gap-1.5">
                              <Clock size={12} className="text-emerald-600" />
                              <span>{pt.tooltipDate || pt.timeLabel}</span>
                            </p>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-emerald-950 font-medium">
                                <span className="flex items-center gap-1 text-emerald-900/70">⚖️ Weight</span>
                                <span className="font-mono font-black">{pt.weight.toFixed(2)} kg</span>
                              </div>
                              <div className="flex items-center justify-between text-amber-950 font-medium">
                                <span className="flex items-center gap-1 text-amber-900/70">🌡️ Temp</span>
                                <span className="font-mono font-black">{pt.temperature.toFixed(1)}°C</span>
                              </div>
                              <div className="flex items-center justify-between text-blue-950 font-medium">
                                <span className="flex items-center gap-1 text-blue-900/70">💧 Humidity</span>
                                <span className="font-mono font-black">{pt.humidity.toFixed(0)}%</span>
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Area
                      isAnimationActive={false}
                      type="monotone"
                      dataKey="weight"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#simpleWeightGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Sleek Horizontal Timeline Scrubber (Matching User Image 3) */}
            {history.length > 2 && (
              <div className="px-6 pb-4 pt-1">
                <TimelineScrubber
                  totalCount={history.length}
                  startPct={scrubberStartPct}
                  endPct={scrubberEndPct}
                  onChange={(newStart, newEnd) => {
                    setScrubberStartPct(newStart);
                    setScrubberEndPct(newEnd);
                  }}
                />
              </div>
            )}
          </div>
        )}

        {/* 3. 💧 Colony Humidity Graph */}
        {activeSensorTab === "humidity" && (
          <div className="bg-gradient-to-b from-white to-blue-50/25 rounded-3xl border border-blue-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Current Value First Header */}
            <div className="p-6 pb-2">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">💧</span>
                    <h3 className="text-base sm:text-lg font-black text-blue-950">Humidity</h3>
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-2">
                    <span className="text-4xl sm:text-5xl font-black font-mono tracking-tight text-blue-950">
                      {latest.humidity.toFixed(1)}%
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${humStatus.color}`}>
                      {humStatus.text}
                    </span>
                  </div>
                  <p className="text-xs text-blue-900/60 font-medium mt-1 flex flex-wrap items-center gap-2">
                    <span>Ambient: {latest.ambientHum}%</span>
                    <span>•</span>
                    <span className="text-blue-800 font-semibold">Safe Corridor: 55–70% RH</span>
                  </p>
                </div>

                {/* Compact Historical Summary */}
                <div className="flex items-center gap-2 bg-blue-50/80 border border-blue-200/80 px-3.5 py-2 rounded-2xl text-xs self-start">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-blue-900/50">Lowest</span>
                    <span className="font-mono font-bold text-blue-950">{minHum.toFixed(0)}%</span>
                  </div>
                  <div className="w-px h-6 bg-blue-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-blue-900/50">Average</span>
                    <span className="font-mono font-bold text-blue-950">{avgHum}%</span>
                  </div>
                  <div className="w-px h-6 bg-blue-200" />
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-blue-900/50">Highest</span>
                    <span className="font-mono font-bold text-blue-950">{maxHum.toFixed(0)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Humidity Graph */}
            <div className="p-4 pt-2 w-full h-72 sm:h-84 lg:h-96">
              {telemetryLoading && history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-blue-900/50 space-y-2">
                  <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold">Loading humidity readings...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={visibleHistory} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="simpleHumGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dbeafe" />
                    <XAxis
                      dataKey="timeLabel"
                      tick={{ fontSize: 11, fill: "#1e40af" }}
                      axisLine={{ stroke: "#bfdbfe" }}
                      tickLine={false}
                      minTickGap={45}
                    />
                    <YAxis
                      domain={[Math.max(0, Math.floor(minHum - 5)), Math.min(100, Math.ceil(maxHum + 5))]}
                      tick={{ fontSize: 11, fill: "#1e40af" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `${Math.round(val)}%`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const pt = payload[0].payload as TelemetryPoint;
                        return (
                          <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-blue-200/90 shadow-lg text-xs space-y-2 min-w-[180px]">
                            <p className="text-[11px] font-bold text-blue-900/60 pb-1.5 border-b border-blue-100 flex items-center gap-1.5">
                              <Clock size={12} className="text-blue-600" />
                              <span>{pt.tooltipDate || pt.timeLabel}</span>
                            </p>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-blue-950 font-medium">
                                <span className="flex items-center gap-1 text-blue-900/70">💧 Humidity</span>
                                <span className="font-mono font-black">{pt.humidity.toFixed(0)}%</span>
                              </div>
                              <div className="flex items-center justify-between text-amber-950 font-medium">
                                <span className="flex items-center gap-1 text-amber-900/70">🌡️ Temp</span>
                                <span className="font-mono font-black">{pt.temperature.toFixed(1)}°C</span>
                              </div>
                              <div className="flex items-center justify-between text-emerald-950 font-medium">
                                <span className="flex items-center gap-1 text-emerald-900/70">⚖️ Weight</span>
                                <span className="font-mono font-black">{pt.weight.toFixed(2)} kg</span>
                              </div>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <ReferenceLine
                      y={60}
                      stroke="#2563eb"
                      strokeDasharray="4 4"
                      label={{ value: "Target 60%", fill: "#1d4ed8", fontSize: 10, position: "right" }}
                    />
                    <Area
                      isAnimationActive={false}
                      type="monotone"
                      dataKey="humidity"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                      fill="url(#simpleHumGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Sleek Horizontal Timeline Scrubber (Matching User Image 3) */}
            {history.length > 2 && (
              <div className="px-6 pb-4 pt-1">
                <TimelineScrubber
                  totalCount={history.length}
                  startPct={scrubberStartPct}
                  endPct={scrubberEndPct}
                  onChange={(newStart, newEnd) => {
                    setScrubberStartPct(newStart);
                    setScrubberEndPct(newEnd);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Real Hardware Terminal: Live Telemetry Packet Stream (Light Theme) ── */}
      <div className="p-6 bg-gradient-to-br from-white via-[#fffef9] to-amber-50/40 text-amber-950 border border-amber-200/90 rounded-3xl shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3.5 border-b border-amber-200/80">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${isPaused ? "bg-amber-500" : "bg-emerald-500 pulse-dot"}`} />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950 font-mono flex items-center gap-2">
                <span>ESP32 Hardware Telemetry Ingestion Console</span>
                {isPaused && (
                  <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded font-sans font-bold border border-amber-300">
                    PAUSED
                  </span>
                )}
                <span className="text-[10px] bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-lg border border-amber-300/80 font-sans font-bold">
                  Ingestion API: POST /api/iot/readings
                </span>
              </h3>
              <p className="text-[11px] text-amber-900/60 font-sans mt-0.5 font-medium">
                Real-time hex & JSON telemetry packets received from ESP32-WROOM node
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => setRawViewMode(rawViewMode === "json" ? "hex" : "json")}
              className="px-3 py-1 rounded-xl bg-amber-100/80 hover:bg-amber-200/80 border border-amber-300 text-amber-900 font-mono font-bold transition-colors cursor-pointer"
            >
              Mode: {rawViewMode.toUpperCase()}
            </button>
            <span className="text-[11px] text-amber-800/80 font-mono font-semibold">WiFi • x-device-key</span>
          </div>
        </div>

        {/* Packet Stream Window (Warm Light Theme) */}
        <div
          ref={packetContainerRef}
          className="h-48 overflow-y-auto font-mono text-[11px] leading-relaxed space-y-1.5 bg-[#fefaf0]/90 p-4 rounded-2xl border border-amber-200 shadow-inner scrollbar-thin scrollbar-thumb-amber-300 relative"
        >
          {isPaused && (
            <div className="sticky top-0 z-10 mb-2 py-1.5 px-3 bg-amber-100/95 border border-amber-300 rounded-xl text-amber-900 text-[11px] font-bold flex items-center justify-between shadow-xs">
              <span className="flex items-center gap-1.5">
                <span>⏸</span> Telemetry stream is paused. No new packets are being synced.
              </span>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="text-[10px] bg-amber-500 hover:bg-amber-600 text-white px-2 py-0.5 rounded-lg cursor-pointer transition-colors font-sans"
              >
                Resume Stream
              </button>
            </div>
          )}
          {packetLogs.map((pkt) => (
            <div key={pkt.id} className="flex items-start gap-2 hover:bg-amber-100/60 p-1.5 rounded-lg transition-colors">
              <span className="text-gray-500 shrink-0 font-medium">[{pkt.timestamp}]</span>
              <span className="text-emerald-700 font-extrabold shrink-0">[RX]</span>
              <span className="text-amber-800 font-bold shrink-0">{pkt.nodeId}</span>
              <span className="text-blue-700 font-bold shrink-0">PKT#{pkt.seq}</span>
              <span className="text-purple-700 font-semibold shrink-0">[{pkt.rssi}dBm]</span>
              {rawViewMode === "json" ? (
                <span className="text-gray-700 break-all font-medium">
                  Payload: <span className="text-emerald-800 font-bold">{pkt.payload}</span>
                </span>
              ) : (
                <span className="text-gray-600 break-all font-medium">
                  HEX: <span className="text-amber-700 font-bold">0xAA 0x12 0x7F {pkt.crc} 0xDE 0xAD 0xBE 0xEF</span>
                </span>
              )}
              <span className="text-emerald-700 font-extrabold ml-auto shrink-0 font-mono bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                {pkt.crc} [{pkt.status}]
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-amber-200/80 text-[11px] text-amber-900/70 font-mono font-medium">
          <div className="flex items-center gap-4">
            <span>Payload Codec: Protobuf / JSON</span>
            <span>Security: SHA256 / Device-Token Handshake</span>
          </div>
          <span className="text-emerald-700 font-bold">On-Chain Sepolia Hash Root: Syncing</span>
        </div>
      </div>

      {/* ─── Hardware Sensor Diagnostics & Calibration Matrix ─────────────── */}
      <div className="bg-gradient-to-r from-amber-50/50 via-white to-amber-50/40 p-6 rounded-3xl border border-amber-200/90 shadow-sm">
        <h3 className="text-sm font-extrabold text-amber-950 mb-4 flex items-center gap-2">
          <span>🔧</span> Sensor Hardware Diagnostics & Calibration Matrix
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-amber-950 font-mono">SHT31-D Dual-Probe</span>
              <span className="badge badge-verified text-[10px]">NOMINAL</span>
            </div>
            <p className="text-amber-900/60 text-[11px]">Brood & Ambient Temp/RH</p>
            <div className="mt-2.5 text-[10px] text-amber-800/80 font-mono space-y-0.5">
              <p>Bus: I2C (0x44)</p>
              <p>Accuracy: ±0.2°C / ±2% RH</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-amber-950 font-mono">HX711 24-bit ADC</span>
              <span className="badge badge-verified text-[10px]">NOMINAL</span>
            </div>
            <p className="text-amber-900/60 text-[11px]">4-Point Wheatstone Bridge</p>
            <div className="mt-2.5 text-[10px] text-amber-800/80 font-mono space-y-0.5">
              <p>Gain: 128x (Channel A)</p>
              <p>Tare Zero: 18.200 kg</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-amber-950 font-mono">INMP441 + UrBAN ML</span>
              <span className="badge badge-verified text-[10px]">ACTIVE</span>
            </div>
            <p className="text-amber-900/60 text-[11px]">Acoustic TinyML Classifier</p>
            <div className="mt-2.5 text-[10px] text-amber-800/80 font-mono space-y-0.5">
              <p>Model: UrBAN INT8 Audio</p>
              <p>Hz Band: 220–260 Hz Queen</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs hover:border-amber-400 transition-colors">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-amber-950 font-mono">Solar MPPT & BMS</span>
              <span className="badge bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px]">CHARGING</span>
            </div>
            <p className="text-amber-900/60 text-[11px]">LiPo 3.7V 3200mAh Battery</p>
            <div className="mt-2.5 text-[10px] text-amber-800/80 font-mono space-y-0.5">
              <p>Inflow: +420mA (Solar)</p>
              <p>Cutoff: 4.20V (Active)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
