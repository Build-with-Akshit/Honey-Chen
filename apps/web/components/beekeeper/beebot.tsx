"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { honeyApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import {
  PanelLeft,
  PanelLeftClose,
  SquarePen,
  MessageSquare,
  Plus,
  ArrowUp,
  X,
  Edit3,
  Trash2,
  Loader2,
  Minus,
  Maximize2,
  Minimize2,
  Mic,
  Check,
  Radio,
} from "lucide-react";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  provider?: string;
}

const FONT_STYLES: Record<
  "sm" | "base" | "lg" | "xl",
  {
    fontSize: string;
    lineHeight: string;
    inputSize: string;
    inputLineHeight: string;
    padding: string;
    label: string;
    name: string;
  }
> = {
  sm: {
    fontSize: "12.5px",
    lineHeight: "1.5",
    inputSize: "12px",
    inputLineHeight: "1.4",
    padding: "10px 14px",
    label: "1x",
    name: "Small",
  },
  base: {
    fontSize: "14.5px",
    lineHeight: "1.6",
    inputSize: "14px",
    inputLineHeight: "1.5",
    padding: "12px 16px",
    label: "1.2x",
    name: "Default",
  },
  lg: {
    fontSize: "17px",
    lineHeight: "1.65",
    inputSize: "16px",
    inputLineHeight: "1.55",
    padding: "14px 18px",
    label: "1.4x",
    name: "Large",
  },
  xl: {
    fontSize: "20px",
    lineHeight: "1.7",
    inputSize: "18px",
    inputLineHeight: "1.6",
    padding: "16px 20px",
    label: "1.6x",
    name: "Extra Large",
  },
};

