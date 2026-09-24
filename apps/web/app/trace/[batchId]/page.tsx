"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import { speakSpeechText } from "@/lib/speech";
import { useLanguage } from "@/context/LanguageContext";
import BranchingLineageTree from "@/components/supply-chain/BranchingLineageTree";
import dynamic from "next/dynamic";

const ScanLocationMap = dynamic(() => import("@/components/ScanLocationMap"), {
  ssr: false,
  loading: () => (
    <div className="h-64 w-full rounded-2xl bg-amber-50/50 border border-amber-200 animate-pulse flex flex-col items-center justify-center text-xs text-amber-800 gap-2">
      <span className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
      <span>Loading High-Precision GPS Map…</span>
    </div>
  ),
});

function StatusGlyph({
  state,
  size = 56,
}: {
  state: "ok" | "fail" | "warn" | "pending";
  size?: number;
}) {
  const s = { width: size, height: size };
  if (state === "ok")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "9999px", background: "var(--ink)", color: "var(--paper)" }}
        aria-hidden
      >
        <AppIcon name="check" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "fail")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "22%", background: "#dc2626", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="cross" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "warn")
    return (
      <span
        className="flex items-center justify-center shadow-sm"
        style={{ ...s, borderRadius: "9999px", background: "#f59e0b", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="warn" size={size * 0.55} ariaLabel="" />
      </span>
    );
  return (
    <span
      className="flex items-center justify-center"
      style={{ ...s, borderRadius: "9999px", background: "var(--bg-muted)", color: "var(--ink-soft)" }}
      aria-hidden
    >
      <AppIcon name="pending" size={size * 0.55} ariaLabel="" />
    </span>
  );
}

export default function ConsumerTracePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const rawBatchId = params.batchId as string;
  const batchId = rawBatchId ? decodeURIComponent(rawBatchId) : "";
  const router = useRouter();

  const [data, setData] = useState<any>(() => {
    // SWR: show cached data instantly while revalidating
    if (typeof window !== "undefined" && batchId) {
      try {
        const cached = localStorage.getItem(`trace_${batchId}`);
        if (cached) return JSON.parse(cached);
      } catch {}
    }
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  // GPS Location Telemetry State (Laptop & Mobile)
  const [geoCoordinates, setGeoCoordinates] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number | null;
  } | null>(null);
  const [geoStatus, setGeoStatus] = useState<"IDLE" | "PROMPTING" | "GRANTED" | "DENIED">("IDLE");

  const stopSpeech = useCallback(() => {
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  const fetchConsumerPassport = useCallback(async (overrideCoords?: {
    latitude: number;
    longitude: number;
    accuracy?: number | null;
  }) => {
    if (!batchId) return;
    try {
      if (!data) setLoading(true);
      const jParam = searchParams.get("j");
      const sParam = searchParams.get("s");
      let url = `/api/trace/${encodeURIComponent(batchId)}`;
      const q = new URLSearchParams();
      if (jParam) q.set("j", jParam);
      if (sParam) q.set("s", sParam);

      // Attach high-precision GPS telemetry coordinates if available
      const activeCoords = overrideCoords || geoCoordinates;
      if (activeCoords?.latitude && activeCoords?.longitude) {
        q.set("lat", activeCoords.latitude.toString());
        q.set("lng", activeCoords.longitude.toString());
        if (activeCoords.accuracy) {
          q.set("accuracy", activeCoords.accuracy.toString());
        }
      }

      if (q.toString()) url += `?${q.toString()}`;

      const res = await fetch(url);
      if (!res.ok) {
        const errData = await res.json();
        setData(null);
        setError(errData.error || "Batch not found on the blockchain registry.");
        try { localStorage.removeItem(`trace_${batchId}`); } catch {}
        return;
      }
      const json = await res.json();
      setData(json);
      // Cache response for instant revisit
      try { localStorage.setItem(`trace_${batchId}`, JSON.stringify(json)); } catch {}
    } catch (err: any) {
      console.error("Trace load error:", err);
      setData(null);
      setError("Failed to fetch honey authenticity data.");
      try { localStorage.removeItem(`trace_${batchId}`); } catch {}
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId, geoCoordinates]);

  // High-accuracy device GPS requester (Laptop Wi-Fi Triangulation + Mobile GPS Chip)
  const requestHighPrecisionLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("DENIED");
      return;
    }

    setGeoStatus("PROMPTING");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setGeoCoordinates(coords);
        setGeoStatus("GRANTED");
        // Refetch with exact GPS telemetry to log in database & display on map
        fetchConsumerPassport(coords);
      },
      (geoErr) => {
        console.warn("High-accuracy GPS request denied or timed out:", geoErr.message);
        setGeoStatus("DENIED");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, [fetchConsumerPassport]);

  useEffect(() => {
    fetchConsumerPassport();
    // Auto-prompt GPS permission on initial page view (mobile & desktop)
    requestHighPrecisionLocation();
  }, [fetchConsumerPassport, requestHighPrecisionLocation]);

  const { language } = useLanguage();
  const isHi = language === "hi";

  const formatEventDate = (timestampOrDate?: string) => {
    if (!timestampOrDate) return "";
    try {
      const d = new Date(timestampOrDate);
      if (isNaN(d.getTime())) return timestampOrDate;
      return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return timestampOrDate;
    }
  };

  const groupedJourney = useMemo(() => {
    const events = data?.journey || [];
    if (!events.length) return [];

    const result: any[] = [];
    let i = 0;

    while (i < events.length) {
      const current = events[i];
      const isTransferInitiated =
        current.stage === "PENDING_TRANSFER" ||
        (current.location && current.location.toLowerCase().includes("transferred on-chain")) ||
        (current.notes && current.notes.toLowerCase().startsWith("transfer initiated"));

      if (isTransferInitiated) {
        // Look ahead for corresponding acceptance or rejection event
        const next = events[i + 1];
        const isTransferCompletion =
          next &&
          (next.location?.toLowerCase().includes("accepted transfer") ||
           next.location?.toLowerCase().includes("rejected") ||
           next.stage === "TRANSFER_REJECTED" ||
           ["PROCESSING", "DISTRIBUTION", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(next.stage));

        if (isTransferCompletion) {
          result.push({
            type: "TRANSFER_GROUP",
            initiated: current,
            completed: next,
            status:
              next.stage === "TRANSFER_REJECTED" || next.location?.toLowerCase().includes("rejected")
                ? "REJECTED"
                : "ACCEPTED",
            stage:
              next.stage === "PROCESSING"
                ? "PROCESSING"
                : (next.stage === "DISTRIBUTION" || next.stage === "DISTRIBUTED")
                ? "DISTRIBUTION"
                : next.stage === "RETAIL"
                ? "RETAIL"
                : next.stage === "COMPLETED"
                ? "COMPLETED"
                : next.stage,
          });
          i += 2;
          continue;
        } else {
          result.push({
            type: "TRANSFER_GROUP",
            initiated: current,
            completed: null,
            status: "PENDING",
            stage: "IN_TRANSIT",
          });
          i++;
          continue;
        }
      }

      const isLabTestRequested =
        current.stage === "TEST_REQUESTED" ||
        (current.location && current.location.toLowerCase().includes("lab request")) ||
        (current.notes && current.notes.toLowerCase().startsWith("lab test requested"));

      if (isLabTestRequested) {
        // Look ahead for corresponding quality test completion
        const next = events[i + 1];
        const isLabTestCompletion =
          next && (next.stage === "QUALITY_TESTED" || next.stage === "LAB_TESTING");

        if (isLabTestCompletion) {
          result.push({
            type: "LAB_TEST_GROUP",
            initiated: current,
            completed: next,
            status:
              next.notes?.toLowerCase().includes("failed") || next.location?.toLowerCase().includes("failed")
                ? "FAILED"
                : "PASSED",
          });
          i += 2;
          continue;
        } else {
          result.push({
            type: "LAB_TEST_GROUP",
            initiated: current,
            completed: null,
            status: "PENDING",
          });
          i++;
          continue;
        }
      }

      result.push({
        type: "SINGLE",
        event: current,
      });
      i++;
    }

    return result;
  }, [data?.journey]);

  const isTampered = !!data?.tampered;
  const isRecalled = !!data?.recalled;
  const inDanger = isTampered || isRecalled;
  const verdictState = inDanger ? "fail" : data?.verified ? "ok" : "warn";

  const handleSpeakAlert = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    const reasonText = data?.recallReason || (isTampered ? "Cryptographic hash mismatch" : "Product recall active");
    const script = isTampered
      ? (isHi
          ? "चेतावनी! इस शहद के डेटा में अनधिकृत छेड़छाड़ पाई गई है। इसका Keccak-256 हैश ब्लॉकचेन से मेल नहीं खाता। कृपया इस शहद का सेवन न करें।"
          : "Warning! Tampering detected in this honey batch. Cryptographic hash does not match the blockchain. Do not consume.")
      : (isHi
          ? `सावधानी! KVIC अधिकारियों ने यह बैच वापस ले लिया है। कारण: ${reasonText}। कृपया इसका सेवन न करें और बोतल को विक्रेता को वापस लौटाएं।`
          : `Alert! Authorities have recalled this honey batch. Reason: ${reasonText}. Please do not consume and return the bottle to point of sale.`);

    const cancelFn = await speakSpeechText({
      text: script,
      language: isHi ? "hi" : "en",
      onStart: () => setSpeaking(true),
      onEnd: () => {
        setSpeaking(false);
        cancelSpeechRef.current = null;
      },
      onError: () => {
        setSpeaking(false);
        cancelSpeechRef.current = null;
      },
    });
    cancelSpeechRef.current = cancelFn;
  }, [speaking, isTampered, isHi, data, stopSpeech]);

  if (loading && !data) {
    return (
      <div className="mx-auto min-h-[100dvh] w-full max-w-[480px] px-4 py-10" aria-busy="true">
        <div className="skeleton h-8 w-28 rounded-lg" />
        <div className="card mt-6 space-y-4 text-center p-6">
          <div className="skeleton mx-auto h-16 w-16 rounded-full" />
          <div className="skeleton h-7 w-3/4 mx-auto rounded-md" />
          <div className="skeleton h-4 w-1/2 mx-auto rounded-md" />
        </div>
        <div className="card mt-4 space-y-3 p-5">
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-2/3 rounded" />
          <div className="skeleton h-4 w-4/5 rounded" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col items-center justify-center px-4 text-center py-12">
        <StatusGlyph state="warn" size={64} />
        <h1 className="text-xl font-black mt-4 text-gray-900 font-[family-name:var(--font-outfit)]">
          Honey Batch Not Found
        </h1>
        <p className="text-sm text-gray-600 mt-2 max-w-xs">
          This QR code is not registered on the official HoneyChain registry.
        </p>
        <p className="mt-2 font-mono text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-lg">
          {decodeURIComponent(batchId)}
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all"
        >
          <AppIcon name="home" size={16} ariaLabel="" />
          <span>HoneyChain Home</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-[100dvh] w-full max-w-[480px] px-4 pb-12 pt-3 font-sans">
      {/* ── Top Bar: Brand and Batch Identifier ── */}
      <header className="flex items-center justify-between gap-2 py-2.5 border-b border-amber-200/60 mb-3">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-900 hover:bg-amber-100 transition-colors"
            title="Home"
          >
            <AppIcon name="back" size={14} />
          </Link>
          <Image src="/apple-icon.png" alt="HoneyChain" width={22} height={22} className="rounded-md object-contain shadow-2xs" />
          <span className="font-bold text-xs tracking-wider uppercase text-amber-900 font-[family-name:var(--font-outfit)]">
            HoneyChain
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-extrabold border border-amber-300">
            KVIC
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-bold text-gray-500 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/80">
            {data.batchId || batchId}
          </span>
        </div>
      </header>

      {/* ── Emergency Safety Directive Card (In-Page, Non-Intrusive, Highly Visible) ── */}
      {inDanger && (
        <section className="mb-4 rounded-3xl bg-gradient-to-br from-rose-500/10 via-rose-100/40 to-white border-2 border-rose-300 shadow-sm p-5 text-left space-y-3 relative overflow-hidden">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
              <AppIcon name={isTampered ? "warn" : "cross"} size={22} ariaLabel="" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-200 text-rose-900 border border-rose-300">
                  {isTampered ? (isHi ? "ब्लॉकचेन मिसमैच" : "Tamper Alert") : (isHi ? "खाद्य सुरक्षा आदेश" : "Official Food Safety Recall")}
                </span>
                <span className="text-[10px] font-mono font-bold text-rose-800/80">KVIC Directive #2026</span>
              </div>
              <h2 className="text-base font-black text-rose-950 font-[family-name:var(--font-outfit)] leading-snug">
                {isTampered
                  ? (isHi ? "उत्पाद छेड़छाड़ चेतावनी — सेवन न करें" : "Cryptographic Tamper Alert — Do Not Consume")
                  : (isHi ? "आधिकारिक बैच रिकॉल — सेवन न करें" : "Official Batch Recall — Do Not Consume")}
              </h2>
              <p className="text-xs text-rose-900/85 leading-relaxed">
                {isTampered
                  ? (isHi
                      ? "इस बोतल का डेटा ब्लॉकचेन पर दर्ज अपरिवर्तनीय रिकॉर्ड से मेल नहीं खाता है। संभावित मिलावट या अनधिकृत फेरबदल।"
                      : "This bottle's metadata does not match the immutable blockchain record. Suspected illicit blending or unauthorized tampering.")
                  : (data.recallReason || (isHi
                      ? "अधिकारियों ने यह बैच वापस ले लिया है: बाजार निगरानी परीक्षण (NMR / C4) के बाद विसंगति पाई गई।"
                      : "Authorities have recalled this batch: Product anomaly detected via post-market NMR / C4 testing."))}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-rose-100/80 border border-rose-200 text-xs text-rose-950 flex items-start gap-2">
            <span className="text-base leading-none shrink-0">🚫</span>
            <p className="text-[11px] font-medium leading-snug">
              {isHi
                ? "उपभोक्ता निर्देश: कृपया इस शहद का सेवन न करें। बोतल को विक्रेता को वापस करके 100% रिफंड प्राप्त करें।"
                : "Consumer Directive: Do not consume this product. Return bottle to your retailer or contact KVIC enforcement for a full refund."}
            </p>
          </div>

          {/* Audio & Status Row */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleSpeakAlert}
              className="py-2 px-3.5 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 active:scale-98 text-rose-900 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              {speaking ? (
                <>
                  <AppIcon name="cross" size={14} ariaLabel="" className="text-rose-600" />
                  <span>{isHi ? "आवाज रोकें" : "Stop Audio Directive"}</span>
                </>
              ) : (
                <>
                  <AppIcon name="listen" size={14} ariaLabel="" className="text-rose-700" />
                  <span>{isHi ? "ऑडियो निर्देश सुनें" : "Listen Audio Directive"}</span>
                </>
              )}
            </button>

            <span className="text-[10px] text-rose-700 font-bold bg-white/80 px-2 py-1 rounded-lg border border-rose-200">
              {isHi ? "सुरक्षा निर्देश लागू" : "Enforcement Active"}
            </span>
          </div>
        </section>
      )}

      {/* ── Verdict Hero Banner ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-sm p-6 text-center relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative flex flex-col items-center">
          <div className="mb-3">
            <StatusGlyph state={verdictState} size={64} />
          </div>

          <h1 className="text-2xl font-black text-gray-900 font-[family-name:var(--font-outfit)] tracking-tight inline-flex items-center justify-center gap-2 flex-wrap">
            {isTampered ? (
              <>Tampering Detected <AppIcon name="warn" size={22} ariaLabel="" className="text-red-600" /></>
            ) : isRecalled ? (
              <>Batch Recalled <AppIcon name="cross" size={22} ariaLabel="" className="text-red-600" /></>
            ) : (
              <>Genuine Pure Honey <AppIcon name="check" size={22} ariaLabel="" className="text-emerald-600" /></>
            )}
          </h1>

          <p className="text-xs font-semibold text-gray-500 mt-1">
            {isTampered
              ? "Cryptographic verification failed — Do not consume"
              : isRecalled
              ? "Recalled by safety authorities"
              : "Verified on HoneyChain Blockchain"}
          </p>

          {/* Trust Score Bar */}
          <div className="w-full mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-600">
              Trust & Authenticity
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black text-amber-950 font-mono">
                {data.trustScore}
              </span>
              <span className="text-[11px] font-semibold text-gray-400">/ 100</span>
            </div>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                data.trustScore > 85 ? "bg-emerald-500" : data.trustScore > 60 ? "bg-amber-500" : "bg-red-500"
              }`}
              style={{ width: `${data.trustScore}%` }}
            />
          </div>
        </div>
      </section>

      {/* ── Real-World GPS Telemetry & High-Resolution Map ── */}
      {(data.scanCoords?.latitude && data.scanCoords?.longitude) || (geoCoordinates?.latitude && geoCoordinates?.longitude) ? (
        <section className="mt-4">
          <ScanLocationMap
            latitude={data.scanCoords?.latitude ?? geoCoordinates!.latitude}
            longitude={data.scanCoords?.longitude ?? geoCoordinates!.longitude}
            accuracy={data.scanCoords?.accuracy ?? geoCoordinates?.accuracy}
            batchId={data.batchId}
            bottleSerial={searchParams.get("j") || data.bottleCheck?.serial || data.jarCheck?.serial || undefined}
            scanCount={data.bottleScanTelemetry?.scanCount || data.bottleCheck?.scannedCount || data.jarCheck?.scannedCount || 1}
            timestamp={new Date().toISOString()}
            locationName={data.scannedLocation}
          />
        </section>
      ) : (
        <section className="mt-4 bg-gradient-to-r from-amber-50 to-orange-50/70 rounded-2xl border border-amber-200/90 p-4 flex items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-900 flex items-center justify-center font-bold text-sm shrink-0">
              📍
            </div>
            <div>
              <p className="font-bold text-gray-900 leading-snug">
                {isHi ? "सटीक जीपीएस स्थान जांच" : "High-Precision GPS Telemetry"}
              </p>
              <p className="text-[11px] text-gray-500">
                {geoStatus === "PROMPTING"
                  ? (isHi ? "डिवाइस से स्थान अनुमति ली जा रही है..." : "Requesting GPS permission from device…")
                  : (isHi
                      ? "सटीक स्थान (जैसे कॉलेज या भवन) देखने हेतु जीपीएस सक्षम करें"
                      : "Pinpoint exact scan spot (e.g. MSIT / Bharati College building level)")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => requestHighPrecisionLocation()}
            className="shrink-0 px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 active:scale-95 text-white font-bold rounded-xl text-xs transition-all cursor-pointer shadow-xs"
          >
            {geoStatus === "PROMPTING" ? "Locating…" : "Enable GPS"}
          </button>
        </section>
      )}

      {/* ── Every Bottle's Full Truth (Farmer & Flora Details) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3.5">
        <h2 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)] flex items-center justify-between">
          <span>Batch & Packaging Custody Truth</span>
          <span className="text-[10px] font-mono text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md">
            {data.batchId}
          </span>
        </h2>

        <div className="divide-y divide-gray-100 text-xs">
          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="profile" size={14} ariaLabel="" />
              <span>Beekeeper</span>
            </span>
            <span className="font-bold text-gray-900 text-right">
              {data.beekeeper?.name}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="store" size={14} ariaLabel="" />
              <span>Village / Apiary Area</span>
            </span>
            <span className="font-semibold text-gray-800 text-right">
              {data.originLocation}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="flower" size={14} ariaLabel="" />
              <span>Flower Source</span>
            </span>
            <span className="font-bold text-amber-900 text-right">
              {data.honeyType}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">Harvest Location</span>
            <p className="font-semibold text-gray-800 mt-0.5 leading-snug">{data.originLocation}</p>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">Harvest Date</span>
            <p className="font-semibold text-gray-800 mt-0.5">{data.harvestDate}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">Registered Beekeeper</span>
            <p className="font-semibold text-gray-800 mt-0.5">{data.beekeeper?.name}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-gray-400 font-bold uppercase block">Cluster ID</span>
            <p className="font-mono text-[11px] font-bold text-amber-900 mt-0.5">{data.batchId}</p>
          </div>
        </div>
      </section>

      {/* ── NABL Quality Laboratory Testing Summary ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100/70 border border-emerald-200 flex items-center justify-center text-emerald-800 shrink-0">
              <AppIcon name="lab" size={16} ariaLabel="" />
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                NABL Laboratory Purity Testing
              </h3>
              <p className="text-[11px] text-gray-500">
                {data.quality?.labName ? `Tested by ${data.quality.labName}` : "CBRTI Pune / NABL Accredited Center"}
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            {data.quality?.tested && data.quality?.status === "PASS" ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <AppIcon name="check" size={12} ariaLabel="" />
                <span>Certified Pure</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                <AppIcon name="pending" size={12} ariaLabel="" />
                <span>Pending Verification</span>
              </span>
            )}
          </div>
        </div>

        {/* Lab Parameters pill row — only shown when lab test is completed */}
        {data.quality?.tested && data.quality?.status === "PASS" && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">Moisture</span>
              <span className="text-xs font-bold text-gray-800">{data.quality?.moisture}%</span>
              <span className="text-[9px] text-emerald-600 block">&lt; 20% (Govt OK)</span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">F/G Ratio</span>
              <span className="text-xs font-bold text-gray-800">
                {data.quality?.fructose && data.quality?.glucose
                  ? (data.quality.fructose / data.quality.glucose).toFixed(2)
                  : "—"}
              </span>
              <span className="text-[9px] text-emerald-600 block">Natural</span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">HMF Level</span>
              <span className="text-xs font-bold text-gray-800">{data.quality?.hmf} mg/kg</span>
              <span className="text-[9px] text-emerald-600 block">&lt; 80 mg/kg</span>
            </div>
          </div>
        )}
      </section>

      {/* ── Honey's Traceability Journey Timeline ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3">
        <h2 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)]">
          {isHi ? "इस शहद की प्रामाणिक यात्रा" : "This Honey's Journey"}
        </h2>

        <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-amber-200">
          {(groupedJourney && groupedJourney.length > 0) ? (
            groupedJourney.map((item: any, idx: number) => {
              if (item.type === "TRANSFER_GROUP") {
                const init = item.initiated;
                const comp = item.completed;
                const recipientName =
                  init.actorName ||
                  init.notes?.match(/initiated to (.*?)(?:\s*\((.*?)\)|$)/i)?.[1]?.trim() ||
                  "Consignee";
                const recipientRole =
                  init.actorRole ||
                  init.notes?.match(/\((.*?)\)/)?.[1]?.trim() ||
                  "DISTRIBUTOR";
                const initDate = formatEventDate(init.timestamp);
                const compDate = comp ? formatEventDate(comp.timestamp) : null;
                const actorName = comp?.actorName || comp?.actor || recipientName;
                const displayStage = item.stage ? item.stage.toUpperCase() : "DISTRIBUTION";

                return (
                  <div key={`transfer-${idx}`} className="relative flex items-start gap-3">
                    {/* Timeline node icon */}
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-2">
                      <AppIcon name="truck" size={14} ariaLabel="" />
                    </div>

                    {/* Handover Outline Box (Matching Image 1) */}
                    <div className="min-w-0 flex-1 rounded-2xl border-2 border-blue-200/90 bg-[#fafcff] p-3.5 sm:p-4 shadow-2xs space-y-2.5">
                      {/* Top: Transfer Initiated */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-blue-900 leading-snug">
                            {isHi ? `${recipientName} को हस्तांतरण प्रारंभ` : `Transfer Initiated to ${recipientName}`}
                          </h4>
                          {initDate && (
                            <span className="text-[11px] text-gray-400 font-medium shrink-0">
                              {initDate}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Transfer initiated to {recipientName} ({recipientRole})
                        </p>
                      </div>

                      {/* Vertical connector line */}
                      <div className="border-l-2 border-blue-200 h-3.5 ml-2" />

                      {/* Bottom: Transfer Accepted / Rejected / In Progress */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          {item.status === "ACCEPTED" ? (
                            <h4 className="text-xs sm:text-sm font-bold text-emerald-700 leading-snug">
                              {isHi ? `हस्तांतरण स्वीकृत • चरण: ${displayStage}` : `Transfer Accepted • Stage: ${displayStage}`}
                            </h4>
                          ) : item.status === "REJECTED" ? (
                            <h4 className="text-xs sm:text-sm font-bold text-rose-700 leading-snug">
                              {isHi ? `हस्तांतरण अस्वीकृत • चरण: ${displayStage}` : `Transfer Rejected • Stage: ${displayStage}`}
                            </h4>
                          ) : (
                            <h4 className="text-xs sm:text-sm font-bold text-amber-700 flex items-center gap-1.5 leading-snug">
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                              {isHi ? "हस्तांतरण प्रक्रिया में • स्वीकृति प्रतीक्षित" : "Transfer in Progress • Awaiting Acceptance"}
                            </h4>
                          )}
                          {compDate && (
                            <span className="text-[11px] text-gray-400 font-medium shrink-0">
                              {compDate}
                            </span>
                          )}
                        </div>

                        {item.status === "ACCEPTED" && (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Transfer accepted by {actorName}
                          </p>
                        )}
                        {item.status === "REJECTED" && (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Transfer rejected by {actorName}
                          </p>
                        )}
                        {item.status === "PENDING" && (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Consignment is currently in transit to {recipientName} ({recipientRole})
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              if (item.type === "LAB_TEST_GROUP") {
                const init = item.initiated;
                const comp = item.completed;
                const initDate = formatEventDate(init.timestamp);
                const compDate = comp ? formatEventDate(comp.timestamp) : null;
                const labName = comp?.actorName || comp?.actor || init?.actorName || init?.actor || "National Quality Testing Lab";

                return (
                  <div key={`lab-group-${idx}`} className="relative flex items-start gap-3">
                    {/* Timeline node icon */}
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-2">
                      <AppIcon name="lab" size={14} ariaLabel="" />
                    </div>

                    {/* Quality Testing Outline Box */}
                    <div className="min-w-0 flex-1 rounded-2xl border-2 border-emerald-200/90 bg-[#f7fdfa] p-3.5 sm:p-4 shadow-2xs space-y-2.5">
                      {/* Top: Test Requested */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-emerald-950 leading-snug">
                            {isHi ? "प्रयोगशाला गुणवत्ता निरीक्षण अनुरोधित" : "Lab Quality Inspection Requested"}
                          </h4>
                          {initDate && (
                            <span className="text-[11px] text-gray-400 font-medium shrink-0">
                              {initDate}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Sample submitted to {labName} ({init.location || "Lab Request"})
                        </p>
                      </div>

                      {/* Vertical connector line */}
                      <div className="border-l-2 border-emerald-200 h-3.5 ml-2" />

                      {/* Bottom: Quality Tested / In Progress */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          {item.status === "PASSED" ? (
                            <h4 className="text-xs sm:text-sm font-bold text-emerald-700 leading-snug">
                              {isHi ? "गुणवत्ता परीक्षित एवं प्रमाणित • NABL सत्यापित" : "Quality Tested & Certified • NABL Verified"}
                            </h4>
                          ) : item.status === "FAILED" ? (
                            <h4 className="text-xs sm:text-sm font-bold text-rose-700 leading-snug">
                              {isHi ? "गुणवत्ता परीक्षण विफल • अस्वीकृत" : "Quality Test Failed • Rejected"}
                            </h4>
                          ) : (
                            <h4 className="text-xs sm:text-sm font-bold text-amber-700 flex items-center gap-1.5 leading-snug">
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                              {isHi ? "प्रयोगशाला परीक्षण प्रक्रिया में • परिणाम प्रतीक्षित" : "Lab Testing in Progress • Result Awaiting"}
                            </h4>
                          )}
                          {compDate && (
                            <span className="text-[11px] text-gray-400 font-medium shrink-0">
                              {compDate}
                            </span>
                          )}
                        </div>

                        {comp ? (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Purity verified and certified by {labName} ({comp.location || "Haryana, India"})
                          </p>
                        ) : (
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Sample currently undergoing chemical NMR and moisture analysis
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              // Single standard stage event
              const step = item.event;
              const stageConfig: Record<string, { icon: IconKey; bg: string; label: string }> = {
                HARVEST: { icon: "hives", bg: "bg-amber-500", label: "Harvested from Apiary" },
                PROCESSING: { icon: "factory", bg: "bg-amber-600", label: "Centrifugal Filtration & Cold Settling" },
                LAB_TESTING: { icon: "lab", bg: "bg-emerald-600", label: "NABL Quality Laboratory Testing" },
                QUALITY_TESTED: { icon: "lab", bg: "bg-emerald-600", label: "Quality Tested & Certified" },
                TEST_REQUESTED: { icon: "lab", bg: "bg-blue-600", label: "Lab Quality Inspection Requested" },
                PACKAGING: { icon: "batches", bg: "bg-amber-800", label: "Packaged & Tamper-Proof Sealed" },
                DISTRIBUTION: { icon: "truck", bg: "bg-blue-600", label: "Distribution & Transit" },
                DISTRIBUTED: { icon: "truck", bg: "bg-blue-600", label: "Distribution & Transit" },
                RETAIL: { icon: "store", bg: "bg-violet-600", label: "Retail Delivery" },
                COMPLETED: { icon: "check", bg: "bg-emerald-600", label: "Consumer Retail Ready" },
                RECALLED: { icon: "warn", bg: "bg-red-600", label: "Batch Recalled" },
                TRANSFER_REJECTED: { icon: "warn", bg: "bg-rose-600", label: "Transfer Rejected" },
              };
              const config = stageConfig[step.stage] || { icon: "batches" as IconKey, bg: "bg-gray-500", label: step.stage };
              const eventDate = formatEventDate(step.timestamp);

              return (
                <div key={`single-${idx}`} className="relative flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full ${config.bg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10`}>
                    <AppIcon name={config.icon} size={14} ariaLabel="" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-900">{config.label}</p>
                    <p className="text-[11px] text-gray-500">
                      {step.location || data.originLocation}{eventDate ? ` · ${eventDate}` : ""}
                    </p>
                    {step.actorName && (
                      <p className="text-[10px] text-gray-400 mt-0.5">by {step.actorName}</p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            /* Fallback: if no journey events exist yet, show just the harvest */
            <div className="relative flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10">
                <AppIcon name="hives" size={14} ariaLabel="" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900">Harvested from Apiary</p>
                <p className="text-[11px] text-gray-500">
                  {data.originLocation} · {data.harvestDate}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Branching Lineage DAG & Merkle Proof Tree ── */}
      <BranchingLineageTree
        batchId={batchId}
        lineageNodes={data.bottleLineage || data.batchLineage || null}
        bottleSerial={searchParams.get("j")}
        activeBottleSerial={searchParams.get("j")}
        activeJarSerial={searchParams.get("j")}
        merkleInfo={data.merkleVerification}
        packagingInfo={data.packagingInfo}
        isHi={isHi}
        contractAddress={data.blockchain?.contractAddress}
        txHash={data.blockchain?.txHash}
      />

      {/* ── Blockchain Certificate Receipt Card ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-xs p-5 mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <AppIcon name="verify" size={14} ariaLabel="" />
            <span>Blockchain Cryptographic Receipt</span>
          </span>
          {inDanger ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name={isTampered ? "warn" : "cross"} size={10} ariaLabel="" />
              <span>{isTampered ? "Tampered" : "Recalled"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name="check" size={10} ariaLabel="" />
              <span>Verified On-Chain</span>
            </span>
          )}
        </div>

        {/* Dynamic Status Banner based on actual verification state */}
        {inDanger ? (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs font-semibold text-rose-950">
            <span className="flex items-center gap-2">
              <AppIcon name={isTampered ? "warn" : "cross"} size={16} ariaLabel="" className="text-rose-600" />
              <span>{isTampered ? "Integrity Discrepancy Flagged" : "Regulatory Recall Notice Active"}</span>
            </span>
            <span className="text-[10px] text-rose-700 font-extrabold uppercase tracking-wider">
              {isTampered ? "Hash Mismatch" : "Recall Flagged"}
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between text-xs font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <AppIcon name="check" size={16} ariaLabel="" className="text-emerald-700" />
              <span>Authenticity Proof Confirmed On-Chain</span>
            </span>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">
              Ledger Verified
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
          <span>Network: Sepolia Testnet</span>
          {data.blockchain?.txHash ? (
            <a
              href={`https://sepolia.etherscan.io/tx/${data.blockchain.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 hover:text-amber-900 font-bold underline cursor-pointer"
            >
              View on Etherscan ↗
            </a>
          ) : (
            <span className="text-gray-400">Tx Pending</span>
          )}
        </div>
      </section>
    </div>
  );
}
