"use client";

/**
 * Robust Cross-Browser Web Speech Synthesis Utility
 * Optimized for Windows, Android, and iOS browsers with:
 * 1. Async voice loading (onvoiceschanged + fallback polling)
 * 2. Chromium queue deadlock recovery (speechSynthesis.resume() + cancel debounce)
 * 3. Native Hindi TTS voice detection (Google हिन्दी, Microsoft Swara, Madhur, Hemant, Kalpana)
 * 4. Automatic Devanagari-to-phonetic transliteration fallback when no native Hindi voice is installed on Windows
 * 5. Chromium 14-second pause bug workaround
 */

// Devanagari to Romanized phonetic map for devices without native Hindi TTS pack
const DEVANAGARI_MAP: Record<string, string> = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
  'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  '्': '', 'ं': 'n', 'ँ': 'n', 'ः': 'h', '़': '',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
  '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

const CONSONANTS = new Set([
  'क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ',
  'ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न',
  'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह'
]);

const MATRAS = new Set([
  'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', '्', 'ं', 'ँ', 'ः'
]);

export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function transliterateDevanagariToPhonetic(text: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (CONSONANTS.has(ch)) {
      result += DEVANAGARI_MAP[ch] || ch;
      if (!next || (!MATRAS.has(next) && next !== ' ' && next !== '\n' && next !== '.' && next !== ',' && next !== '!' && next !== '?')) {
        result += 'a';
      }
    } else if (DEVANAGARI_MAP[ch] !== undefined) {
      result += DEVANAGARI_MAP[ch];
    } else {
      result += ch;
    }
  }
  return result;
}

let cachedVoices: SpeechSynthesisVoice[] = [];

export function getLoadedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  if (cachedVoices.length > 0) return cachedVoices;
  cachedVoices = window.speechSynthesis.getVoices();
  return cachedVoices;
}

export async function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];

  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) {
    cachedVoices = existing;
    return existing;
  }

  return new Promise((resolve) => {
    let resolved = false;

    const onVoices = () => {
      if (resolved) return;
      resolved = true;
      cachedVoices = window.speechSynthesis.getVoices();
      resolve(cachedVoices);
    };

    window.speechSynthesis.onvoiceschanged = onVoices;

    // Polling fallback if onvoiceschanged doesn't trigger immediately
    const interval = setInterval(() => {
      const v = window.speechSynthesis.getVoices();
      if (v.length > 0) {
        clearInterval(interval);
        onVoices();
      }
    }, 100);

    setTimeout(() => {
      clearInterval(interval);
      if (!resolved) {
        resolved = true;
        cachedVoices = window.speechSynthesis.getVoices();
        resolve(cachedVoices);
      }
    }, 1200);
  });
}

export function pickBestVoice(lang: "hi" | "en", voices: SpeechSynthesisVoice[]): {
  voice: SpeechSynthesisVoice | null;
  isNativeHindi: boolean;
} {
  if (lang === "hi") {
    // 1. Look for explicit Hindi voices
    const nativeHindiVoice = voices.find((v) => {
      const vLang = v.lang.toLowerCase();
      const vName = v.name.toLowerCase();
      return (
        vLang.startsWith("hi") ||
        vLang.includes("hi_in") ||
        vLang.includes("hi-in") ||
        vName.includes("hindi") ||
        vName.includes("हिन्दी") ||
        vName.includes("swara") ||
        vName.includes("madhur") ||
        vName.includes("kalpana") ||
        vName.includes("hemant")
      );
    });

    if (nativeHindiVoice) {
      return { voice: nativeHindiVoice, isNativeHindi: true };
    }

    // 2. Fallback to Indian English voice if available (pronounces phonetic Hindi naturally)
    const indianVoice = voices.find((v) => {
      const vLang = v.lang.toLowerCase();
      const vName = v.name.toLowerCase();
      return (
        vLang === "en-in" ||
        vName.includes("india") ||
        vName.includes("neerja") ||
        vName.includes("prabhat") ||
        vName.includes("ravi") ||
        vName.includes("heera")
      );
    });

    if (indianVoice) {
      return { voice: indianVoice, isNativeHindi: false };
    }

    // 3. Fallback to default voice
    const defaultVoice = voices.find((v) => v.default) || voices[0] || null;
    return { voice: defaultVoice, isNativeHindi: false };
  }

  // English requested
  const enVoice = voices.find((v) => {
    const vLang = v.lang.toLowerCase();
    return vLang.startsWith("en-in") || vLang.startsWith("en");
  });

  return { voice: enVoice || voices[0] || null, isNativeHindi: false };
}

export interface SpeakOptions {
  text: string;
  language: "hi" | "en";
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

let keepAliveTimer: NodeJS.Timeout | null = null;

export async function speakSpeechText(options: SpeakOptions): Promise<() => void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onError?.("Speech synthesis not supported in this browser");
    return () => {};
  }

  // Clear previous keepAlive
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }

  // Unstick Chromium synthesis queue
  window.speechSynthesis.cancel();
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }

  const voices = await loadVoices();
  const { voice, isNativeHindi } = pickBestVoice(options.language, voices);

  let textToSpeak = options.text;

  // If language is Hindi:
  // If native Hindi voice exists -> speak Devanagari directly.
  // If NO native Hindi voice is installed (common on Windows) -> transliterate Devanagari to phonetic
  // so the English/Indian English TTS engine can pronounce it audibly rather than failing silently!
  if (options.language === "hi") {
    if (!isNativeHindi && hasDevanagari(textToSpeak)) {
      textToSpeak = transliterateDevanagariToPhonetic(textToSpeak);
    }
  }

  const utterance = new SpeechSynthesisUtterance(textToSpeak);

  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang || (options.language === "hi" ? "hi-IN" : "en-IN");
  } else {
    utterance.lang = options.language === "hi" ? "hi-IN" : "en-IN";
  }

  utterance.rate = options.rate || (options.language === "hi" && !isNativeHindi ? 0.88 : 0.95);
  utterance.pitch = options.pitch || 1.0;

  utterance.onstart = () => {
    options.onStart?.();

    // Chrome 14-second pause bug workaround
    keepAliveTimer = setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        if (keepAliveTimer) clearInterval(keepAliveTimer);
      }
    }, 10000);
  };

  utterance.onend = () => {
    if (keepAliveTimer) clearInterval(keepAliveTimer);
    options.onEnd?.();
  };

  utterance.onerror = (e) => {
    if (keepAliveTimer) clearInterval(keepAliveTimer);
    console.warn("[SpeechSynthesis] Error:", e);
    options.onError?.(e);
  };

  // Chromium debounce: execute speak inside a micro-delay to prevent immediate cancellation
  setTimeout(() => {
    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("[SpeechSynthesis] Failed to call speak():", err);
      options.onError?.(err);
    }
  }, 60);

  return () => {
    if (keepAliveTimer) clearInterval(keepAliveTimer);
    window.speechSynthesis.cancel();
  };
}
