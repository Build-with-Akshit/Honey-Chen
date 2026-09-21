
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { speakSpeechText } from "@/lib/speech";
import { AlertTriangle, Volume2, VolumeX, X, ShieldAlert } from "lucide-react";

export interface DangerTakeoverProps {
  open: boolean;
  /** "tamper" | "recall" — copy keys: danger.<kind>.* */
  kind: "tamper" | "recall";
  /** Recall reason substituted into danger.recall.body {reason}. */
  reason?: string;
  /** Fired by the acknowledge button. */
  onAcknowledge: () => void;
}

export default function DangerTakeover({
  open,
  kind,
  reason,
  onAcknowledge,
}: DangerTakeoverProps) {
  const { t, language } = useLanguage();
  const isHi = language === "hi";
  const [speaking, setSpeaking] = useState(false);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  const stopSpeech = useCallback(() => {
    if (cancelSpeechRef.current) {
      cancelSpeechRef.current();
      cancelSpeechRef.current = null;
    } else if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const stopVibration = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(0);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleAcknowledge();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      stopVibration();
      stopSpeech();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, stopVibration, stopSpeech]);

  const speak = useCallback(async () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const script =
      t(`danger.${kind}.speak`) || t(`danger.${kind}.body`, { reason: reason ?? "" });

    const cancelFn = await speakSpeechText({
      text: script,
      language: language as "hi" | "en",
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
  }, [kind, reason, t, language]);

  const handleAcknowledge = () => {
    stopSpeech();
    stopVibration();
    onAcknowledge();
  };

  if (!open) return null;

  const title =
    kind === "recall"
      ? isHi ? "आधिकारिक बैच रिकॉल" : "Safety Recall Alert"
      : isHi ? "डेटा छेड़छाड़ चेतावनी" : "Tampering Detected";

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        // Dismiss if user clicks backdrop outside modal card
        if (e.target === e.currentTarget) {
          handleAcknowledge();
        }
      }}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-rose-200 text-center overflow-hidden space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Danger Accent Stripe */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-500 to-amber-500" />

        {/* Top Right Quick Dismiss 'X' Button */}
        <button
          type="button"
          onClick={handleAcknowledge}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer"
          aria-label={t("action.close") || "Close"}
        >
          <X size={16} />
        </button>

        {/* Alert Icon & Category Pill */}
        <div className="flex flex-col items-center pt-2">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 border border-rose-200 text-rose-600 flex items-center justify-center shadow-2xs mb-3">
            <ShieldAlert size={28} />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-rose-100/80 border border-rose-200 text-rose-800 text-[11px] font-bold uppercase tracking-wider">
            <AlertTriangle size={12} className="text-rose-600" />
            <span>{kind === "recall" ? (isHi ? "खाद्य सुरक्षा आदेश" : "Food Safety Order") : (isHi ? "ब्लॉकचेन मिसमैच" : "Hash Discrepancy")}</span>
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 font-[family-name:var(--font-outfit)]">
            {title}
          </h2>

          <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed max-w-xs">
            {t(`danger.${kind}.body`, { reason: reason ?? "" })}
          </p>
        </div>

        {/* Safety Advisory Callout Box */}
        <div className="p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200 text-left text-xs text-rose-950 flex items-start gap-2.5">
          <span className="text-lg leading-none shrink-0">🚫</span>
          <div className="space-y-0.5">
            <span className="font-bold block text-rose-900">
              {isHi ? "स्वास्थ्य एवं सुरक्षा निर्देश:" : "Safety Advisory Directive:"}
            </span>
            <p className="text-[11px] text-rose-800/90 leading-snug">
              {isHi
                ? "इस शहद का सेवन न करें। बोतल को तुरंत बिक्री केंद्र को लौटाएं या KVIC प्राधिकरण से संपर्क करें।"
                : "Do not consume this product. Return batch to point of sale or contact KVIC enforcement wing."}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={speaking ? stopSpeech : speak}
            className="w-full py-2.5 px-3 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 active:scale-[0.98] text-gray-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            {speaking ? (
              <>
                <VolumeX size={15} className="text-rose-600" />
                <span>{isHi ? "आवाज रोकें" : "Stop Audio"}</span>
              </>
            ) : (
              <>
                <Volume2 size={15} className="text-amber-700" />
                <span>{isHi ? "ऑडियो सुनें" : "Listen Audio"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleAcknowledge}
            className="w-full py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-xs font-bold transition-all flex items-center justify-center cursor-pointer shadow-xs"
          >
            <span>{isHi ? "विवरण देखें" : "View Details"} →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
