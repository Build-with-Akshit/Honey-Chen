"use client";

import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import AppIcon, { type IconKey } from "@/components/icons/AppIcon";
import { speakSpeechText } from "@/lib/speech";
import { useLanguage } from "@/context/LanguageContext";
import { Boxes, ChevronDown, ChevronUp } from "lucide-react";
import BeeLoader from "@/components/ui/BeeLoader";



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
        className="flex items-center justify-center shadow-md"
        style={{ ...s, borderRadius: "9999px", background: "linear-gradient(135deg, #10b981, #059669)", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="check" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "fail")
    return (
      <span
        className="flex items-center justify-center shadow-md"
        style={{ ...s, borderRadius: "9999px", background: "linear-gradient(135deg, #ef4444, #dc2626)", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="cross" size={size * 0.55} ariaLabel="" />
      </span>
    );
  if (state === "warn")
    return (
      <span
        className="flex items-center justify-center shadow-md"
        style={{ ...s, borderRadius: "9999px", background: "linear-gradient(135deg, #f59e0b, #d97706)", color: "#ffffff" }}
        aria-hidden
      >
        <AppIcon name="warn" size={size * 0.55} ariaLabel="" />
      </span>
    );
  return (
    <span
      className="flex items-center justify-center shadow-sm border-2 border-amber-300"
      style={{ ...s, borderRadius: "9999px", background: "#fef3c7", color: "#b45309" }}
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
      } catch { }
    }
    return null;
  });
  const [loading, setLoading] = useState(!data);
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [showBranchingExplainer, setShowBranchingExplainer] = useState(false);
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

  const geoCoordinatesRef = useRef(geoCoordinates);
  geoCoordinatesRef.current = geoCoordinates;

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
      const activeCoords = overrideCoords || geoCoordinatesRef.current;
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
        try { localStorage.removeItem(`trace_${batchId}`); } catch { }
        return;
      }
      const json = await res.json();
      setData(json);
      // Cache response for instant revisit
      try { localStorage.setItem(`trace_${batchId}`, JSON.stringify(json)); } catch { }
    } catch (err: any) {
      console.error("Trace load error:", err);
      setData(null);
      setError("Failed to fetch honey authenticity data.");
      try { localStorage.removeItem(`trace_${batchId}`); } catch { }
    } finally {
      setLoading(false);
    }
  }, [batchId, searchParams, data]);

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
            type: "TRANSFER",
            initiated: current,
            completed: next,
            status:
              next.stage === "TRANSFER_REJECTED" || next.location?.toLowerCase().includes("rejected")
                ? "REJECTED"
                : "ACCEPTED",
            stage: next.stage,
          });
          i += 2;
          continue;
        } else {
          result.push({
            type: "TRANSFER",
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
            type: "LAB_TEST",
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
            type: "LAB_TEST",
            initiated: current,
            completed: null,
            status: "PENDING",
          });
          i++;
          continue;
        }
      }

      const isDirectLabTest =
        current.stage === "QUALITY_TESTED" || current.stage === "LAB_TESTING";

      if (isDirectLabTest) {
        const isFailed =
          current.notes?.toLowerCase().includes("failed") ||
          current.location?.toLowerCase().includes("failed");
        result.push({
          type: "LAB_TEST",
          initiated: current,
          completed: current,
          status: isFailed ? "FAILED" : "PASSED",
        });
        i++;
        continue;
      }

      result.push({
        type: "SINGLE",
        event: current,
      });
      i++;
    }

    return result;
  }, [data?.journey]);

  const journeyLabItem = groupedJourney.find((item: any) => item.type === "LAB_TEST");
  
  // Normalize quality status from API (handles "PASS"/"PASSED"/"FAIL"/"FAILED" variants)
  const qualityStatus = data?.quality?.status?.toUpperCase?.() || "";
  const isQualityStatusPassed = qualityStatus.startsWith("PASS");
  const isQualityStatusFailed = qualityStatus.startsWith("FAIL");
  
  const isLabVerified = Boolean(
    (data?.quality?.tested && isQualityStatusPassed) ||
    (journeyLabItem && journeyLabItem.status === "PASSED")
  );
  const isLabFailed = Boolean(
    (data?.quality?.tested && isQualityStatusFailed) ||
    (journeyLabItem && journeyLabItem.status === "FAILED")
  );
  const journeyLabActor =
    journeyLabItem?.completed?.actorName ||
    journeyLabItem?.completed?.actor ||
    journeyLabItem?.initiated?.actorName ||
    journeyLabItem?.initiated?.actor;

  const isTampered = !!data?.tampered;
  const isRecalled = !!data?.recalled;
  const inDanger = isTampered || isRecalled || isLabFailed;
  const hasAnomaly =
    !inDanger &&
    (!!data?.anomalyWarning ||
      data?.bottleCheck?.status === "INVALID" ||
      data?.jarCheck?.status === "INVALID" ||
      data?.bottleCheck?.status === "CLONE_SUSPECTED" ||
      data?.jarCheck?.status === "CLONE_SUSPECTED" ||
      ((data?.bottleCheck?.scannedCount || data?.jarCheck?.scannedCount || 0) > 3));

  const isLabTestingComplete = isLabVerified || isLabFailed;
  const eventsCount = data?.journey?.length || 0;
  const isJourneyComplete = Boolean(data?.isJourneyComplete ?? (eventsCount >= 3));

  const rawTrustScore = Number(data?.trustScore || 0);
  // Without certified lab testing, honey authenticity cannot be verified: strictly capped at 45% (amber warning zone)
  const trustScore = inDanger
    ? 0
    : !isLabVerified
      ? Math.min(45, rawTrustScore || 45)
      : !isJourneyComplete
        ? Math.min(65, rawTrustScore)
        : rawTrustScore;

  // A batch is ONLY truly verified if:
  // 1. Not in danger (no tampering, no recall, no lab failure)
  // 2. No anomaly flagged
  // 3. Blockchain verified
  // 4. Lab quality certified
  // 5. Supply chain journey complete (at least 3 milestones)
  // 6. Trust score >= 70%
  const isFullyVerified = Boolean(
    !inDanger &&
    !hasAnomaly &&
    data?.verified &&
    isLabVerified &&
    isJourneyComplete &&
    trustScore >= 70
  );

  const isPendingLab = !inDanger && !hasAnomaly && !isLabTestingComplete;
  const isPendingJourney = !inDanger && !hasAnomaly && isLabVerified && !isJourneyComplete;
  const isLowTrust = !inDanger && !hasAnomaly && isLabVerified && isJourneyComplete && trustScore < 70;

  const verdictState: "ok" | "fail" | "warn" | "pending" = inDanger
    ? "fail"
    : hasAnomaly
      ? "warn"
      : isFullyVerified
        ? "ok"
        : "pending";

  const handleSpeakAlert = useCallback(async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    const reasonText = data?.recallReason || (isTampered ? "Cryptographic hash mismatch" : isLabFailed ? "Laboratory food safety inspection failed" : "Product recall active");
    const script = isTampered
      ? (isHi
        ? "चेतावनी! इस शहद के डेटा में अनधिकृत छेड़छाड़ पाई गई है। इसका Keccak-256 हैश ब्लॉकचेन से मेल नहीं खाता। कृपया इस शहद का सेवन न करें।"
        : "Warning! Tampering detected in this honey batch. Cryptographic hash does not match the blockchain. Do not consume.")
      : isLabFailed
        ? (isHi
          ? "चेतावनी! यह शहद प्रयोगशाला गुणवत्ता परीक्षण में विफल रहा है। यह FSSAI सुरक्षा मानकों के अनुरूप नहीं है। कृपया इसका सेवन न करें।"
          : "Warning! This honey batch failed laboratory quality inspection and does not meet food safety standards. Do not consume.")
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
  }, [speaking, isTampered, isLabFailed, isHi, data, stopSpeech]);

  if (loading && !data) {
    return <BeeLoader message="Loading Honey Passport..." />;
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
          <span
            className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg border ${verdictState === "fail"
                ? "bg-red-50 text-red-700 border-red-200"
                : verdictState === "ok"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
          >
            {data.batchId || batchId}
          </span>
          <span
            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${verdictState === "fail"
                ? "bg-red-100 text-red-700 border-red-300"
                : verdictState === "ok"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                  : "bg-amber-100 text-amber-900 border-amber-300"
              }`}
          >
            {verdictState === "fail"
              ? (isTampered
                ? (isHi ? "छेड़छाड़" : "Tampered")
                : isLabFailed
                  ? (isHi ? "गुणवत्ता विफल" : "Test Failed")
                  : (isHi ? "वापस" : "Recalled"))
              : verdictState === "ok"
                ? (isHi ? "सत्यापित" : "Verified")
                : isPendingLab
                  ? (isHi ? "लैब लंबित" : "Lab Pending")
                  : isPendingJourney
                    ? (isHi ? "अधूरा सफर" : "Incomplete")
                    : (isHi ? "विसंगति" : "Anomaly")}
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
                  {isTampered
                    ? (isHi ? "ब्लॉकचेन मिसमैच" : "Tamper Alert")
                    : isLabFailed
                      ? (isHi ? "गुणवत्ता परीक्षण विफल" : "Quality Test Failed")
                      : (isHi ? "खाद्य सुरक्षा आदेश" : "Official Food Safety Recall")}
                </span>
                <span className="text-[10px] font-mono font-bold text-rose-800/80">KVIC Directive #2026</span>
              </div>
              <h2 className="text-base font-black text-rose-950 font-[family-name:var(--font-outfit)] leading-snug">
                {isTampered
                  ? (isHi ? "उत्पाद छेड़छाड़ चेतावनी — सेवन न करें" : "Cryptographic Tamper Alert — Do Not Consume")
                  : isLabFailed
                    ? (isHi ? "प्रयोगशाला परीक्षण विफल — सेवन न करें" : "Laboratory Test Failed — Do Not Consume")
                    : (isHi ? "आधिकारिक बैच रिकॉल — सेवन न करें" : "Official Batch Recall — Do Not Consume")}
              </h2>
              <p className="text-xs text-rose-900/85 leading-relaxed">
                {isTampered
                  ? (isHi
                    ? "इस बोतल का डेटा ब्लॉकचेन पर दर्ज अपरिवर्तनीय रिकॉर्ड से मेल नहीं खाता है। संभावित मिलावट या अनधिकृत फेरबदल।"
                    : "This bottle's metadata does not match the immutable blockchain record. Suspected illicit blending or unauthorized tampering.")
                  : isLabFailed
                    ? (isHi
                      ? "यह बैच अधिकृत प्रयोगशाला परीक्षण (FSSAI/CBRTI) में फेल हो गया है। नमी या मिलावट मार्कर स्वीकार्य सीमा से बाहर पाए गए हैं।"
                      : "This batch failed official laboratory testing (FSSAI/CBRTI). Moisture or adulteration markers exceeded permissible safety limits.")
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
      <section
        className={`rounded-3xl border-2 shadow-sm p-6 text-center relative overflow-hidden transition-colors ${verdictState === "fail"
            ? "border-red-300 bg-gradient-to-b from-red-50/60 via-white to-white"
            : verdictState === "ok"
              ? "border-emerald-300 bg-gradient-to-b from-emerald-50/60 via-white to-white"
              : verdictState === "warn"
                ? "border-amber-300 bg-gradient-to-b from-amber-50/60 via-white to-white"
                : "border-amber-200 bg-gradient-to-b from-amber-50/40 via-white to-white"
          }`}
      >
        {/* Dynamic background glow matching status */}
        <div
          className={`absolute top-0 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full blur-2xl pointer-events-none ${verdictState === "fail"
              ? "bg-red-500/15"
              : verdictState === "ok"
                ? "bg-emerald-500/15"
                : "bg-amber-500/15"
            }`}
        />

        <div className="relative flex flex-col items-center">
          {/* Status Badge Pill above Icon */}
          <div className="mb-2">
            {isTampered ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                <span>{isHi ? "क्रिप्टोग्राफिक विफलता" : "Cryptographic Tamper"}</span>
              </span>
            ) : isLabFailed ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                <span>{isHi ? "गुणवत्ता परीक्षण विफल" : "Quality Test Failed"}</span>
              </span>
            ) : isRecalled ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-red-100 text-red-700 border border-red-200 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                <span>{isHi ? "आधिकारिक रिकॉल आदेश" : "Official Recall Order"}</span>
              </span>
            ) : hasAnomaly ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                <span>{isHi ? "स्कैन विसंगति चेतावनी" : "Scan Anomaly Notice"}</span>
              </span>
            ) : isPendingLab ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100/80 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                <span>{isHi ? "सत्यापन अधूरा • लैब प्रतीक्षित" : "Incomplete • Lab Test Pending"}</span>
              </span>
            ) : isPendingJourney ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100/80 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                <span>{isHi ? "सत्यापन अधूरा • सफर प्रक्रियाधीन" : "Incomplete • Journey In Transit"}</span>
              </span>
            ) : isLowTrust || trustScore < 70 ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-100/80 text-amber-900 border border-amber-300 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                <span>{isHi ? `अधूरा सत्यापन • स्कोर ${trustScore}%` : `Incomplete • Score ${trustScore}%`}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                <span>{isHi ? "पूर्ण ब्लॉकचेन सत्यापित" : "100% Blockchain Verified"}</span>
              </span>
            )}
          </div>

          <div className="mb-3">
            <StatusGlyph state={verdictState} size={64} />
          </div>

          <h1 className="font-[family-name:var(--font-outfit)] tracking-tight text-center">
            {isTampered ? (
              <span className="text-2xl font-black text-red-600 block">
                {isHi ? "डेटा में छेड़छाड़ पाई गई" : "Tampering Detected"}
              </span>
            ) : isLabFailed ? (
              <span className="text-2xl font-black text-red-600 block">
                {isHi ? "गुणवत्ता परीक्षण विफल" : "Quality Test Failed"}
              </span>
            ) : isRecalled ? (
              <span className="text-2xl font-black text-red-600 block">
                {isHi ? "बैच वापस लिया गया" : "Batch Recalled"}
              </span>
            ) : hasAnomaly ? (
              <span className="text-2xl font-black text-amber-600 block">
                {isHi ? "स्कैन विसंगति चिन्हित" : "Scan Anomaly Flagged"}
              </span>
            ) : isPendingLab ? (
              <div className="flex flex-col items-center justify-center text-amber-600 text-center">
                <span className="text-2xl font-black tracking-tight leading-tight">
                  {isHi ? "सत्यापन अधूरा" : "Verification Incomplete"}
                </span>
                <span className="text-[22px] font-extrabold text-amber-600/95 tracking-tight mt-1 leading-tight">
                  {isHi ? "लैब टेस्ट लंबित" : "Lab Pending"}
                </span>
              </div>
            ) : isPendingJourney ? (
              <div className="flex flex-col items-center justify-center text-amber-600 text-center">
                <span className="text-2xl font-black tracking-tight leading-tight">
                  {isHi ? "सत्यापन अधूरा" : "Verification Incomplete"}
                </span>
                <span className="text-[22px] font-extrabold text-amber-600/95 tracking-tight mt-1 leading-tight">
                  {isHi ? "सफर प्रक्रियाधीन" : "Journey Incomplete"}
                </span>
              </div>
            ) : isLowTrust || trustScore < 70 ? (
              <div className="flex flex-col items-center justify-center text-amber-600 text-center">
                <span className="text-2xl font-black tracking-tight leading-tight">
                  {isHi ? "सत्यापन अधूरा" : "Verification Incomplete"}
                </span>
                <span className="text-[22px] font-extrabold text-amber-600/95 tracking-tight mt-1 leading-tight">
                  {isHi ? `स्कोर केवल ${trustScore}%` : `Trust Score ${trustScore}%`}
                </span>
              </div>
            ) : !data.verified ? (
              <span className="text-2xl font-black text-amber-600 block">
                {isHi ? "सत्यापन प्रतीक्षित" : "Provenance Pending"}
              </span>
            ) : (
              <span className="text-2xl font-black text-emerald-600 block">
                {isHi ? "सत्यापित ट्रेसेबिलिटी" : "Traceability Verified"}
              </span>
            )}
          </h1>

          <p
            className={`text-xs font-semibold mt-1.5 max-w-sm leading-relaxed ${verdictState === "fail"
                ? "text-red-700"
                : verdictState === "ok"
                  ? "text-emerald-800"
                  : "text-amber-800"
              }`}
          >
            {isTampered
              ? (isHi ? "क्रिप्टोग्राफिक हैश मिसमैच — इसका सेवन न करें" : "Cryptographic verification failed — Do not consume")
              : isLabFailed
                ? (isHi ? "प्रयोगशाला गुणवत्ता मानकों में विफल — इसका सेवन न करें" : "Failed official laboratory quality testing — Do not consume")
                : isRecalled
                  ? (data.recallReason || (isHi ? "खाद्य सुरक्षा अधिकारियों द्वारा वापस लिया गया" : "Recalled by safety authorities"))
                  : hasAnomaly
                    ? (data.anomalyReason || (isHi ? "असामान्य स्कैन गतिविधि या डुप्लिकेट कोड का संदेह" : "Unusual scan activity or potential duplicate QR detected"))
                    : isPendingLab
                      ? (isHi ? "लैब गुणवत्ता परीक्षण अभी लंबित है। जब तक लैब टेस्ट पास नहीं होता, पूर्ण सत्यापन नहीं माना जाता।" : "Laboratory quality testing is still pending. Full verification requires certified lab analysis.")
                      : isPendingJourney
                        ? (isHi ? "आपूर्ति श्रृंखला के सभी चरण अभी पूरे नहीं हुए हैं (वर्तमान में ट्रांजिट/प्रक्रियाधीन)।" : "Supply chain milestones are still ongoing (only partial stages recorded so far).")
                        : isLowTrust || trustScore < 70
                          ? (isHi ? `विश्वास स्कोर (${trustScore}%) पूर्ण सत्यापन स्तर (70%+) से कम है।` : `Trust score (${trustScore}%) is below full verification threshold (70%+).`)
                          : !data.verified
                            ? (isHi ? "बैच डेटा हनीचेन लेजर पर पुष्टिकरण हेतु प्रतीक्षित है" : "Batch record is pending settlement on the HoneyChain ledger")
                            : (isHi ? "हनीचेन ब्लॉकचेन पर पूर्ण उत्पत्ति, लैब टेस्ट एवं आपूर्ति श्रृंखला पारदर्शिता सत्यापित" : "Full custody, lab certification & origin transparency verified on HoneyChain ledger")}
          </p>

          {/* Anomaly Callout Box */}
          {hasAnomaly && !inDanger && (
            <div className="w-full mt-4 p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-left text-xs text-amber-950 flex items-start gap-2.5">
              <AppIcon name="warn" size={16} ariaLabel="" className="text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1">
                <span className="font-black text-[11px] text-amber-900 uppercase tracking-wider block">
                  {isHi ? "सुरक्षा चेतावनी: विसंगति पाई गई" : "Security Notice: Telemetry Anomaly"}
                </span>
                <p className="text-[11px] text-amber-800 leading-snug">
                  {data.anomalyReason ||
                    (data.bottleCheck?.message || data.jarCheck?.message) ||
                    (isHi
                      ? "इस क्यूआर कोड पर कई अलग-अलग स्थानों से स्कैन गतिविधि दर्ज की गई है। कृपया पैकेजिंग सील की जांच करें।"
                      : "Rapid scans from multiple geographic locations or duplicate scan velocity detected. Please inspect the bottle's physical tamper seal.")}
                </p>
              </div>
            </div>
          )}

          {/* Trust Score Bar */}
          <div className="w-full mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span
              className={`text-xs font-bold ${isFullyVerified && trustScore >= 70
                  ? "text-emerald-700"
                  : !inDanger && trustScore >= 35
                    ? "text-amber-700"
                    : "text-red-700"
                }`}
            >
              {isHi ? "विश्वास एवं प्रामाणिकता स्कोर" : "Trust & Authenticity Score"}
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-sm font-black font-mono ${isFullyVerified && trustScore >= 70
                    ? "text-emerald-700"
                    : !inDanger && trustScore >= 35
                      ? "text-amber-700"
                      : "text-red-700"
                  }`}
              >
                {trustScore}
              </span>
              <span className="text-[11px] font-semibold text-gray-400">/ 100</span>
            </div>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isFullyVerified && trustScore >= 70
                  ? "bg-emerald-500"
                  : !inDanger && trustScore >= 35
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
              style={{ width: `${trustScore}%` }}
            />
          </div>

          {/* Verification Status Criteria Checklist */}
          <div className="w-full mt-3 grid grid-cols-2 gap-2 text-left text-[11px]">
            <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${isLabVerified ? "bg-emerald-50/80 border-emerald-200 text-emerald-800" : isLabFailed ? "bg-rose-50/80 border-rose-200 text-rose-800" : "bg-amber-50/80 border-amber-200 text-amber-800"}`}>
              <AppIcon name={isLabVerified ? "check" : isLabFailed ? "cross" : "pending"} size={13} ariaLabel="" className={isLabVerified ? "text-emerald-600" : isLabFailed ? "text-rose-600" : "text-amber-600"} />
              <span className="font-semibold">{isLabVerified ? (isHi ? "लैब टेस्ट: पास" : "Lab: Certified") : isLabFailed ? (isHi ? "लैब टेस्ट: विफल" : "Lab: Failed") : (isHi ? "लैब टेस्ट: लंबित" : "Lab: Pending")}</span>
            </div>
            <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${isJourneyComplete ? "bg-emerald-50/80 border-emerald-200 text-emerald-800" : "bg-amber-50/80 border-amber-200 text-amber-800"}`}>
              <AppIcon name={isJourneyComplete ? "check" : "pending"} size={13} ariaLabel="" className={isJourneyComplete ? "text-emerald-600" : "text-amber-600"} />
              <span className="font-semibold">{isJourneyComplete ? (isHi ? "सफर: पूर्ण" : "Custody: Complete") : (isHi ? "सफर: प्रक्रियाधीन" : "Custody: In Transit")}</span>
            </div>
          </div>
        </div>
      </section>


      {/* ── Every Bottle's Full Truth (Farmer & Flora Details) ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3.5">
        <h2 className="text-sm font-black text-gray-900 font-[family-name:var(--font-outfit)] flex items-center justify-between">
          <span>{isHi ? "बैच एवं कस्टडी प्रमाण" : "Batch & Packaging Custody Truth"}</span>
          <span className="text-[10px] font-mono text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-md">
            {data.batchId}
          </span>
        </h2>

        <div className="divide-y divide-gray-100 text-xs">
          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="profile" size={14} ariaLabel="" />
              <span>{isHi ? "मधुमक्खी पालक" : "Beekeeper"}</span>
            </span>
            <span className="font-bold text-gray-900 text-right">
              {data.beekeeper?.name || (isHi ? "पंजीकृत पालक" : "Registered Beekeeper")}
            </span>
          </div>

          {data.beekeeper?.cluster && (
            <div className="py-2 flex items-center justify-between">
              <span className="text-gray-500 flex items-center gap-1.5">
                <AppIcon name="hives" size={14} ariaLabel="" />
                <span>{isHi ? "क्लस्टर" : "Apiary Cluster"}</span>
              </span>
              <span className="font-semibold text-gray-800 text-right">
                {data.beekeeper.cluster}
              </span>
            </div>
          )}

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="store" size={14} ariaLabel="" />
              <span>{isHi ? "स्थान / क्षेत्र" : "Apiary Area"}</span>
            </span>
            <span className="font-semibold text-gray-800 text-right">
              {data.originLocation || (isHi ? "स्थान अनिर्दिष्ट" : "Location Unspecified")}
            </span>
          </div>

          <div className="py-2 flex items-center justify-between">
            <span className="text-gray-500 flex items-center gap-1.5">
              <AppIcon name="flower" size={14} ariaLabel="" />
              <span>{isHi ? "फूल / स्रोत" : "Flower Source"}</span>
            </span>
            <span className="font-bold text-amber-900 text-right">
              {data.honeyType || "Flora Honey"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">{isHi ? "हार्वेस्ट स्थान" : "Harvest Location"}</span>
            <p className="font-semibold text-gray-800 mt-0.5 leading-snug">{data.originLocation || "Apiary Location"}</p>
          </div>
          <div>
            <span className="text-[10px] text-gray-400 font-bold uppercase block">{isHi ? "हार्वेस्ट तिथि" : "Harvest Date"}</span>
            <p className="font-semibold text-gray-800 mt-0.5">{data.harvestDate ? formatEventDate(data.harvestDate) : "—"}</p>
          </div>
        </div>

        {data.quantityKg && (
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
            <span className="text-gray-500">{isHi ? "बैच कुल मात्रा" : "Total Batch Volume"}</span>
            <span className="font-mono font-bold text-gray-800">{data.quantityKg} KG</span>
          </div>
        )}
      </section>

      {/* ── NABL Quality Laboratory Testing Summary ── */}
      <section className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-5 mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              isLabVerified
                ? "bg-emerald-100/70 border border-emerald-200 text-emerald-800"
                : isLabFailed
                ? "bg-rose-100 border border-rose-200 text-rose-800"
                : "bg-amber-100/70 border border-amber-200 text-amber-800"
            }`}>
              <AppIcon name="lab" size={16} ariaLabel="" />
            </div>
            <div>
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-wider">
                {isHi ? "प्रयोगशाला गुणवत्ता परीक्षण" : "Laboratory Quality Inspection"}
              </h3>
              <p className="text-[11px] text-gray-500">
                {isLabVerified
                  ? (data.quality?.labName ? `Tested by ${data.quality.labName}` : (journeyLabActor ? `Tested by ${journeyLabActor}` : "NABL Accredited Testing Facility"))
                  : isLabFailed
                    ? (isHi ? "परीक्षण मानकों पर विफल (FSSAI अस्वीकृत)" : "Failed Quality Standards (FSSAI Rejected)")
                    : (isHi ? "प्रयोगशाला परीक्षण लंबित" : "Awaiting Quality Lab Verification")}
              </p>
            </div>
          </div>

          <div className="text-right text-xs">
            {isLabVerified ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <AppIcon name="check" size={12} ariaLabel="" />
                <span>{isHi ? "गुणवत्ता प्रमाणित" : "Quality Certified"}</span>
              </span>
            ) : isLabFailed ? (
              <span className="inline-flex items-center gap-1 text-rose-700 font-bold bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                <AppIcon name="cross" size={12} ariaLabel="" />
                <span>{isHi ? "परीक्षण विफल" : "Quality Rejected"}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                <AppIcon name="pending" size={12} ariaLabel="" />
                <span>{isHi ? "सत्यापन प्रतीक्षित" : "Pending Verification"}</span>
              </span>
            )}
          </div>
        </div>

        {/* Lab Parameters pill row — shown when lab test is verified or failed */}
        {(isLabVerified || isLabFailed) && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">Moisture</span>
              <span className="text-xs font-bold text-gray-800">
                {data.quality?.moisture !== null && data.quality?.moisture !== undefined ? `${data.quality.moisture}%` : "—"}
              </span>
              <span className={`text-[9px] block ${data.quality?.moisture && data.quality.moisture > 20 ? "text-rose-600 font-bold" : "text-emerald-600"}`}>
                {data.quality?.moisture !== null && data.quality?.moisture !== undefined
                  ? (data.quality.moisture <= 20 ? "< 20% (Govt OK)" : "> 20% (High)")
                  : "< 20% Limit"}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">F/G Ratio</span>
              <span className="text-xs font-bold text-gray-800">
                {data.quality?.fructose && data.quality?.glucose
                  ? (data.quality.fructose / data.quality.glucose).toFixed(2)
                  : "—"}
              </span>
              <span className="text-[9px] text-emerald-600 block">
                {data.quality?.fructose && data.quality?.glucose ? "Natural Ratio" : "—"}
              </span>
            </div>
            <div className="p-2 rounded-xl bg-[#fafafa] border border-gray-100 text-center">
              <span className="text-[10px] text-gray-400 block">HMF Level</span>
              <span className="text-xs font-bold text-gray-800">
                {data.quality?.hmf !== null && data.quality?.hmf !== undefined ? `${data.quality.hmf} mg/kg` : "—"}
              </span>
              <span className={`text-[9px] block ${data.quality?.hmf && data.quality.hmf > 80 ? "text-rose-600 font-bold" : "text-emerald-600"}`}>
                {data.quality?.hmf !== null && data.quality?.hmf !== undefined
                  ? (data.quality.hmf <= 80 ? "< 80 mg/kg (Fresh)" : "> 80 mg/kg (Aged)")
                  : "< 80 mg/kg Limit"}
              </span>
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
              if (item.type === "TRANSFER") {
                const init = item.initiated;
                const comp = item.completed;
                const recipientName =
                  init.actorName ||
                  comp?.actorName ||
                  init.notes?.match(/initiated to (.*?)(?:\s*\((.*?)\)|$)/i)?.[1]?.trim() ||
                  "Processing Unit";
                const recipientRole =
                  init.actorRole ||
                  comp?.actorRole ||
                  init.notes?.match(/\((.*?)\)/)?.[1]?.trim() ||
                  "PROCESSOR";
                const transferDate = formatEventDate(comp?.timestamp || init.timestamp);
                const transferLocation = init.location || comp?.location || "KVIC Common Facility Centre (CFC)";

                return (
                  <div key={`transfer-${idx}`} className="relative flex items-start gap-3">
                    {/* Timeline node icon */}
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-1">
                      <AppIcon name="truck" size={14} ariaLabel="" />
                    </div>

                    {/* Single Clean Handover Card */}
                    <div className="min-w-0 flex-1 rounded-2xl border border-blue-200/90 bg-blue-50/40 p-3.5 sm:p-4 shadow-2xs space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-blue-950 leading-snug">
                          {isHi ? `${recipientName} को हस्तांतरित` : `Transferred to ${recipientName}`}
                        </h4>
                        {transferDate && (
                          <span className="font-mono text-[11px] font-bold text-blue-900 bg-blue-100 border border-blue-300 px-2 py-0.5 rounded-md shrink-0">
                            {transferDate}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase border border-blue-200">
                          {recipientRole}
                        </span>
                        <span className="text-[11px] text-blue-900 font-semibold">
                          {item.status === "ACCEPTED"
                            ? (isHi ? "हस्तांतरण स्वीकृत एवं लेजर पर दर्ज" : "Handover Accepted & Recorded On-Chain")
                            : item.status === "REJECTED"
                              ? (isHi ? "हस्तांतरण अस्वीकृत" : "Transfer Rejected")
                              : (isHi ? "हस्तांतरण प्रक्रिया में" : "In Transit / Awaiting Acceptance")}
                        </span>
                      </div>

                      {transferLocation && (
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <span>📍 {transferLocation}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              }

              if (item.type === "LAB_TEST") {
                const init = item.initiated;
                const comp = item.completed;
                const labDate = formatEventDate(comp?.timestamp || init.timestamp);
                const labName = comp?.actorName || comp?.actor || init?.actorName || init?.actor || "National Quality Testing Lab";
                const isPassed = item.status === "PASSED";
                const isFailed = item.status === "FAILED";

                return (
                  <div key={`lab-group-${idx}`} className="relative flex items-start gap-3">
                    {/* Timeline node icon */}
                    <div className={`w-7 h-7 rounded-full ${isPassed ? "bg-emerald-600" : isFailed ? "bg-red-600" : "bg-amber-600"} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-1`}>
                      <AppIcon name="lab" size={14} ariaLabel="" />
                    </div>

                    {/* Single Clean Lab Card */}
                    <div className={`min-w-0 flex-1 rounded-2xl border ${isPassed ? "border-emerald-200/90 bg-emerald-50/40" : isFailed ? "border-rose-200 bg-rose-50/40" : "border-amber-200/90 bg-amber-50/40"} p-3.5 sm:p-4 shadow-2xs space-y-1.5`}>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className={`text-xs sm:text-sm font-bold ${isPassed ? "text-emerald-950" : isFailed ? "text-rose-950" : "text-amber-950"} leading-snug`}>
                          {isPassed
                            ? (isHi ? "गुणवत्ता परीक्षित एवं प्रमाणित • NABL सत्यापित" : "Quality Tested & Certified • NABL Verified")
                            : isFailed
                              ? (isHi ? "गुणवत्ता परीक्षण विफल • अस्वीकृत" : "Quality Test Failed • Rejected")
                              : (isHi ? "प्रयोगशाला गुणवत्ता परीक्षण अनुरोधित" : "Lab Quality Inspection Requested")}
                        </h4>
                        {labDate && (
                          <span className={`font-mono text-[11px] font-bold ${isPassed ? "text-emerald-900 bg-emerald-100 border-emerald-300" : isFailed ? "text-rose-900 bg-rose-100 border-rose-300" : "text-amber-900 bg-amber-100 border-amber-300"} border px-2 py-0.5 rounded-md shrink-0`}>
                            {labDate}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                        <span className={`px-2 py-0.5 rounded ${isPassed ? "bg-emerald-100 text-emerald-800 border-emerald-200" : isFailed ? "bg-rose-100 text-rose-800 border-rose-200" : "bg-amber-100 text-amber-800 border-amber-200"} text-[10px] font-extrabold uppercase border`}>
                          {isPassed ? "NABL ACCREDITED" : "LAB TESTING"}
                        </span>
                        <span className={`text-[11px] font-semibold ${isPassed ? "text-emerald-900" : isFailed ? "text-rose-900" : "text-amber-900"}`}>
                          {isPassed
                            ? `Passed by ${labName}`
                            : isFailed
                              ? `Failed standards at ${labName}`
                              : `Sample undergoing analysis at ${labName}`}
                        </span>
                      </div>

                      {(comp?.location || init.location) && (
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <span>📍 {comp?.location || init.location}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              }

              // Single standard stage event (Harvest, Processing/Filtered, Packaging, Retail)
              const step = item.event;
              const isHarvest = step.stage === "HARVEST";
              const isFiltered = step.stage === "FILTERED";
              const isProcessing = step.stage === "PROCESSING";

              const stageConfig: Record<string, { icon: IconKey; bg: string; border: string; cardBg: string; text: string; dateBg: string; dateText: string; dateBorder: string; label: string; hiLabel: string }> = {
                HARVEST: {
                  icon: "hives",
                  bg: "bg-amber-500",
                  border: "border-amber-200/90",
                  cardBg: "bg-amber-50/40",
                  text: "text-amber-950",
                  dateBg: "bg-amber-100",
                  dateText: "text-amber-900",
                  dateBorder: "border-amber-300",
                  label: "Harvested from Apiary",
                  hiLabel: "मधुमक्खी पालन केंद्र से संकलित",
                },
                FILTERED: {
                  icon: "factory",
                  bg: "bg-amber-600",
                  border: "border-gray-200",
                  cardBg: "bg-[#fafafa]",
                  text: "text-gray-900",
                  dateBg: "bg-gray-100",
                  dateText: "text-gray-700",
                  dateBorder: "border-gray-200",
                  label: "Cold Micro-Filtration & Settling",
                  hiLabel: "कोल्ड माइक्रो-फिल्ट्रेशन एवं सैटलिंग",
                },
                PROCESSING: {
                  icon: "factory",
                  bg: "bg-amber-600",
                  border: "border-gray-200",
                  cardBg: "bg-[#fafafa]",
                  text: "text-gray-900",
                  dateBg: "bg-gray-100",
                  dateText: "text-gray-700",
                  dateBorder: "border-gray-200",
                  label: "Honey Processing & Filtration",
                  hiLabel: "शहद प्रसंस्करण एवं फिल्ट्रेशन",
                },
                PACKAGING: {
                  icon: "batches",
                  bg: "bg-amber-800",
                  border: "border-amber-300",
                  cardBg: "bg-amber-50/30",
                  text: "text-amber-950",
                  dateBg: "bg-amber-100",
                  dateText: "text-amber-900",
                  dateBorder: "border-amber-300",
                  label: "Packaged & Tamper-Proof Sealed",
                  hiLabel: "पैकेजिंग एवं सीलबंद",
                },
                DISTRIBUTION: {
                  icon: "truck",
                  bg: "bg-blue-600",
                  border: "border-blue-200",
                  cardBg: "bg-blue-50/30",
                  text: "text-blue-950",
                  dateBg: "bg-blue-100",
                  dateText: "text-blue-900",
                  dateBorder: "border-blue-200",
                  label: "Distribution & Dispatch",
                  hiLabel: "वितरण एवं प्रेषण",
                },
                DISTRIBUTED: {
                  icon: "truck",
                  bg: "bg-blue-600",
                  border: "border-blue-200",
                  cardBg: "bg-blue-50/30",
                  text: "text-blue-950",
                  dateBg: "bg-blue-100",
                  dateText: "text-blue-900",
                  dateBorder: "border-blue-200",
                  label: "Distribution Handover",
                  hiLabel: "वितरण हस्तांतरण",
                },
                RETAIL: {
                  icon: "store",
                  bg: "bg-violet-600",
                  border: "border-violet-200",
                  cardBg: "bg-violet-50/30",
                  text: "text-violet-950",
                  dateBg: "bg-violet-100",
                  dateText: "text-violet-900",
                  dateBorder: "border-violet-200",
                  label: "Retail Delivery",
                  hiLabel: "खुदरा दुकान वितरण",
                },
                COMPLETED: {
                  icon: "check",
                  bg: "bg-emerald-600",
                  border: "border-emerald-200",
                  cardBg: "bg-emerald-50/30",
                  text: "text-emerald-950",
                  dateBg: "bg-emerald-100",
                  dateText: "text-emerald-900",
                  dateBorder: "border-emerald-200",
                  label: "Consumer Retail Ready",
                  hiLabel: "उपभोक्ता बिक्री हेतु तैयार",
                },
                QUALITY_TESTED: {
                  icon: "lab",
                  bg: "bg-emerald-600",
                  border: "border-emerald-200",
                  cardBg: "bg-emerald-50/30",
                  text: "text-emerald-950",
                  dateBg: "bg-emerald-100",
                  dateText: "text-emerald-900",
                  dateBorder: "border-emerald-200",
                  label: "Quality Tested & Certified",
                  hiLabel: "गुणवत्ता परीक्षित एवं प्रमाणित",
                },
                LAB_TESTING: {
                  icon: "lab",
                  bg: "bg-emerald-600",
                  border: "border-emerald-200",
                  cardBg: "bg-emerald-50/30",
                  text: "text-emerald-950",
                  dateBg: "bg-emerald-100",
                  dateText: "text-emerald-900",
                  dateBorder: "border-emerald-200",
                  label: "Laboratory Inspection",
                  hiLabel: "प्रयोगशाला परीक्षण",
                },
                TEST_REQUESTED: {
                  icon: "lab",
                  bg: "bg-amber-600",
                  border: "border-amber-200",
                  cardBg: "bg-amber-50/30",
                  text: "text-amber-950",
                  dateBg: "bg-amber-100",
                  dateText: "text-amber-900",
                  dateBorder: "border-amber-200",
                  label: "Quality Inspection Requested",
                  hiLabel: "गुणवत्ता परीक्षण अनुरोधित",
                },
              };

              const config = stageConfig[step.stage] || {
                icon: "batches" as IconKey,
                bg: "bg-gray-500",
                border: "border-gray-200",
                cardBg: "bg-gray-50/50",
                text: "text-gray-900",
                dateBg: "bg-gray-100",
                dateText: "text-gray-700",
                dateBorder: "border-gray-200",
                label: step.stage,
                hiLabel: step.stage,
              };

              const eventDate = formatEventDate(step.timestamp);
              const eventTitle = isHi ? config.hiLabel : config.label;

              return (
                <div key={`single-${idx}`} className="relative flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-full ${config.bg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-1`}>
                    <AppIcon name={config.icon} size={14} ariaLabel="" />
                  </div>

                  <div className={`min-w-0 flex-1 rounded-2xl border ${config.border} ${config.cardBg} p-3.5 sm:p-4 shadow-2xs space-y-1.5`}>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-xs sm:text-sm font-bold ${config.text} leading-snug`}>
                        {eventTitle}
                      </h4>
                      {eventDate && (
                        <span className={`font-mono text-[11px] font-bold ${config.dateText} ${config.dateBg} border ${config.dateBorder} px-2 py-0.5 rounded-md shrink-0`}>
                          {eventDate}
                        </span>
                      )}
                    </div>

                    {(step.location || data.originLocation) && (
                      <p className="text-[11px] text-gray-600 flex items-center gap-1">
                        <span>📍 {step.location || data.originLocation}</span>
                      </p>
                    )}

                    {(step.actorName || (isHarvest && data.beekeeper?.name)) && (
                      <p className="text-[11px] text-gray-500 flex items-center gap-1">
                        <span>
                          👤 by {step.actorName || data.beekeeper?.name}{" "}
                          {isHarvest
                            ? (isHi ? "(पंजीकृत पालक)" : "(Registered Beekeeper)")
                            : step.actorRole
                              ? `(${step.actorRole})`
                              : ""}
                        </span>
                      </p>
                    )}

                    {step.notes && !isHarvest && (
                      <p className="text-[10px] text-gray-400 pt-0.5 leading-snug">
                        {step.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            /* Fallback: if no journey events exist yet, show just the harvest */
            <div className="relative flex items-start gap-3">
              <div className="w-7 h-7 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs z-10 mt-1">
                <AppIcon name="hives" size={14} ariaLabel="" />
              </div>
              <div className="min-w-0 flex-1 rounded-2xl border border-amber-200/90 bg-amber-50/40 p-3.5 sm:p-4 shadow-2xs space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-amber-950 leading-snug">
                    {isHi ? "मधुमक्खी पालन केंद्र से संकलित" : "Harvested from Apiary"}
                  </h4>
                  {data.harvestDate && (
                    <span className="font-mono text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-md shrink-0">
                      {formatEventDate(data.harvestDate)}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-600">
                  📍 {data.originLocation}
                </p>
                {data.beekeeper?.name && (
                  <p className="text-[11px] text-gray-500">
                    👤 by {data.beekeeper.name} {isHi ? "(पंजीकृत पालक)" : "(Registered Beekeeper)"}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 1 Drum → N Bottles Branching Architecture Explainer (Collapsible Toggle) ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-xs p-4 mt-4">
        <button
          type="button"
          onClick={() => setShowBranchingExplainer((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 text-xs font-bold text-amber-950 hover:text-amber-900 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
              <Boxes size={14} />
            </span>
            <span>
              {isHi
                ? "यह कैसे काम करता है? (1 ड्रम → N बोतलें)"
                : "How does 1 Drum → N Bottles Branching work?"}
            </span>
          </div>
          <span className="p-1 rounded-lg bg-amber-50 text-amber-800 shrink-0">
            {showBranchingExplainer ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {showBranchingExplainer && (
          <div className="mt-3 pt-3 border-t border-amber-100/80 p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/60 text-[11px] text-amber-950 space-y-2.5">
            <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
              <Boxes size={13} className="text-amber-700 shrink-0" />
              <span>KVIC Problem Statement 26021: Branching Architecture</span>
            </div>
            <p className="leading-relaxed">
              {isHi ? (
                <>
                  <strong>1. पेरेंट-चाइल्ड डीएनए:</strong> जब किसान अनेक बक्सों (Hives) से {data.quantityKg ? `${data.quantityKg} किग्रा` : "थोक"} शहद निकालता है, तो उसका मास्टर हैश बनता है। पैकेजिंग के समय इससे जितनी बोतलें बनती हैं, हर बोतल के QR में उस मूल फसल, ड्रम सील, और NABL CBRTI लैब रिपोर्ट का हैश <em>गणितीय रूप से अंतर्निहित</em> रहता है।
                </>
              ) : (
                <>
                  <strong>1. Parent-Child DNA Inheritance:</strong> When a beekeeper harvests raw honey {data.quantityKg ? `(${data.quantityKg}kg)` : ""} from multiple hives into a master drum, it forms a Master Batch. At packaging, whether it splits into 1kg or 250g jars, every single bottle inherits 100% of the parent harvest, drum transfer, and CBRTI lab test report DNA.
                </>
              )}
            </p>
            <p className="leading-relaxed">
              {isHi ? (
                <>
                  <strong>2. शून्य अतिरिक्त गैस शुल्क (Single-Tx Anchor):</strong> ब्लॉकचेन पर 100 अलग-अलग लेन-देन करने के बजाय, हनी-चेन <em>मर्कल ट्री रूट</em> बनाता है। 1 एकल Sepolia लेनदेन में सभी 100 बोतलों को सुरक्षित रूप से एंकर कर दिया जाता है।
                </>
              ) : (
                <>
                  <strong>2. Zero Gas Waste (Merkle Tree Root):</strong> Instead of 100 separate Ethereum transactions, Honey-Chain computes a cryptographic Merkle Root. A single transaction on Sepolia anchors all child bottles simultaneously.
                </>
              )}
            </p>
            <p className="leading-relaxed">
              {isHi ? (
                <>
                  <strong>3. फोटोकॉपी / डुप्लीकेट QR से पूर्ण सुरक्षा:</strong> ऑन-चेन मर्कल ट्री क्रिप्टोग्राफिक सत्यापन + जियोलोकेशन टकराव इंजन (Collision Engine) सुनिश्चित करता है कि कोई बोतल की नकल न कर सके।
                </>
              ) : (
                <>
                  <strong>3. Anti-Counterfeit Verification:</strong> Hard mathematical ceiling (cannot mint &gt; harvest batch volume) + on-chain Merkle root audit proofs + geolocation collision engine catches any duplicate scans immediately.
                </>
              )}
            </p>
          </div>
        )}
      </section>

      {/* ── Blockchain Certificate Receipt Card ── */}
      <section className="bg-white rounded-3xl border border-amber-200/90 shadow-xs p-5 mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
            <AppIcon name="verify" size={14} ariaLabel="" />
            <span>{isHi ? "ब्लॉकचेन क्रिप्टोग्राफिक रसीद" : "Blockchain Cryptographic Receipt"}</span>
          </span>
          {inDanger ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name={isTampered ? "warn" : "cross"} size={10} ariaLabel="" />
              <span>
                {isTampered
                  ? (isHi ? "छेड़छाड़" : "Tampered")
                  : isLabFailed
                    ? (isHi ? "गुणवत्ता विफल" : "Test Failed")
                    : (isHi ? "रिकॉल" : "Recalled")}
              </span>
            </span>
          ) : hasAnomaly ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name="warn" size={10} ariaLabel="" />
              <span>{isHi ? "विसंगति चिन्हित" : "Anomaly Flagged"}</span>
            </span>
          ) : data.blockchain?.verified ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name="check" size={10} ariaLabel="" />
              <span>{isHi ? "ऑन-चेन सत्यापित" : "Verified On-Chain"}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-600 bg-gray-50 border border-gray-200 px-2.5 py-0.5 rounded-full">
              <AppIcon name="pending" size={10} ariaLabel="" />
              <span>{isHi ? "सत्यापन प्रतीक्षित" : "Off-Chain / Pending"}</span>
            </span>
          )}
        </div>

        {/* Dynamic Status Banner based on actual verification state */}
        {inDanger ? (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs font-semibold text-rose-950">
            <span className="flex items-center gap-2">
              <AppIcon name={isTampered ? "warn" : "cross"} size={16} ariaLabel="" className="text-rose-600" />
              <span>
                {isTampered
                  ? (isHi ? "डेटा अखंडता विसंगति" : "Integrity Discrepancy Flagged")
                  : isLabFailed
                    ? (isHi ? "गुणवत्ता परीक्षण विफल — मानक अस्वीकृत" : "Quality Standards Failed — Inspection Rejected")
                    : (isHi ? "नियामक रिकॉल सक्रिय" : "Regulatory Recall Notice Active")}
              </span>
            </span>
            <span className="text-[10px] text-rose-700 font-extrabold uppercase tracking-wider">
              {isTampered ? "Hash Mismatch" : isLabFailed ? "Quality Rejected" : "Recall Flagged"}
            </span>
          </div>
        ) : hasAnomaly ? (
          <div className="p-3 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-center justify-between text-xs font-semibold text-amber-950">
            <span className="flex items-center gap-2">
              <AppIcon name="warn" size={16} ariaLabel="" className="text-amber-600" />
              <span>{isHi ? "टेलीमेट्री विसंगति — डुप्लिकेट कोड का संदेह" : "Telemetry Anomaly Flagged — Duplicate QR Suspected"}</span>
            </span>
            <span className="text-[10px] text-amber-700 font-extrabold uppercase tracking-wider">
              Audit Alert
            </span>
          </div>
        ) : data.blockchain?.verified ? (
          <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 flex items-center justify-between text-xs font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <AppIcon name="check" size={16} ariaLabel="" className="text-emerald-700" />
              <span>{isHi ? "ब्लॉकचेन पर प्रमाण पुष्ट" : "Provenance & Custody Confirmed On-Chain"}</span>
            </span>
            <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider">
              Ledger Verified
            </span>
          </div>
        ) : (
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs font-semibold text-gray-700">
            <span className="flex items-center gap-2">
              <AppIcon name="pending" size={16} ariaLabel="" className="text-gray-500" />
              <span>{isHi ? "ब्लॉकचेन सेटलमेंट प्रतीक्षित" : "Awaiting Blockchain Settlement"}</span>
            </span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
              Off-Chain Record
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
          <span>Network: {data.blockchain?.network || "Ethereum Sepolia"}</span>
          {data.blockchain?.txHash && data.blockchain.txHash.startsWith("0x") ? (
            <a
              href={`https://sepolia.etherscan.io/tx/${data.blockchain.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 hover:text-amber-900 font-bold underline cursor-pointer"
            >
              View on Etherscan ↗
            </a>
          ) : (
            <span className="text-gray-400">Tx Pending / Off-Chain</span>
          )}
        </div>
      </section>
    </div>
  );
}