export default function BeeBot({
  initialHiveCode,
  initialOpen = false,
}: {
  initialHiveCode?: string;
  initialOpen?: boolean;
}) {
  const { language, setLanguage } = useLanguage();
  const isHi = language === "hi";
  const isVoiceInputRef = useRef(false);
  const { user } = useAuth();
  const userName = user?.name || "Beekeeper";
  const userInitials =
    userName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "BK";

  // ─── Hives & Selected Hive ────────────────────────────────────────────
  const [hives, setHives] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("honeychain_cache_hives");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const valid = parsed.filter((h: any) => h.status !== "DELETED");
            if (valid.length > 0) {
              return valid.map((h: any) => ({
                ...h,
                displayLabel: `${h.hiveCode} • ${h.location || "Apiary Node"}`,
              }));
            }
          }
        }
      } catch (e) {}
    }
    return [];
  });

  const [selectedHive, setSelectedHive] = useState<string>(() => {
    if (initialHiveCode) return initialHiveCode;
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      if (active) return active;
      try {
        const cached = localStorage.getItem("honeychain_cache_hives");
        if (cached) {
          const parsed = JSON.parse(cached);
          const valid = parsed?.find((h: any) => h.status !== "DELETED");
          if (valid?.hiveCode) return valid.hiveCode;
        }
      } catch (e) {}
    }
    return "";
  });

  const selectedHiveRef = useRef<string>(selectedHive);
  useEffect(() => {
    selectedHiveRef.current = selectedHive;
  }, [selectedHive]);

  const activeTelemetryRequestIdRef = useRef<number>(0);

  const [telemetryContext, setTelemetryContext] = useState<any>(null);

  // ─── Floating Draggable Chat Bubble & Modal State ─────────────────────
  const [chatBubbleOpen, setChatBubbleOpen] = useState(initialOpen);
  const [bubblePos, setBubblePos] = useState<{ x: number; y: number } | null>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
  } | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  // ─── Fullscreen State ─────────────────────────────────────────────────
  const [isFullScreen, setIsFullScreen] = useState(false);

  // ─── Font Sizing State ────────────────────────────────────────────────
  const [chatFontSize, setChatFontSize] = useState<"sm" | "base" | "lg" | "xl">("base");
  const [showTextMenu, setShowTextMenu] = useState(false);
  const textMenuRef = useRef<HTMLDivElement>(null);

  // ─── Chat Sessions & Messages State ───────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<
    { id: string; title: string; hiveCode: string; createdAt?: string; updatedAt?: string; messageCount?: number }[]
  >([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentSessionTitle, setCurrentSessionTitle] = useState<string>("New chat");
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingSessionMessages, setLoadingSessionMessages] = useState(false);
  const [chatSidebarOpen, setChatSidebarOpen] = useState(true);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingTitleText, setEditingTitleText] = useState("");
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const [aiChatQuery, setAiChatQuery] = useState("");
  const [askingAI, setAskingAI] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showVoiceScopeModal, setShowVoiceScopeModal] = useState(false);
  const [micErrorModal, setMicErrorModal] = useState<string | null>(null);
  const [messageFeedback, setMessageFeedback] = useState<Record<string, "up" | "down">>({});
  const recognitionRef = useRef<any>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Sync font size from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("honeychain_chat_font_size") as
        | "sm"
        | "base"
        | "lg"
        | "xl"
        | null;
      if (saved && ["sm", "base", "lg", "xl"].includes(saved)) {
        setChatFontSize(saved);
      }
    }
  }, []);

  // Listen to outside click for font size menu
  useEffect(() => {
    if (!showTextMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (textMenuRef.current && !textMenuRef.current.contains(e.target as Node)) {
        setShowTextMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showTextMenu]);

  const changeFontSize = (newSize: "sm" | "base" | "lg" | "xl") => {
    setChatFontSize(newSize);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_chat_font_size", newSize);
    }
  };

  // ─── Fetch Hives & Telemetry for context ──────────────────────────────
  const fetchTelemetry = async (hiveCode: string) => {
    if (!hiveCode) return;
    const reqId = ++activeTelemetryRequestIdRef.current;
    try {
      const res = await honeyApi.getHiveAI(hiveCode);
      if (reqId === activeTelemetryRequestIdRef.current && selectedHiveRef.current === hiveCode && res) {
        setTelemetryContext(res);
        return;
      }
    } catch (e) {}

    try {
      const iotRes = await honeyApi.getHiveTelemetry(hiveCode, 5);
      if (reqId === activeTelemetryRequestIdRef.current && selectedHiveRef.current === hiveCode && iotRes && Array.isArray(iotRes.readings) && iotRes.readings.length > 0) {
        const r = iotRes.readings[iotRes.readings.length - 1];
        setTelemetryContext({
          sensor_data: {
            temperature: Number(Number(r.temperature || 35.0).toFixed(1)),
            humidity: Number(Number(r.humidity || 62.0).toFixed(1)),
            weight: Number(Number(r.weight || 35.0).toFixed(2)),
            bee_activity: Number(Number(r.beeActivity ?? 0.85).toFixed(2)),
          },
          healthScore: 94,
        });
      }
    } catch (e) {}
  };

  const fetchSessions = async (hiveCode: string) => {
    if (!hiveCode) return;
    setLoadingSessions(true);
    try {
      const res = await fetch(`/api/ai/chat/sessions?hiveCode=${encodeURIComponent(hiveCode)}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (e) {
      console.warn("[BeeBot] Failed to fetch chat sessions:", e);
    } finally {
      setLoadingSessions(false);
    }
  };

  // Initial load & listeners
  useEffect(() => {
    const initData = async () => {
      try {
        const list = await honeyApi.getHives();
        if (list && Array.isArray(list) && list.length > 0) {
          const validHives = list.filter((h: any) => h.status !== "DELETED");
          const mapped = validHives.map((h: any) => ({
            ...h,
            displayLabel: `${h.hiveCode} • ${h.location || "Apiary Node"}`,
          }));
          setHives(mapped);

          let current = selectedHive;
          if (!current || !validHives.some((h: any) => h.hiveCode === current)) {
            current = validHives[0].hiveCode;
            setSelectedHive(current);
          }
          fetchSessions(current);
          fetchTelemetry(current);
        }
      } catch (err) {
        console.warn("[BeeBot] Failed to load hives list:", err);
      }
    };
    initData();
  }, []);

  // Listen to active hive changes across tabs/components
  useEffect(() => {
    const handleHiveSync = (e: any) => {
      const newHive = e?.detail?.hiveCode || localStorage.getItem("honeychain_active_hive");
      if (newHive && newHive !== selectedHive) {
        setSelectedHive(newHive);
        fetchSessions(newHive);
        fetchTelemetry(newHive);
      }
    };

    const handleOpenBeeBot = () => {
      setChatBubbleOpen(true);
    };

    window.addEventListener("honeychain:active-hive-change" as any, handleHiveSync);
    window.addEventListener("honeychain:open-beebot" as any, handleOpenBeeBot);
    window.addEventListener("storage", handleHiveSync);

    return () => {
      window.removeEventListener("honeychain:active-hive-change" as any, handleHiveSync);
      window.removeEventListener("honeychain:open-beebot" as any, handleOpenBeeBot);
      window.removeEventListener("storage", handleHiveSync);
    };
  }, [selectedHive]);

  const handleHiveChange = (hiveCode: string) => {
    selectedHiveRef.current = hiveCode;
    setSelectedHive(hiveCode);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_active_hive", hiveCode);
      window.dispatchEvent(
        new CustomEvent("honeychain:active-hive-change", { detail: { hiveCode } })
      );
    }
    fetchSessions(hiveCode);
    fetchTelemetry(hiveCode);
  };

  // ─── Select Session ───────────────────────────────────────────────────
  const selectSession = async (sessionId: string, title?: string) => {
    setCurrentSessionId(sessionId);
    if (title) setCurrentSessionTitle(title);
    setLoadingSessionMessages(true);
    try {
      const res = await fetch(`/api/ai/chat/sessions/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        const rawList = Array.isArray(data.messages)
          ? data.messages
          : Array.isArray(data.session?.messages)
          ? data.session.messages
          : [];

        const mapped: ChatMessage[] = rawList.map((m: any) => ({
          id: String(m.id),
          role: m.role as "user" | "assistant",
          text: m.text || "",
          time:
            m.time ||
            (m.createdAt && !isNaN(new Date(m.createdAt).getTime())
              ? new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })),
          provider: m.provider || "HoneyChain AI",
        }));
        setMessages(mapped);
      }
    } catch (e) {
      console.warn("[BeeBot] Failed to load session messages:", e);
    } finally {
      setLoadingSessionMessages(false);
    }
  };

  const handleStartNewChat = () => {
    setCurrentSessionId(null);
    setCurrentSessionTitle("New chat");
    setMessages([]);
    setAiChatQuery("");
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/ai/chat/sessions/${sessionId}`, { method: "DELETE" });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (currentSessionId === sessionId) {
          handleStartNewChat();
        }
      }
    } catch (err) {
      console.error("[BeeBot] Delete session error:", err);
    }
  };

  const handleSaveRename = async (sessionId: string, e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!editingTitleText.trim()) return;
    try {
      const res = await fetch(`/api/ai/chat/sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editingTitleText.trim() }),
      });
      if (res.ok) {
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? { ...s, title: editingTitleText.trim() } : s))
        );
        if (currentSessionId === sessionId) {
          setCurrentSessionTitle(editingTitleText.trim());
        }
      }
    } catch (err) {
      console.error("[BeeBot] Rename error:", err);
    } finally {
      setEditingSessionId(null);
    }
  };

  // ─── Drag Handlers for Movable Circular Avatar ─────────────────────────
  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    if ("button" in e && e.button !== 0) return;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

    const el = bubbleRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const currentX = bubblePos ? bubblePos.x : rect.left;
    const currentY = bubblePos ? bubblePos.y : rect.top;

    dragStartRef.current = {
      startX: clientX,
      startY: clientY,
      initialX: currentX,
      initialY: currentY,
    };
    isDraggingRef.current = false;
  };

  useEffect(() => {
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!dragStartRef.current) return;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - dragStartRef.current.startX;
      const deltaY = clientY - dragStartRef.current.startY;

      if (Math.hypot(deltaX, deltaY) > 5) {
        isDraggingRef.current = true;
      }

      if (isDraggingRef.current) {
        const bubbleW = bubbleRef.current?.offsetWidth || 64;
        const bubbleH = bubbleRef.current?.offsetHeight || 64;
        const isMobileScreen = window.innerWidth < 768;
        // On mobile, keep avatar at least 76px above bottom to avoid covering the 64px tab bar!
        const bottomMargin = isMobileScreen ? 76 : 14;
        const maxX = window.innerWidth - bubbleW - 10;
        const maxY = window.innerHeight - bubbleH - bottomMargin;

        const nextX = Math.max(10, Math.min(maxX, dragStartRef.current.initialX + deltaX));
        const nextY = Math.max(10, Math.min(maxY, dragStartRef.current.initialY + deltaY));

        setBubblePos({ x: nextX, y: nextY });
      }
    };

    const handlePointerUp = () => {
      dragStartRef.current = null;
      setTimeout(() => {
        isDraggingRef.current = false;
      }, 60);
    };

    window.addEventListener("mousemove", handlePointerMove);
    window.addEventListener("mouseup", handlePointerUp);
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    window.addEventListener("touchend", handlePointerUp);

    return () => {
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseup", handlePointerUp);
      window.removeEventListener("touchmove", handlePointerMove);
      window.removeEventListener("touchend", handlePointerUp);
    };
  }, [bubblePos]);

  // Window resize bounds check
  useEffect(() => {
    const handleResize = () => {
      setBubblePos((prev) => {
        if (!prev) return null;
        const bubbleW = bubbleRef.current?.offsetWidth || 64;
        const bubbleH = bubbleRef.current?.offsetHeight || 64;
        const isMobileScreen = window.innerWidth < 768;
        const bottomMargin = isMobileScreen ? 76 : 14;
        const maxX = Math.max(10, window.innerWidth - bubbleW - 10);
        const maxY = Math.max(10, window.innerHeight - bubbleH - bottomMargin);
        return {
          x: Math.max(10, Math.min(maxX, prev.x)),
          y: Math.max(10, Math.min(maxY, prev.y)),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleBubbleClick = () => {
    if (!isDraggingRef.current) {
      setChatBubbleOpen(true);
    }
  };

  // ─── ESC Key Listener ─────────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFullScreen) {
          setIsFullScreen(false);
        } else if (chatBubbleOpen) {
          setChatBubbleOpen(false);
        }
        if (showTextMenu) setShowTextMenu(false);
        if (showVoiceScopeModal) setShowVoiceScopeModal(false);
        if (micErrorModal) setMicErrorModal(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chatBubbleOpen, isFullScreen, showTextMenu, showVoiceScopeModal, micErrorModal]);

  // Auto scroll messages to bottom
  useEffect(() => {
    if (chatBubbleOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, askingAI, chatBubbleOpen]);

  // ─── AI Chat Submission ───────────────────────────────────────────────
  const handleAskAI = async (promptText?: string) => {
    const query = (promptText || aiChatQuery).trim();
    if (!query || askingAI) return;

    const wasVoice = isVoiceInputRef.current;
    isVoiceInputRef.current = false;

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: query,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setAiChatQuery("");
    setAskingAI(true);

    try {
      const res = await honeyApi.chatAI({
        query,
        hiveCode: selectedHive,
        sessionId: currentSessionId || undefined,
        userName: user?.name || userName,
        userRole: user?.role || "BEEKEEPER",
        preferredLanguage: language === "hi" ? "hi" : "en",
        isVoiceInput: wasVoice,
        telemetry: {
          temperature: telemetryContext?.sensor_data?.temperature ?? 34.2,
          humidity: telemetryContext?.sensor_data?.humidity ?? 64.8,
          weight: telemetryContext?.sensor_data?.weight ?? 38.45,
          beeActivity: telemetryContext?.sensor_data?.bee_activity ?? 0.88,
          healthScore: telemetryContext?.healthScore ?? 94,
          acoustic_hz: telemetryContext?.features?.acoustic_hz ?? 224,
        },
        history: messages.slice(-4),
      });

      if (res.sessionId && !currentSessionId) {
        setCurrentSessionId(res.sessionId);
        setCurrentSessionTitle(res.sessionTitle || query.slice(0, 30));
        fetchSessions(selectedHive);
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: res.reply || "Diagnostic analysis complete.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: res.provider || "HoneyChain Agro-Inference Engine",
      };

      setMessages((prev) => [...prev, aiMsg]);

      // Read aloud in Hindi if voice input was used
      if (language === "hi" && wasVoice && res.reply) {
        setTimeout(() => {
          handleSpeak(res.reply, true);
        }, 200);
      }
    } catch (err: any) {
      console.error("[BeeBot] AI Chat error:", err);
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        text: `⚠️ **AI Note for ${userName} (${selectedHive || "Hive"}):** Colony temperature is approximately **${(telemetryContext?.sensor_data?.temperature ?? 34.2).toFixed(1)}°C** with humidity at **${(telemetryContext?.sensor_data?.humidity ?? 64.8).toFixed(1)}%**. Hive biomass is holding steady. Standard inspection protocol recommended.`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: "Local Biosecurity Engine",
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setAskingAI(false);
    }
  };

  // ─── Speech Recognition (Hands-Free Voice Dictation) ────────────────
  const handleStartVoice = async () => {
    if (typeof window === "undefined") return;

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicErrorModal(
        isHi
          ? "आपकें ब्राउज़र में वॉइस स्पीच-टू-टेक्स्ट सपोर्ट उपलब्ध नहीं है। कृपया Google Chrome या Microsoft Edge का उपयोग करें।"
          : "Speech-to-text is not supported in this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    if (navigator?.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (mediaErr: any) {
        setMicErrorModal(
          isHi
            ? "माइक्रोफ़ोन की अनुमति अस्वीकार कर दी गई है या माइक हार्डवेयर बंद है। कृपया ब्राउज़र के एड्रेस बार (Address Bar) में 'ताला/सेटिंग्स' आइकन पर क्लिक करके Microphone को 'Allow' करें।"
            : "Microphone permission was blocked or hardware is unavailable. Please click the lock/settings icon in your browser address bar and set Microphone to 'Allow'."
        );
        setIsListening(false);
        return;
      }
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        isVoiceInputRef.current = true;
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        if (currentTranscript) {
          isVoiceInputRef.current = true;
          setAiChatQuery(currentTranscript);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn("[BeeBot] Speech recognition error:", e);
        if (e.error === "not-allowed" || e.error === "audio-capture") {
          setIsListening(false);
          setMicErrorModal(
            isHi
              ? "माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र एड्रेस बार में माइक्रोफ़ोन की अनुमति दें।"
              : "Microphone permission was denied. Please allow microphone access in your browser address bar."
          );
        } else if (e.error !== "no-speech") {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err: any) {
      console.error("[BeeBot] Mic start error:", err);
      setIsListening(false);
    }
  };

  const handleRateMessage = (id: string, rating: "up" | "down") => {
    setMessageFeedback((prev) => ({
      ...prev,
      [id]: prev[id] === rating ? (undefined as any) : rating,
    }));
  };

  // ─── Speech Synthesis (Suniye) ─────────────────────────────────────────
  const handleSpeak = (text: string, forceStart: boolean = false) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking && !forceStart) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text
      .replace(/```[\s\S]*?```/g, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/[#_`~>]/g, "")
      .replace(/•/g, "")
      .replace(/\n+/g, ". ")
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const isDevanagari = /[\u0900-\u097F]/.test(cleanText);
    const voices = window.speechSynthesis.getVoices();

    if (isDevanagari || language === "hi") {
      utterance.lang = "hi-IN";
      const hindiVoice = voices.find(
        (v) =>
          v.lang === "hi-IN" ||
          v.lang === "hi_IN" ||
          v.lang.toLowerCase().includes("hindi") ||
          v.lang.startsWith("hi")
      );
      if (hindiVoice) utterance.voice = hindiVoice;
    } else {
      utterance.lang = "en-IN";
      const enVoice = voices.find(
        (v) => v.lang === "en-IN" || v.lang === "en_IN" || v.lang.startsWith("en")
      );
      if (enVoice) utterance.voice = enVoice;
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopyMessage = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedMessageId(id);
      setTimeout(() => setCopiedMessageId(null), 2000);
    }
  };

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div className="no-print print:hidden" data-beebot-portal="true">
      {/* ─── 1. Floating Movable Circular Avatar Bubble ─────────────────── */}
      {!chatBubbleOpen && (
        <div
          ref={bubbleRef}
          onMouseDown={handlePointerDown}
          onTouchStart={handlePointerDown}
          onClick={handleBubbleClick}
          style={
            bubblePos
              ? {
                  left: `${bubblePos.x}px`,
                  top: `${bubblePos.y}px`,
                  bottom: "auto",
                  right: "auto",
                }
              : undefined
          }
          className={`fixed z-50 select-none ${
            !bubblePos ? "bottom-22 right-4 md:bottom-6 md:right-6" : ""
          } cursor-grab active:cursor-grabbing group touch-none animate-in fade-in duration-200 no-print print:hidden`}
          title="Bee Bot (Click to chat, Drag to move)"
          aria-label="Bee Bot Chat"
        >
          <div className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 p-1 shadow-2xl hover:shadow-amber-500/40 hover:scale-105 active:scale-95 transition-all border-2 border-amber-300">
            <div className="w-full h-full rounded-full bg-amber-50/95 overflow-hidden flex items-center justify-center p-0.5 pointer-events-none">
              <Image
                src="/bee-bot.png"
                alt="Bee Bot"
                width={56}
                height={56}
                className="w-full h-full object-contain drop-shadow-sm"
                priority
              />
            </div>
            <span className="absolute top-0 right-0 flex h-3.5 w-3.5 sm:h-4 sm:w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 sm:h-4 sm:w-4 bg-emerald-500 border-2 border-white shadow-xs"></span>
            </span>
          </div>
        </div>
      )}

      {/* ─── 2. Floating BeeBot Assistant Window ─────────────────────────── */}
      {chatBubbleOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 flex overflow-hidden shadow-2xl no-print print:hidden ${
            isFullScreen
              ? "inset-0 rounded-none bg-[#fbfbfb] text-gray-800"
              : "inset-x-2 bottom-2 top-14 sm:inset-auto sm:bottom-6 sm:right-6 sm:w-[min(96vw,1140px)] sm:h-[min(88vh,760px)] rounded-2xl sm:rounded-3xl border border-gray-200/90 bg-[#fbfbfb] text-gray-800 animate-in fade-in zoom-in-95"
          }`}
        >
          {/* ── Left Sidebar (Light Aesthetic) ── */}
          <div
            className={`${
              chatSidebarOpen ? "w-full sm:w-64 lg:w-72 flex" : "hidden"
            } bg-[#f7f7f8] border-r border-gray-200/80 flex-col shrink-0 transition-all duration-200 z-20 select-none`}
          >
            {/* Sidebar Header */}
            <div className="p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-sm font-bold shadow-xs overflow-hidden">
                  <Image
                    src="/bee-bot.png"
                    alt="Bee Bot"
                    width={22}
                    height={22}
                    className="object-contain"
                  />
                </div>
                <span className="text-sm font-semibold text-gray-900 tracking-tight">
                  Bee Bot
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setChatSidebarOpen(false)}
                  className="w-7 h-7 rounded-lg text-gray-400 hover:text-gray-800 hover:bg-gray-200/60 flex items-center justify-center cursor-pointer transition-colors"
                  title="Close sidebar"
                >
                  <PanelLeftClose size={16} />
                </button>
              </div>
            </div>

            {/* + New Chat Button */}
            <div className="px-3 py-1.5">
              <button
                type="button"
                onClick={handleStartNewChat}
                className="w-full bg-white hover:bg-gray-50 text-gray-800 hover:text-gray-900 border border-gray-200 font-medium text-xs py-2 px-3 rounded-xl flex items-center gap-2 transition-all cursor-pointer group active:scale-[0.98] shadow-xs"
              >
                <SquarePen size={14} className="text-gray-500 group-hover:text-gray-800" />
                <span>New chat</span>
              </button>
            </div>

            {/* Session History (Recents) */}
            <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-3 scrollbar-thin">
              <div>
                <div className="px-2 py-1 text-[11px] font-semibold text-gray-500 flex items-center justify-between">
                  <span>Recents</span>
                  {sessions.length > 0 && (
                    <span className="text-[10px] text-gray-400 font-mono">
                      {sessions.length}
                    </span>
                  )}
                </div>

                {loadingSessions && sessions.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500 flex items-center justify-center gap-2">
                    <Loader2 size={14} className="animate-spin text-amber-500" />
                    <span>Loading chats...</span>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="px-3 py-4 text-center text-[11px] text-gray-400">
                    No saved conversations yet
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {sessions.map((s) => {
                      const isActive = currentSessionId === s.id;
                      const isEditing = editingSessionId === s.id;

                      return (
                        <div
                          key={s.id}
                          onClick={() => {
                            if (!isEditing && currentSessionId !== s.id) {
                              selectSession(s.id, s.title);
                            }
                          }}
                          className={`group relative flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                            isActive
                              ? "bg-white text-gray-900 font-semibold shadow-xs border border-gray-200/80"
                              : "text-gray-600 hover:bg-gray-200/60 hover:text-gray-900"
                          }`}
                        >
                          {isEditing ? (
                            <form
                              onSubmit={(e) => handleSaveRename(s.id, e)}
                              className="flex items-center gap-1 w-full"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="text"
                                value={editingTitleText}
                                onChange={(e) => setEditingTitleText(e.target.value)}
                                autoFocus
                                className="flex-1 px-1.5 py-0.5 text-xs bg-white border border-amber-500 rounded text-gray-900 focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="text-emerald-600 hover:text-emerald-700 p-0.5 cursor-pointer"
                              >
                                <Check size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSessionId(null)}
                                className="text-gray-400 hover:text-gray-700 p-0.5 cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </form>
                          ) : (
                            <>
                              <div className="flex items-center gap-2 truncate flex-1 min-w-0 pr-1">
                                <MessageSquare
                                  size={14}
                                  className={`shrink-0 ${
                                    isActive
                                      ? "text-amber-600"
                                      : "text-gray-400 group-hover:text-gray-600"
                                  }`}
                                />
                                <span className="truncate">{s.title || "Untitled Chat"}</span>
                              </div>

                              <div className="hidden group-hover:flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setEditingSessionId(s.id);
                                    setEditingTitleText(s.title);
                                  }}
                                  className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-700 cursor-pointer"
                                  title="Rename"
                                >
                                  <Edit3 size={11} />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => handleDeleteSession(s.id, e)}
                                  className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-rose-600 cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Main Chat Area (Light Canvas) ── */}
          <div className="flex-1 flex flex-col h-full bg-white relative overflow-hidden">
            {/* Top Bar */}
            <div className="px-3 sm:px-4 py-2.5 border-b border-gray-200/80 bg-white/95 backdrop-blur-sm flex items-center justify-between gap-2 shrink-0 z-10">
              <div className="flex items-center gap-2 min-w-0">
                {!chatSidebarOpen && (
                  <button
                    type="button"
                    onClick={() => setChatSidebarOpen(true)}
                    className="w-8 h-8 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center cursor-pointer transition-colors shrink-0"
                    title="Open sidebar"
                  >
                    <PanelLeft size={16} />
                  </button>
                )}
                <div className="flex items-center gap-1.5 truncate">
                  <span className="text-xs font-bold text-gray-800 truncate">
                    {currentSessionTitle}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Active Hive Picker */}
                <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg border border-gray-200 text-xs">
                  <span className="text-[10px] text-gray-500 hidden sm:inline">Hive:</span>
                  <select
                    value={selectedHive}
                    onChange={(e) => handleHiveChange(e.target.value)}
                    className="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer max-w-[90px] sm:max-w-none"
                  >
                    {hives.length > 0 ? (
                      hives.map((h) => (
                        <option
                          key={h.id || h.hiveCode}
                          value={h.hiveCode}
                          className="bg-white text-gray-800"
                        >
                          {h.hiveCode}
                        </option>
                      ))
                    ) : (
                      <option value="" className="bg-white text-gray-800">
                        {isHi ? "कोई छत्ता नहीं" : "No hives"}
                      </option>
                    )}
                  </select>
                </div>

                {/* Language Mode Toggle: EN | हि */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      language === "en"
                        ? "bg-white text-gray-900 shadow-xs border border-gray-200"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                    title="English mode"
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("hi")}
                    className={`px-1.5 sm:px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                      language === "hi"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                    title="हिंदी मोड"
                  >
                    हि
                  </button>
                </div>

                {/* Aa Font Size Button */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowTextMenu((p) => !p)}
                    className="w-8 h-8 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center text-xs font-bold cursor-pointer transition-colors"
                    title="Adjust text size"
                  >
                    Aa
                  </button>
                  {showTextMenu && (
                    <div
                      ref={textMenuRef}
                      className="absolute right-0 top-10 z-50 bg-white text-gray-800 rounded-2xl shadow-xl border border-gray-200 p-3 w-52 animate-in fade-in zoom-in-95 select-none"
                    >
                      <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100 text-xs font-semibold text-gray-700">
                        <span>Text Size</span>
                        <span className="text-amber-700 font-mono text-[10px] bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                          {chatFontSize.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 bg-gray-100 p-1 rounded-xl">
                        {(["sm", "base", "lg", "xl"] as const).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              changeFontSize(sz);
                              setShowTextMenu(false);
                            }}
                            className={`py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              chatFontSize === sz
                                ? "bg-amber-500 text-white shadow-xs"
                                : "text-gray-600 hover:text-gray-900 hover:bg-white"
                            }`}
                          >
                            {sz === "sm" ? "S" : sz === "base" ? "M" : sz === "lg" ? "L" : "XL"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Fullscreen Expand / Collapse */}
                <button
                  type="button"
                  onClick={() => setIsFullScreen((p) => !p)}
                  className="w-8 h-8 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center cursor-pointer transition-colors"
                  title={isFullScreen ? "Exit Fullscreen (Esc)" : "Fullscreen"}
                >
                  {isFullScreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                </button>

                {/* Minimize Button (-) which returns to the movable circular avatar */}
                <button
                  type="button"
                  onClick={() => {
                    setIsFullScreen(false);
                    setChatBubbleOpen(false);
                  }}
                  className="w-8 h-8 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center cursor-pointer transition-colors"
                  title="Minimize (Restore Avatar)"
                >
                  <Minus size={16} />
                </button>
              </div>
            </div>

            {/* Messages Stream */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 scrollbar-thin flex flex-col bg-white"
            >
              {loadingSessionMessages ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
                  <Loader2 size={24} className="animate-spin text-amber-500" />
                  <p className="text-xs font-bold text-gray-800">
                    Decrypting conversation thread...
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    AES-256-GCM authenticated deciphering
                  </p>
                </div>
              ) : messages.length === 0 ? (
                /* Empty State */
                <div className="flex-1 flex flex-col items-center justify-center max-w-2xl lg:max-w-4xl mx-auto text-center px-4 my-auto space-y-6 select-none w-full">
                  <div className="space-y-2">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                      What&apos;s on your mind today?
                    </h1>
                    <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                      {isHi
                        ? "मधुमक्खी पालन, छत्ता टेलीमेट्री, रोग निवारण या FSSAI मानकों के बारे में कुछ भी पूछें।"
                        : "Ask in Hindi or English about honey flow, varroa mite disease checks, temperature regulation, or ICAR/KVIC standards."}
                    </p>
                  </div>

                  {/* Quick Starter Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left pt-2">
                    {(isHi
                      ? [
                          {
                            title: "UrBAN बायो-ध्वनि जांच",
                            desc: "224 Hz फ्रीक्वेंसी पर रानी मधुमक्खी की स्थिति और स्वास्थ्य जांचें।",
                            query: "UrBAN बायो-ध्वनि 224 Hz पर रानी मधुमक्खी की क्या स्थिति है?",
                            icon: "🔊",
                          },
                          {
                            title: "VOC हवा की गुणवत्ता (MQ-135)",
                            desc: "हवा की गुणवत्ता जांचें और फाउलब्रूड रोग की गंध पहचानें।",
                            query: "VOC सेंसर 52 ppm रीडिंग दिखा रहा है, क्या छत्ते में कोई बीमारी या गंध का संकेत है?",
                            icon: "🌱",
                          },
                          {
                            title: "शहद निकालने का समय (Harvest)",
                            desc: "शहद कब निकालना चाहिए? वजन का सरप्लस स्तर जांचें।",
                            query: "छत्ते का वजन 38.65 kg है, क्या शहद निकालने की तैयारी करनी चाहिए?",
                            icon: "⚖️",
                          },
                          {
                            title: "वरोआ माइट जैविक रोकथाम",
                            desc: "ऑक्सैलिक व फॉर्मिक एसिड जैविक उपचार प्रोटोकॉल।",
                            query: "वरोआ माइट कीट के लक्षण और अनुमोदित जैविक उपचार क्या हैं?",
                            icon: "🛡️",
                          },
                        ]
                      : [
                          {
                            title: "UrBAN Bioacoustics Check",
                            desc: "Analyze 224 Hz colony audio frequency for queen presence and swarming.",
                            query: "What does the 224 Hz UrBAN acoustic frequency reading indicate about queen health?",
                            icon: "🔊",
                          },
                          {
                            title: "VOC Air Quality (MQ-135)",
                            desc: "Inspect ventilation and detect early foulbrood decay odor.",
                            query: "VOC sensor reads 52 ppm. Is there any foulbrood or fermentation risk?",
                            icon: "🌱",
                          },
                          {
                            title: "Harvest Timing & Weight",
                            desc: "Assess surplus plateau and optimal honey harvesting window.",
                            query: "Colony weight is 38.65 kg. When should I plan the next honey harvest?",
                            icon: "⚖️",
                          },
                          {
                            title: "Varroa Mite Biosecurity",
                            desc: "Organic IPM oxalic acid and formic acid treatment protocol.",
                            query: "What are the primary symptoms of Varroa mite and approved organic treatments?",
                            icon: "🛡️",
                          },
                        ]
                    ).map((card, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleAskAI(card.query)}
                        className="p-3.5 rounded-2xl bg-[#fbfbfb] hover:bg-amber-50/50 border border-gray-200/90 hover:border-amber-300 text-left transition-all shadow-xs cursor-pointer group active:scale-[0.99]"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{card.icon}</span>
                          <span className="text-xs font-semibold text-gray-900 group-hover:text-amber-950">
                            {card.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                          {card.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* Active Message Stream */
                <div className="max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-6 w-full px-2 sm:px-4">
                  {messages.map((m) => {
                    const isUser = m.role === "user";

                    return (
                      <div
                        key={m.id}
                        className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start w-full"}`}
                      >
                        {!isUser && (
                          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 overflow-hidden shadow-xs">
                            <Image
                              src="/bee-bot.png"
                              alt="Bee Bot"
                              width={22}
                              height={22}
                              className="object-contain"
                            />
                          </div>
                        )}

                        <div
                          style={{
                            fontSize: FONT_STYLES[chatFontSize].fontSize,
                            lineHeight: FONT_STYLES[chatFontSize].lineHeight,
                            padding: FONT_STYLES[chatFontSize].padding,
                          }}
                          className={`rounded-2xl leading-relaxed ${
                            isUser
                              ? "bg-[#f4f4f4] text-gray-900 rounded-tr-xs font-normal border border-gray-200/70 shadow-xs max-w-[85%] sm:max-w-[75%]"
                              : "bg-white text-gray-800 border border-gray-200/90 rounded-tl-xs shadow-xs flex-1 w-full"
                          }`}
                        >
                          {!isUser && (
                            <div className="flex items-center justify-between gap-3 text-[10px] font-semibold text-gray-500 mb-2 pb-1.5 border-b border-gray-100">
                              <div className="flex items-center gap-1.5">
                                <span className="text-amber-600 font-bold">Bee Bot</span>
                                <span>•</span>
                                <span className="text-[9px] text-gray-400">
                                  AES-256-GCM
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleSpeak(m.text)}
                                  className="hover:text-gray-900 flex items-center gap-1 cursor-pointer bg-gray-100 hover:bg-gray-200/80 px-2 py-0.5 rounded transition-colors text-[10px] text-gray-600"
                                  title="Listen"
                                >
                                  <span>{isSpeaking ? "⏹️" : "🔊"}</span>
                                  <span>{isSpeaking ? "Stop" : "Suniye"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyMessage(m.id, m.text)}
                                  className="hover:text-gray-900 flex items-center gap-1 cursor-pointer bg-gray-100 hover:bg-gray-200/80 px-2 py-0.5 rounded transition-colors text-[10px] text-gray-600"
                                  title="Copy"
                                >
                                  <span>{copiedMessageId === m.id ? "✓" : "📋"}</span>
                                  <span>{copiedMessageId === m.id ? "Copied" : "Copy"}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRateMessage(m.id, "up")}
                                  className={`flex items-center gap-1 cursor-pointer px-1.5 py-0.5 rounded transition-colors text-[10px] ${
                                    messageFeedback[m.id] === "up"
                                      ? "bg-emerald-100 text-emerald-800 font-bold"
                                      : "bg-gray-100 hover:bg-gray-200/80 text-gray-600"
                                  }`}
                                  title="Helpful response"
                                >
                                  <span>👍</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRateMessage(m.id, "down")}
                                  className={`flex items-center gap-1 cursor-pointer px-1.5 py-0.5 rounded transition-colors text-[10px] ${
                                    messageFeedback[m.id] === "down"
                                      ? "bg-rose-100 text-rose-800 font-bold"
                                      : "bg-gray-100 hover:bg-gray-200/80 text-gray-600"
                                  }`}
                                  title="Needs improvement"
                                >
                                  <span>👎</span>
                                </button>
                              </div>
                            </div>
                          )}

                          <div
                            className="whitespace-pre-line font-normal leading-relaxed select-text"
                            dangerouslySetInnerHTML={{
                              __html: m.text
                                .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                                .replace(/\*(.*?)\*/g, "<i>$1</i>"),
                            }}
                          />

                          <div className="flex justify-end mt-1 text-[9.5px] text-gray-400">
                            <span>{m.time}</span>
                          </div>
                        </div>

                        {isUser && (
                          <div className="w-7 h-7 rounded-full bg-[#10a37f] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                            {userInitials}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {askingAI && (
                    <div className="flex gap-3 justify-start w-full items-center">
                      <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-600 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden shadow-xs">
                        <Image
                          src="/bee-bot.png"
                          alt="Bee Bot"
                          width={20}
                          height={20}
                          className="object-contain"
                        />
                      </div>
                      <div className="bg-gray-50 border border-gray-200 text-gray-600 px-4 py-2 rounded-2xl text-xs flex items-center gap-2 animate-pulse shadow-xs">
                        <Loader2 size={13} className="animate-spin text-amber-500" />
                        <span>Bee Bot is analyzing telemetry & formulating advisory...</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── Input Pill Bar ── */}
            <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-3 sm:px-6 pb-3 sm:pb-4 pt-1 shrink-0 bg-white">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAI();
                }}
                className="relative flex items-center gap-2 bg-[#f4f4f4] rounded-full border border-gray-200/90 shadow-md p-1.5 pl-3 focus-within:border-gray-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition-all"
              >
                <button
                  type="button"
                  onClick={() => setShowVoiceScopeModal(true)}
                  className="w-8 h-8 rounded-full hover:bg-gray-200/70 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0 text-base font-semibold"
                  title="Sources & context"
                  aria-label="Open sources and context future plan"
                >
                  <Plus size={16} />
                </button>

                <input
                  type="text"
                  placeholder={
                    isListening
                      ? isHi
                        ? "🎙️ सुन रहा हूँ... हिंदी में बोलिए (Voice to Text)..."
                        : "🎙️ Listening... Speak now in English / Hinglish..."
                      : isHi
                      ? "छत्ते के बारे में हिंदी में पूछें (माइक से पूछने पर बोलकर सुनाएगा)..."
                      : "Ask in English or Hinglish (e.g. 'what can you do', 'varroa mite')..."
                  }
                  value={aiChatQuery}
                  onChange={(e) => {
                    setAiChatQuery(e.target.value);
                    isVoiceInputRef.current = false;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleAskAI();
                    }
                  }}
                  style={{
                    fontSize: FONT_STYLES[chatFontSize].inputSize,
                    lineHeight: FONT_STYLES[chatFontSize].inputLineHeight,
                  }}
                  className={`flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none font-medium ${
                    isListening ? "placeholder-rose-500 font-semibold" : ""
                  }`}
                />

                <button
                  type="button"
                  onClick={handleStartVoice}
                  title={
                    isListening
                      ? isHi
                        ? "सुनना बंद करें"
                        : "Listening... Click to stop"
                      : isHi
                      ? "माइक से बोलकर पूछें"
                      : "Voice Dictation"
                  }
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer shrink-0 ${
                    isListening
                      ? "bg-rose-600 text-white animate-pulse ring-2 ring-rose-300 shadow-md"
                      : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/60"
                  }`}
                >
                  <Mic size={15} className={isListening ? "animate-bounce" : ""} />
                </button>

                <button
                  type={aiChatQuery.trim() ? "submit" : "button"}
                  onClick={aiChatQuery.trim() ? undefined : () => setShowVoiceScopeModal(true)}
                  disabled={askingAI}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                    aiChatQuery.trim()
                      ? "bg-gray-900 hover:bg-black text-white active:scale-95 shadow-xs"
                      : "bg-gray-900 hover:bg-black text-white hover:scale-105"
                  }`}
                  title={
                    aiChatQuery.trim()
                      ? isHi
                        ? "भेजें"
                        : "Send message"
                      : isHi
                      ? "Talk to your hive (Future Scope)"
                      : "Talk to your hive"
                  }
                >
                  {askingAI ? (
                    <Loader2 size={14} className="animate-spin text-white" />
                  ) : aiChatQuery.trim() ? (
                    <ArrowUp size={16} />
                  ) : (
                    <div className="flex items-center gap-[2px] h-3.5">
                      <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
                      <span className="w-[2px] h-3.5 bg-white rounded-full" />
                      <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
                    </div>
                  )}
                </button>
              </form>

              <p className="text-[10px] text-center text-gray-400 mt-2 font-medium">
                {isHi
                  ? "HoneyChain AI • हिंदी मोड सक्रिय • AES-256-GCM"
                  : "HoneyChain AI • English & Hinglish mode active • AES-256-GCM"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── 3. Sources & Context Future Plan Modal ───────────────────── */}
      {showVoiceScopeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white text-gray-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 relative animate-in zoom-in-95">
            <button
              type="button"
              onClick={() => setShowVoiceScopeModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0">
                <Radio size={24} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Future Scope (Phase 2)
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-1 tracking-tight">
                  Sources &amp; context
                </h3>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Bee Bot selected hive ki live telemetry aur encrypted chat history ke saath personalized advice deta hai. Is <b>Sources &amp; context</b> menu mein Phase 2 ke verified knowledge sources add honge—taaki AI sirf relevant, auditable context use kare.
            </p>

            <div className="space-y-2 bg-gray-50 p-3.5 rounded-2xl border border-gray-200 text-xs mb-5">
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Lab certificate PDFs, FSSAI reports &amp; inspection notes (RAG search)</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Per-hive sensor history, seasonal flora calendar &amp; treatment log context</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700 font-medium">
                <span className="text-emerald-600 font-bold">✓</span>
                <span>Source citations, confidence level &amp; beekeeper feedback loop for every advisory</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => setShowVoiceScopeModal(false)}
                className="flex-1 py-2.5 px-3 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer text-center"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVoiceScopeModal(false);
                  handleStartVoice();
                }}
                className="flex-1 py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Mic size={14} />
                <span>Use Mic</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── 4. Microphone Permission / Error Modal ──────────────────── */}
      {micErrorModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white text-gray-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-200 relative animate-in zoom-in-95">
            <button
              type="button"
              onClick={() => setMicErrorModal(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-900 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-600 shrink-0">
                <Mic size={24} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  {isHi ? "माइक्रोफ़ोन अनुमति" : "Microphone Access"}
                </span>
                <h3 className="text-lg font-black text-gray-900 mt-1 tracking-tight">
                  {isHi ? "माइक एक्सेस की आवश्यकता है" : "Microphone Permission Required"}
                </h3>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              {micErrorModal}
            </p>

            <div className="space-y-2 bg-amber-50/60 p-3.5 rounded-2xl border border-amber-200/80 text-xs mb-5 text-gray-700">
              <div className="font-bold text-amber-900 mb-1">
                {isHi ? "माइक कैसे चालू करें (3 सरल कदम):" : "How to enable microphone:"}
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-700">1.</span>
                <span>
                  {isHi
                    ? "ब्राउज़र के ऊपर एड्रेस बार (URL) में बाईं तरफ 'ताला (🔒)' या 'सेटिंग्स' आइकन पर क्लिक करें।"
                    : "Click the lock (🔒) or site settings icon on the left side of your browser address bar."}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-700">2.</span>
                <span>
                  {isHi
                    ? "'Microphone' विकल्प को खोजें और उसे 'Allow (अनुमति दें)' पर सेट करें।"
                    : "Find 'Microphone' in the permissions list and toggle it to 'Allow'."}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-700">3.</span>
                <span>
                  {isHi
                    ? "पेज को रीफ़्रेश (Refresh) करें और दोबारा माइक बटन दबाएं।"
                    : "Refresh this page and tap the mic button to start voice dictation."}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMicErrorModal(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all cursor-pointer text-center shadow-xs"
            >
              {isHi ? "समझ गया (Close)" : "Understood, Close"}
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
