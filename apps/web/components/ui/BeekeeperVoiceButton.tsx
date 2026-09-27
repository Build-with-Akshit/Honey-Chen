"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useBeekeeperAudio } from "@/context/BeekeeperAudioContext";

interface BeekeeperVoiceButtonProps {
  className?: string;
}

export default function BeekeeperVoiceButton({ className = "" }: BeekeeperVoiceButtonProps) {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const { isSpeaking, toggleSpeech } = useBeekeeperAudio();

  return (
    <button
      type="button"
      onClick={() => toggleSpeech()}
      className={`inline-flex h-8 sm:h-9 w-8 sm:w-auto items-center justify-center gap-1.5 sm:gap-2 rounded-full border p-0 sm:px-3.5 text-xs font-bold transition-all shadow-2xs select-none cursor-pointer shrink-0 active:scale-95 ${
        isSpeaking
          ? "border-amber-500 bg-gradient-to-r from-amber-500 to-amber-600 text-white animate-pulse shadow-md ring-2 ring-amber-300"
          : "border-amber-300/90 bg-amber-50/90 hover:bg-amber-100 text-amber-900 hover:border-amber-400 shadow-xs"
      } ${className}`}
      title={isSpeaking ? (isHi ? "आवाज़ बंद करें" : "Stop Audio") : (isHi ? "बोलकर सुनें" : "Listen Status")}
      aria-label={isSpeaking ? (isHi ? "आवाज़ बंद करें" : "Stop Audio") : (isHi ? "बोलकर सुनें" : "Listen Status")}
    >
      {isSpeaking ? (
        <VolumeX size={15} className="text-white shrink-0" />
      ) : (
        <Volume2 size={15} className="text-amber-800 shrink-0" />
      )}
      <span className="hidden sm:inline font-bold tracking-tight">
        {isSpeaking
          ? (isHi ? "रोकें" : "Stop")
          : (isHi ? "बोलकर सुनें" : "Listen Status")}
      </span>
    </button>
  );
}
