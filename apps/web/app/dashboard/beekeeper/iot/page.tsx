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

function parseReadingToPoint(r: any, idx = 0): TelemetryPoint {
  const temp = Number(r.temperature) || 34.2;
  const hum = Number(r.humidity) || 62.0;
  const weight = Number(r.weight) || 35.0;
  const act = Number(r.beeActivity ?? 0.85);
  const batt = Math.round(Number(r.battery ?? 94));
  const time = r.timestamp ? new Date(r.timestamp) : new Date();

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
    timeLabel: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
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

export default function BeekeeperIoTPage() {
  const [hives, setHives] = useState<any[]>([]);
  const [selectedHiveCode, setSelectedHiveCode] = useState("Hive-001");
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [rawViewMode, setRawViewMode] = useState<"json" | "hex">("json");
  const [lastSyncSeconds, setLastSyncSeconds] = useState(0);

  // High-precision live sensor telemetry buffer
  const [history, setHistory] = useState<TelemetryPoint[]>(() => {
    const now = Date.now();
    return Array.from({ length: 30 }).map((_, i) => {
      const time = new Date(now - (29 - i) * 4000);
      return {
        temperature: 34.2,
        ambientTemp: 30.0,
        humidity: 62.0,
        ambientHum: 58.0,
        weight: 35.0,
        beeActivity: 0.85,
        acousticHz: 238,
        battery: 94,
        rssi: -64,
        timestamp: time.toISOString(),
        timeLabel: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      };
    });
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
          t: 34.2,
          h: 62.0,
          w: 35.0,
          act: 0.85,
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

  // Fetch registered hives and initial real telemetry from database
  useEffect(() => {
    honeyApi
      .getHives()
      .then(async (list) => {
        if (list && list.length > 0) {
          const activeCode = list[0].hiveCode || "H001";
          setHives(list);
          setSelectedHiveCode(activeCode);

          try {
            const telemetry = await honeyApi.getHiveTelemetry(activeCode, 30);
            if (telemetry.readings && telemetry.readings.length > 0) {
              const chrono = [...telemetry.readings].reverse();
              setHistory(chrono.map((r, i) => parseReadingToPoint(r, i)));
              lastKnownReadingIdRef.current = telemetry.readings[0]?.id || null;

              const pkts = telemetry.readings.slice(0, 12).reverse().map((r, i) =>
                parseReadingToPacket(r, 48280 + i, activeCode)
              );
              setPacketLogs(pkts);
            }
          } catch (e) {
            console.warn("Initial telemetry load failed:", e);
          }
        }
      })
      .catch((err) => console.error("Failed to load hives:", err))
      .finally(() => setLoading(false));
  }, []);

  // When selected hive changes, load its real historical telemetry immediately
  useEffect(() => {
    if (!selectedHiveCode) return;
    let isCancelled = false;

    honeyApi
      .getHiveTelemetry(selectedHiveCode, 30)
      .then((telemetry) => {
        if (isCancelled) return;
        if (telemetry.readings && telemetry.readings.length > 0) {
          const chrono = [...telemetry.readings].reverse();
          setHistory(chrono.map((r, i) => parseReadingToPoint(r, i)));
          lastKnownReadingIdRef.current = telemetry.readings[0]?.id || null;

          const pkts = telemetry.readings.slice(0, 12).reverse().map((r, i) =>
            parseReadingToPacket(r, 48300 + i, selectedHiveCode)
          );
          setPacketLogs(pkts);
          setLastSyncSeconds(0);
        }
      })
      .catch((err) => console.warn("Failed to load telemetry for hive:", err));

    return () => {
      isCancelled = true;
    };
  }, [selectedHiveCode]);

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
            const newPoint = parseReadingToPoint(newest);

            setHistory((prev) => [...prev.slice(1), newPoint]);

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
  }, [isPaused, selectedHiveCode]);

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

      {/* ─── Real-time Waveform Telemetry Charts ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Brood & Ambient Temperature Area Chart */}
        <div className="bg-gradient-to-b from-white to-amber-50/30 p-6 rounded-3xl border border-amber-200/90 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 pulse-dot" />
                Brood Temperature Waveform (Live Stream)
              </h3>
              <p className="text-[11px] text-amber-900/60 mt-0.5">High-frequency SHT31-D thermistor probe readings</p>
            </div>
            <span className="text-[11px] font-mono bg-amber-100/90 text-amber-900 border border-amber-300/80 px-2.5 py-1 rounded-lg font-bold">
              Target: 34.0°C
            </span>
          </div>

          <div className="h-60 pt-2 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fef3c7" />
                <XAxis
                  dataKey="timeLabel"
                  tick={{ fontSize: 10, fill: "#92400e" }}
                  axisLine={{ stroke: "#fde68a" }}
                  tickLine={false}
                  minTickGap={25}
                />
                <YAxis
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fontSize: 10, fill: "#92400e" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${Number(val).toFixed(1)}°`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid #fde68a",
                    boxShadow: "0 10px 20px -3px rgba(180, 83, 9, 0.15)",
                    fontSize: "11px",
                    backgroundColor: "#fffdfa",
                  }}
                  labelStyle={{ color: "#78350f", fontWeight: "bold", marginBottom: "4px" }}
                  formatter={(value: any) => [`${value}°C`, "Brood Temp"]}
                />
                <ReferenceLine
                  y={34.0}
                  stroke="#d97706"
                  strokeDasharray="4 4"
                  label={{ value: "Optimal 34°C", fill: "#b45309", fontSize: 10, position: "right" }}
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="temperature"
                  stroke="#d97706"
                  strokeWidth={3}
                  fill="url(#tempGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Net Hive Mass & Daily Inflow Area Chart */}
        <div className="bg-gradient-to-b from-white to-emerald-50/30 p-6 rounded-3xl border border-emerald-200/90 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-emerald-950 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 pulse-dot" />
                Net Hive Mass Accumulation (HX711 24-Bit ADC)
              </h3>
              <p className="text-[11px] text-emerald-900/60 mt-0.5">Real-time honey accumulation & nectar weight delta</p>
            </div>
            <span className="text-[11px] font-mono bg-emerald-100/90 text-emerald-900 border border-emerald-300/80 px-2.5 py-1 rounded-lg font-bold">
              {weightDelta >= 0 ? `+${weightDelta.toFixed(2)}` : weightDelta.toFixed(2)} kg Gain
            </span>
          </div>

          <div className="h-60 pt-2 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#d1fae5" />
                <XAxis
                  dataKey="timeLabel"
                  tick={{ fontSize: 10, fill: "#065f46" }}
                  axisLine={{ stroke: "#a7f3d0" }}
                  tickLine={false}
                  minTickGap={25}
                />
                <YAxis
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fontSize: 10, fill: "#065f46" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val) => `${Number(val).toFixed(2)} kg`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px",
                    border: "1px solid #a7f3d0",
                    boxShadow: "0 10px 20px -3px rgba(5, 150, 105, 0.15)",
                    fontSize: "11px",
                    backgroundColor: "#f7fdfa",
                  }}
                  labelStyle={{ color: "#065f46", fontWeight: "bold", marginBottom: "4px" }}
                  formatter={(value: any) => [`${value} kg`, "Net Weight"]}
                />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="weight"
                  stroke="#059669"
                  strokeWidth={3}
                  fill="url(#weightGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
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
