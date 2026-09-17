"use client";

import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { speakSpeechText } from "@/lib/speech";

interface AudioSpeakerProps {
  text?: string;
  className?: string;
  label?: string;
}

export function AudioSpeaker({ text, className = "", label }: AudioSpeakerProps) {
  const { language, t } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const cancelRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSupported(true);
    }
    return () => {
      if (cancelRef.current) {
        cancelRef.current();
        cancelRef.current = null;
      }
    };
  }, []);

  const handleToggleSpeak = async () => {
    if (!supported || typeof window === "undefined") return;

    if (isSpeaking) {
      if (cancelRef.current) {
        cancelRef.current();
        cancelRef.current = null;
      }
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = text || t("audioSummary");

    let savedRate = 0.95;
    try {
      const storedRate = localStorage.getItem("honeychain_voice_rate");
      if (storedRate) savedRate = parseFloat(storedRate);
    } catch {}

    const cancelFn = await speakSpeechText({
      text: textToSpeak,
      language: language as "hi" | "en",
      rate: savedRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        cancelRef.current = null;
      },
      onError: () => {
        setIsSpeaking(false);
        cancelRef.current = null;
      },
    });

    cancelRef.current = cancelFn;
  };

  if (!supported) return null;

  return (
    <button
      onClick={handleToggleSpeak}
      type="button"
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer shadow-sm ${
        isSpeaking
          ? "bg-amber-600 text-white animate-pulse shadow-md ring-2 ring-amber-300"
          : "bg-[var(--honey-50)] text-[var(--honey-700)] border border-[var(--honey-300)] hover:bg-[var(--honey-100)]"
      } ${className}`}
      title={isSpeaking ? t("stopAudio") : t("listenAudio")}
    >
      {isSpeaking ? (
        <>
          <VolumeX size={15} />
          <span>{t("stopAudio")}</span>
        </>
      ) : (
        <>
          <Volume2 size={15} />
          <span>{label || t("listenAudio")}</span>
        </>
      )}
    </button>
  );
}
