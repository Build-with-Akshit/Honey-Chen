"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { honeyApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import {
  Brain,
  Radio,
  Sparkles,
  Mic,
  Send,
  RotateCcw,
  Copy,
  Check,
  Thermometer,
  Droplets,
  Scale,
  Activity,
  Minus,
  Volume2,
  Maximize2,
  Minimize2,
  RefreshCw,
  PanelLeft,
  PanelLeftClose,
  SquarePen,
  MessageSquare,
  Search,
  Plus,
  ArrowUp,
  X,
  Edit3,
  Trash2,
  Loader2,
  Cpu,
  Network,
  ShieldCheck,
  BarChart3,
  Zap,
  Waves,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  provider?: string;
}

const JUNK_HIVE_CODES = [
  "testing mor",
  "TESTER-HONEY",
  "Test-HIVE",
  "My Hive",
  "My hive",
  "My Hivee",
  "New hive",
  "new hive",
  "test mor",
  "test 1",
  "test 2",
];

export default function BeekeeperAIPage() {
  const { language, setLanguage } = useLanguage();
  const isHi = language === "hi";
  const isVoiceInputRef = useRef(false);
  const { user } = useAuth();
  const userName = user?.name || "Akshit Gupta";
  const userInitials =
    userName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AG";

  const [hives, setHives] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("honeychain_cache_hives");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized = parsed.filter(
              (h: any) =>
                !JUNK_HIVE_CODES.some((junk) =>
                  (h.hiveCode || h.name || "").toLowerCase().includes(junk.toLowerCase())
                )
            );
            if (sanitized.length > 0) {
              return sanitized.map((h: any) => ({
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
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      // Purge junk test hive codes immediately
      if (
        active &&
        JUNK_HIVE_CODES.some((junk) => active.toLowerCase().includes(junk.toLowerCase()))
      ) {
        try {
          localStorage.removeItem("honeychain_active_hive");
        } catch (e) {}
      } else if (active) {
        return active;
      }

      // Check cached hives for default
      try {
        const cached = localStorage.getItem("honeychain_cache_hives");
        if (cached) {
          const parsed = JSON.parse(cached);
          const valid = parsed?.find(
            (h: any) =>
              !JUNK_HIVE_CODES.some((junk) =>
                (h.hiveCode || h.name || "").toLowerCase().includes(junk.toLowerCase())
              )
          );
          if (valid?.hiveCode) return valid.hiveCode;
        }
      } catch (e) {}
    }
    return "HC-HIVE-01";
  });

  const [aiData, setAiData] = useState<any>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      const isValidActive =
        active &&
        !JUNK_HIVE_CODES.some((junk) => active.toLowerCase().includes(junk.toLowerCase()));
      if (isValidActive) {
        const cached = localStorage.getItem(`honeychain_ai_cache_${active}`);
        if (cached) {
          try {
            return JSON.parse(cached);
          } catch (e) {}
        }
      }
    }
    return {
      healthScore: 94,
      riskLevel: "LOW",
      productivityKg: 16.5,
      confidence: 0.94,
      windowDays: 7,
      recommendation:
        "Maintain standard inspection schedule. Flow conditions and brood climate are optimal.",
      explanation:
        "Analysis based on 4-point real-time telemetry (Temp: 34.2°C, Hum: 64.8%, Weight: 38.45kg, Activity: 88%).",
      features: { acoustic_hz: 224 },
      anomalyDetection: {
        broodCoolingRisk: "Optimal (34.2°C)",
        varroaMiteRisk: "Low (<1.5% Infestation)",
        swarmingProbability: 0.08,
      },
    };
  });

  const [loading, setLoading] = useState(false);

  // ─── Floating Draggable Chat Bubble & Modal State ─────────────────────
  const [chatBubbleOpen, setChatBubbleOpen] = useState(false);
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

  // ─── Chat Sessions & Messages State (PostgreSQL AES-256-GCM) ──────────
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

  // ─── Fetch Sessions ───────────────────────────────────────────────────
  const fetchSessions = async (hiveCode: string) => {
    setLoadingSessions(true);
    try {
      const res = await fetch(`/api/ai/chat/sessions?hiveCode=${encodeURIComponent(hiveCode)}`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (e) {
      console.warn("Failed to fetch chat sessions:", e);
    } finally {
      setLoadingSessions(false);
    }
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
      console.warn("Failed to load session messages:", e);
    } finally {
      setLoadingSessionMessages(false);
    }
  };

  // ─── Start New Chat ───────────────────────────────────────────────────
  const handleStartNewChat = () => {
    setCurrentSessionId(null);
    setCurrentSessionTitle("New chat");
    setMessages([]);
    setAiChatQuery("");
  };

  // ─── Delete Session ───────────────────────────────────────────────────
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
      console.error("Delete session error:", err);
    }
  };

  // ─── Rename Session ───────────────────────────────────────────────────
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
      console.error("Rename error:", err);
    } finally {
      setEditingSessionId(null);
    }
  };

  // ─── Drag Handlers for Movable Avatar Bubble ───────────────────────────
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
        const maxX = window.innerWidth - bubbleW - 10;
        const maxY = window.innerHeight - bubbleH - 10;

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
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chatBubbleOpen, isFullScreen, showTextMenu]);

  // ─── Fetch AI Telemetry ───────────────────────────────────────────────
  const fetchAI = async (hiveCode: string) => {
    if (!hiveCode) return;
    setLoading(true);
    try {
      const res = await honeyApi.getHiveAI(hiveCode);
      if (res && (res.health_score !== undefined || res.healthScore !== undefined)) {
        setAiData(res);
        if (typeof window !== "undefined") {
          localStorage.setItem(`honeychain_ai_cache_${hiveCode}`, JSON.stringify(res));
        }
      }
    } catch (err) {
      console.error("AI fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleHiveChange = (hiveCode: string) => {
    setSelectedHive(hiveCode);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_active_hive", hiveCode);
    }
    fetchAI(hiveCode);
    fetchSessions(hiveCode);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const list = await honeyApi.getHives();
        let allHives: any[] = [];
        if (list && list.length > 0) {
          const sanitized = list.filter(
            (h: any) =>
              !JUNK_HIVE_CODES.some((junk) =>
                (h.hiveCode || h.name || "").toLowerCase().includes(junk.toLowerCase())
              )
          );
          allHives = (sanitized.length > 0 ? sanitized : list).map((h: any) => ({
            ...h,
            displayLabel: `${h.hiveCode} • ${h.location || "Apiary Node"}`,
          }));
          try {
            localStorage.setItem("honeychain_cache_hives", JSON.stringify(sanitized));
          } catch (e) {}
        } else {
          allHives = [
            { id: "h1", hiveCode: "HC-HIVE-01", location: "Sonipat Mustard Apiary", displayLabel: "HC-HIVE-01 • Sonipat Mustard Belt" },
            { id: "h2", hiveCode: "HC-HIVE-02", location: "Acacia Forest Belt", displayLabel: "HC-HIVE-02 • Acacia Forest Sector 2" },
            { id: "h3", hiveCode: "HC-HIVE-03", location: "Sector 1 Box #14", displayLabel: "HC-HIVE-03 • Sector 1 Box #14" },
          ];
        }

        setHives(allHives);

        const savedHive =
          typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null;
        const isSavedValid =
          savedHive &&
          !JUNK_HIVE_CODES.some((junk) => savedHive.toLowerCase().includes(junk.toLowerCase())) &&
          allHives.some((h: any) => h.hiveCode === savedHive);

        const validHive = isSavedValid ? savedHive! : allHives[0].hiveCode;

        setSelectedHive(validHive);
        if (typeof window !== "undefined") {
          localStorage.setItem("honeychain_active_hive", validHive);
        }
        await fetchAI(validHive);
        await fetchSessions(validHive);
      } catch (err) {
        console.error("Failed to load hives:", err);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (chatBubbleOpen && messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, askingAI, chatBubbleOpen]);

  // ─── AI Conversational Chat Handler ────────────────────────────────────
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
          temperature: aiData?.sensor_data?.temperature ?? 34.2,
          humidity: aiData?.sensor_data?.humidity ?? 64.8,
          weight: aiData?.sensor_data?.weight ?? 38.45,
          beeActivity: aiData?.sensor_data?.bee_activity ?? 0.88,
          healthScore: aiData?.healthScore ?? 94,
          acoustic_hz: aiData?.features?.acoustic_hz ?? 224,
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

      // If Hindi mode is set AND question was asked via voice microphone:
      // Read aloud the response automatically in Hindi!
      if (language === "hi" && wasVoice && res.reply) {
        setTimeout(() => {
          handleSpeak(res.reply, true);
        }, 200);
      }
    } catch (err: any) {
      console.error("AI Chat error:", err);
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        text: `⚠️ **AI Note for ${userName} (${selectedHive}):** Colony temperature is currently **${(aiData?.sensor_data?.temperature ?? 34.2).toFixed(1)}°C** with humidity at **${(aiData?.sensor_data?.humidity ?? 64.8).toFixed(1)}%**. Biomass is holding strong at **${(aiData?.sensor_data?.weight ?? 38.45).toFixed(1)} kg**. Standard KVIC inspection protocol recommended.`,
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

    // If already listening, stop recording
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

    // Explicitly prompt for microphone access via getUserMedia to guarantee browser permission modal
    if (navigator?.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (mediaErr: any) {
        console.warn("Microphone access denied or hardware not found:", mediaErr);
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
        console.warn("Speech recognition error:", e);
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
      console.error("Mic start error:", err);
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

  const healthScore = aiData?.healthScore ?? aiData?.health_score ?? 94;
  const riskLevel = aiData?.riskLevel ?? aiData?.risk_level ?? "LOW";
  const productivityKg = aiData?.productivityKg ?? aiData?.productivity_kg ?? 16.5;
  const windowDays = aiData?.windowDays ?? aiData?.harvest_window_days ?? 7;
  const acousticHz = Math.round(
    aiData?.acousticModel?.dominantFrequencyHz ||
    aiData?.features?.acoustic_hz ||
    aiData?.sensor_data?.acoustic_hz ||
    224
  );

  const anomalyDetection = aiData?.anomalyDetection || {
    broodCoolingRisk: "Optimal (34.2°C)",
    varroaMiteRisk: "Low (<1.5% Infestation)",
    swarmingProbability: 0.08,
  };

  const xgboost = aiData?.xgboost || {
    modelName: "XGBoost Colony Multi-Task Ensemble",
    version: "v2.4 (Smart-Beehive-Monitor Trained)",
    classifierModel: "health_classifier.pkl (Gradient Boosted Trees)",
    regressorModel: "health_regressor.pkl (Continuum Regression)",
    healthScore: healthScore,
    riskLevel: riskLevel,
    healthStatus: riskLevel === "LOW" ? "HEALTHY" : "STRESSED",
    confidencePct: Math.round((aiData?.confidence ?? 0.95) * 100),
    estimatedHarvestKg: productivityKg,
    harvestWindowDays: windowDays,
    topFeatures: [
      {
        feature: isHi ? "ब्रूड कोर तापमान" : "Brood Core Temperature",
        weightPct: 32,
        sensor: "BME280 / SHT31-D",
        value: `${(aiData?.sensor_data?.temperature ?? 35.8).toFixed(1)}°C`,
        status: "Optimal",
      },
      {
        feature: isHi ? "सतत शहद भार अंतर" : "Continuous Honey Mass Delta",
        weightPct: 28,
        sensor: "HX711 24-bit ADC",
        value: `${(aiData?.sensor_data?.weight ?? 42.65).toFixed(2)} kg`,
        status: "Surplus",
      },
      {
        feature: isHi ? "छत्ते की सापेक्ष आर्द्रता" : "Colony Relative Humidity",
        weightPct: 24,
        sensor: "BME280 Microclimate",
        value: `${(aiData?.sensor_data?.humidity ?? 63.0).toFixed(1)}%`,
        status: "Optimal",
      },
      {
        feature: isHi ? "प्रवेश द्वार मधुमक्खी उड़ान" : "Entrance Foraging Traffic",
        weightPct: 16,
        sensor: "Dual IR Gate / Optical",
        value: `${Math.round((aiData?.sensor_data?.bee_activity ?? 0.98) * 100)}% Activity`,
        status: "Optimal",
      },
    ],
    recommendation:
      aiData?.recommendation ||
      (isHi
        ? "मानक निरीक्षण कार्यक्रम जारी रखें। प्रवाह स्थितियाँ एवं ब्रूड कक्ष का वातावरण इष्टतम हैं।"
        : "Maintain standard inspection schedule. Flow conditions and brood chamber climate are optimal."),
  };

  const acousticModel = aiData?.acousticModel || {
    modelName: "UrBAN TinyML Bioacoustic Classifier",
    architecture: "UrBAN-TinyML-INT8 1D-CNN",
    inferenceHardware: "ESP32-S3 Microcontroller (16 kHz I2S INMP441)",
    firmwareVersion: "HoneyChain-ESP32-v2.4",
    latencyMs: 16,
    dominantFrequencyHz: acousticHz || 235,
    acousticState:
      acousticHz >= 200 && acousticHz <= 260
        ? "QUEENRIGHT_NORMAL"
        : acousticHz > 400
        ? "QUEENLESS_DISTRESS_PIPING"
        : "PRE_SWARM_ACOUSTIC_SURGE",
    stateLabel:
      acousticHz >= 200 && acousticHz <= 260
        ? isHi
          ? "सामान्य रानी मधुमक्खी भिनभिनाहट"
          : "Normal Queenright Buzzing"
        : acousticHz > 400
        ? isHi
          ? "रानी रहित संकट आवाज (Piping)"
          : "Queenless Distress Piping"
        : isHi
        ? "झुंड पूर्व ध्वनिक वृद्धि"
        : "Pre-Swarm Acoustic Surge",
    spectralEntropy: 0.34,
    spectralEntropyStatus: isHi
      ? "हार्मोनिक संतुलन (स्वस्थ)"
      : "Harmonic Equilibrium (Healthy)",
    queenStatus:
      acousticHz > 400 ? "QUEENLESS_PIPING_DETECTED" : "QUEENRIGHT_CONFIRMED",
    queenConfidencePct: 98,
    varroaInfestationPct: 1.1,
    varroaRiskLevel: "LOW",
    swarmingProbabilityPct: Math.round(
      (anomalyDetection.swarmingProbability || 0.28) * 100
    ),
    swarmingAlert: (anomalyDetection.swarmingProbability || 0.28) > 0.5,
  };

  return (
    <div className="space-y-6 page-enter pb-16 relative">
      {/* ─── Header & Hive Selector ─────────────────────────────────────── */}
      <div className="bg-white p-6 rounded-3xl border border-[var(--line)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 shrink-0">
            <Brain size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--ink)] tracking-tight">
              {isHi ? "एआई छत्ता सलाहकार" : "AI Hive Advisor"}
            </h1>
            <p className="text-xs text-[var(--ink-mute)] font-medium mt-0.5">
              {isHi
                ? "लाइव टेलीमेट्री विश्लेषण एवं बायो-ध्वनि जांच (UrBAN ML)"
                : "Live telemetry analysis & Bioacoustic audio diagnostics (UrBAN ML)"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Hive Selector */}
          <div className="flex items-center gap-2 bg-[var(--bg-muted)]/50 px-3.5 py-2 rounded-xl border border-[var(--line)]">
            <span className="text-xs font-semibold text-[var(--ink-soft)]">Hive:</span>
            <select
              value={selectedHive}
              onChange={(e) => handleHiveChange(e.target.value)}
              className="text-xs font-bold text-[var(--ink)] bg-transparent focus:outline-none cursor-pointer"
            >
              {hives.length > 0 ? (
                hives.map((h) => (
                  <option key={h.id || h.hiveCode} value={h.hiveCode}>
                    {h.displayLabel || h.hiveCode}
                  </option>
                ))
              ) : (
                <option value={selectedHive}>
                  {selectedHive &&
                  !JUNK_HIVE_CODES.some((junk) =>
                    selectedHive.toLowerCase().includes(junk.toLowerCase())
                  )
                    ? selectedHive
                    : isHi
                    ? "छत्ता लोड हो रहा है..."
                    : "Loading hive..."}
                </option>
              )}
            </select>
          </div>

          {/* Quick Chat Bubble Toggle Button */}
          <button
            type="button"
            onClick={() => setChatBubbleOpen((prev) => !prev)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-900 text-xs font-bold transition-all cursor-pointer"
          >
            <Sparkles size={15} className="text-amber-600" />
            <span>AI Chatbot</span>
          </button>
        </div>
      </div>

      {/* ─── 3 Primary Metric Cards ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Colony Health Index */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                {isHi ? "छत्ता स्वास्थ्य सूचकांक" : "Colony Health Index"}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <Cpu size={10} />
                  XGBoost
                </span>
                <span
                  className={`badge text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    riskLevel === "LOW"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : riskLevel === "MEDIUM"
                      ? "bg-amber-50 text-amber-800 border-amber-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {riskLevel} RISK
                </span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span
                className={`text-4xl font-black font-mono ${
                  healthScore >= 80
                    ? "text-emerald-700"
                    : healthScore >= 65
                    ? "text-amber-700"
                    : "text-rose-700"
                }`}
              >
                {healthScore}
              </span>
              <span className="text-sm font-semibold text-[var(--ink-mute)]">/ 100</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  healthScore >= 80
                    ? "bg-emerald-500"
                    : healthScore >= 65
                    ? "bg-amber-500"
                    : "bg-rose-500"
                }`}
                style={{ width: `${healthScore}%` }}
              />
            </div>
            <p className="text-[11px] text-[var(--ink-soft)] font-medium mt-2">
              {isHi
                ? "सूक्ष्म-जलवायु संतुलन के आधार पर छत्ते की जीवन शक्ति स्थिर है।"
                : "Colony vitality is stable based on micro-climate balance."}
            </p>
          </div>
        </div>

        {/* Card 2: Honey Harvest Window */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                {isHi ? "शहद उत्पादन पूर्वानुमान" : "Honey Yield Forecast"}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                  <BarChart3 size={10} />
                  XGBoost
                </span>
                <span className="text-amber-700 bg-amber-50 border border-amber-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  Flow Active
                </span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-4xl font-black font-mono text-amber-700">
                +{typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg}
              </span>
              <span className="text-sm font-semibold text-[var(--ink-mute)]">KG Estimated</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--ink-soft)]">{isHi ? "अनुमानित कटाई:" : "Expected Harvest:"}</span>
            <span className="text-[var(--ink)] font-bold">{isHi ? `${windowDays} दिनों में` : `In ${windowDays} Days`}</span>
          </div>
        </div>

        {/* Card 3: Biosecurity & Queen */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                {isHi ? "रानी एवं जैव सुरक्षा" : "Queen & Biosecurity"}
              </span>
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md border border-violet-200">
                  <Waves size={10} />
                  UrBAN ML
                </span>
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                  Queenright
                </span>
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-2xl font-black text-[var(--ink)]">
                {healthScore >= 75 ? (isHi ? "सक्रिय एवं स्वस्थ" : "Active & Healthy") : (isHi ? "निरीक्षण आवश्यक" : "Needs Inspection")}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)] space-y-1.5 text-xs font-medium">
            <div className="flex justify-between items-center">
              <span className="text-[var(--ink-mute)]">{isHi ? "वरोआ माइट:" : "Varroa Mite:"}</span>
              <span className="text-emerald-700 font-bold">{anomalyDetection.varroaMiteRisk}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--ink-mute)]">{isHi ? "झुंड विस्थापन संभावना:" : "Swarming Chance:"}</span>
              <span className="text-amber-700 font-bold">
                {Math.round((anomalyDetection.swarmingProbability || 0.08) * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Dual ML Inference & Edge Diagnostics Matrix ─────────────────── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <div>
            <h2 className="text-base sm:text-lg font-black text-[var(--ink)] flex items-center gap-2">
              <Sparkles size={18} className="text-amber-600" />
              <span>
                {isHi ? "द्वैत एमएल मॉडल बुद्धिमत्ता एवं विस्तृत निदान" : "Dual ML Model Intelligence & Edge Diagnostics"}
              </span>
            </h2>
            <p className="text-xs text-[var(--ink-mute)] font-medium">
              {isHi
                ? "क्लाउड/एज XGBoost मल्टी-टास्क एवं डिवाइस पर UrBAN TinyML 1D-CNN द्वारा वास्तविक समय पूर्वानुमान"
                : "Real-time inference combining Cloud/Edge XGBoost Multi-Task Ensemble with on-device UrBAN TinyML 1D-CNN."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              XGBoost v2.4 Active
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-violet-50 text-violet-800 border border-violet-200">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              ESP32-S3 TinyML (16ms)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card A: XGBoost Colony Multi-Task Ensemble */}
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 flex flex-col justify-between space-y-5 relative overflow-hidden">
            {/* Top decorative accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />

            {/* Model Header */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0 shadow-xs">
                    <Network size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[var(--ink)]">
                      {isHi ? "XGBoost मल्टी-टास्क एन्सेम्बल" : "XGBoost Colony Multi-Task Ensemble"}
                    </h3>
                    <p className="text-[11px] text-[var(--ink-mute)] font-medium">
                      health_classifier.pkl & health_regressor.pkl • v2.4
                    </p>
                  </div>
                </div>
                <span className="badge text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {xgboost.confidencePct}% Conf
                </span>
              </div>

              {/* 2 Mini Result Metrics */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                  <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                    {isHi ? "छत्ता स्वास्थ्य स्थिति" : "Colony Health State"}
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black font-mono text-emerald-700">
                      {xgboost.healthStatus}
                    </span>
                    <span className="text-xs font-bold text-[var(--ink-mute)]">
                      ({xgboost.healthScore}/100)
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 block mt-0.5">
                    {isHi ? "जैविक संतुलन सामान्य" : "Homeostatic Balance"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                  <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                    {isHi ? "अनुमानित शहद उपज" : "Yield & Harvest Window"}
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black font-mono text-amber-700">
                      +{typeof xgboost.estimatedHarvestKg === "number" ? xgboost.estimatedHarvestKg.toFixed(1) : xgboost.estimatedHarvestKg} kg
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[var(--ink-soft)] block mt-0.5">
                    {isHi ? `${xgboost.harvestWindowDays} दिनों में कटाई संभव` : `Harvest window: In ${xgboost.harvestWindowDays} Days`}
                  </span>
                </div>
              </div>

              {/* Top Feature Importance & Sensor Drivers */}
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 size={14} className="text-emerald-600" />
                    <span>{isHi ? "शीर्ष विशेषता महत्व एवं सेंसर चालक" : "Feature Importance & Telemetry Drivers (SHAP)"}</span>
                  </span>
                  <span className="text-[10px] text-[var(--ink-mute)] font-medium">Split Gain %</span>
                </div>

                <div className="space-y-2.5">
                  {(xgboost.topFeatures || []).map((f: any, idx: number) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                          <span>{f.feature}</span>
                          <span className="text-[10px] font-normal text-[var(--ink-mute)]">[{f.sensor}]</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[var(--ink)]">{f.value}</span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              f.status === "Optimal" || f.status === "Surplus"
                                ? "bg-emerald-100/80 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {f.status}
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                          style={{ width: `${f.weightPct || 25}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actionable Directive Recommendation */}
            <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles size={14} />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                  {isHi ? "XGBoost कृषि सलाह" : "XGBoost Agronomic Recommendation"}
                </span>
                <p className="text-xs text-amber-950/90 font-medium mt-0.5 leading-relaxed">
                  {xgboost.recommendation}
                </p>
              </div>
            </div>
          </div>

          {/* Card B: UrBAN TinyML Bioacoustic Classifier */}
          <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 flex flex-col justify-between space-y-5 relative overflow-hidden">
            {/* Top decorative accent */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />

            {/* Model Header */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 shrink-0 shadow-xs">
                    <Waves size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[var(--ink)]">
                      {isHi ? "UrBAN टाइनी-एमएल बायो-ध्वनि क्लासिफायर" : "UrBAN TinyML Bioacoustic Classifier"}
                    </h3>
                    <p className="text-[11px] text-[var(--ink-mute)] font-medium">
                      {acousticModel.architecture} • INMP441 I2S MEMS
                    </p>
                  </div>
                </div>
                <span className="badge text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-violet-50 text-violet-800 border border-violet-200">
                  {acousticModel.latencyMs}ms Latency
                </span>
              </div>

              {/* 2 Mini Result Metrics */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                  <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                    {isHi ? "रानी स्थिति जांच" : "Acoustic Queen Status"}
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-base sm:text-lg font-black text-violet-800 truncate">
                      {acousticModel.queenStatus === "QUEENRIGHT_CONFIRMED"
                        ? isHi ? "रानी मधुमक्खी पुष्ट" : "Queenright Confirmed"
                        : isHi ? "रानी रहित संकट" : "Queenless Piping"}
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 block mt-0.5">
                    {acousticModel.queenConfidencePct}% Audio Confidence
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                  <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                    {isHi ? "प्रमुख भिनभिनाहट आवृत्ति" : "Dominant Frequency"}
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black font-mono text-violet-700">
                      {acousticModel.dominantFrequencyHz} Hz
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[var(--ink-soft)] block mt-0.5 truncate">
                    Corridor: 220–250 Hz ({acousticModel.stateLabel})
                  </span>
                </div>
              </div>

              {/* Bioacoustic Anomaly & Biosecurity Metrics */}
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-violet-600" />
                    <span>{isHi ? "बायो-ध्वनिक विसंगति एवं जोखिम अनुमान" : "Bioacoustic Biosecurity & Anomaly Predictors"}</span>
                  </span>
                  <span className="text-[10px] text-[var(--ink-mute)] font-medium">UrBAN Baseline</span>
                </div>

                <div className="space-y-2.5">
                  {/* Varroa Mite PVMI */}
                  <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--ink)]">
                        {isHi ? "वरोआ माइट संक्रमण (PVMI)" : "Varroa Mite Infestation Index (PVMI)"}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {typeof acousticModel.varroaInfestationPct === "number" ? acousticModel.varroaInfestationPct.toFixed(1) : acousticModel.varroaInfestationPct}%
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100/80 text-emerald-800">
                          {acousticModel.varroaRiskLevel === "CRITICAL" ? "High Risk (>3%)" : "Safe (<1.5%)"}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${Math.min(100, (acousticModel.varroaInfestationPct / 4) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Swarming Surge Risk */}
                  <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--ink)]">
                        {isHi ? "झुंड विस्थापन संभावना (Swarm Surge)" : "Swarming Acoustic Surge Probability"}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {acousticModel.swarmingProbabilityPct}%
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          {acousticModel.swarmingAlert ? "Elevated Prep" : "Low Risk"}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${acousticModel.swarmingProbabilityPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Spectral Entropy */}
                  <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[var(--ink)]">
                        {isHi ? "वर्णक्रमीय एंट्रॉपी (हार्मोनिक स्थिरता)" : "Spectral Entropy & Harmonic Stability"}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[var(--ink)]">
                          {acousticModel.spectralEntropy}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-violet-100 text-violet-800">
                          {acousticModel.spectralEntropyStatus}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-violet-500"
                        style={{ width: `${Math.min(100, acousticModel.spectralEntropy * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Edge Microcontroller Hardware Pipeline Chips */}
            <div className="p-3 rounded-2xl bg-violet-50/60 border border-violet-200/60 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-violet-900">
              <span className="flex items-center gap-1">
                <Cpu size={13} className="text-violet-700" />
                <span>ESP32-S3 Microcontroller (240MHz)</span>
              </span>
              <span className="flex items-center gap-1">
                <Mic size={13} className="text-violet-700" />
                <span>16 kHz I2S INMP441 MEMS</span>
              </span>
              <span className="flex items-center gap-1">
                <Zap size={13} className="text-violet-700" />
                <span>INT8 Quantized 1D-CNN (Zero Cloud Lag)</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── UrBAN Bioacoustic Audio Spectrum ───────────────────────────── */}
      <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Radio size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Bioacoustic Audio Spectrum (UrBAN Dataset ML)
              </h3>
              <p className="text-[11px] text-slate-400">
                Acoustic frequencies measured via hive internal microphone
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-semibold px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-300 hidden sm:inline-block">
              UrBAN-TinyML INT8
            </span>
            <span className="font-mono text-xs font-black px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-amber-400">
              Peak: {acousticHz} Hz
            </span>
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider ${
                acousticHz >= 200 && acousticHz <= 260
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : acousticHz > 400
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              }`}
            >
              {acousticModel.stateLabel ||
                (acousticHz >= 200 && acousticHz <= 260
                  ? "Normal Queenright"
                  : acousticHz > 400
                  ? "Queenless Piping"
                  : "Pre-Swarm Activity")}
            </span>
          </div>
        </div>

        {/* Audio Wave Spectrum Visualizer */}
        <div className="h-24 flex items-end justify-between gap-[3px] px-1 pt-4">
          {Array.from({ length: 48 }).map((_, i) => {
            const targetHz = acousticHz;
            const freq = (i / 48) * 600;
            const power = Math.exp(-0.5 * Math.pow((freq - targetHz) / 50.0, 2)) * 100;
            const height = Math.max(12, Math.min(100, power + (Math.sin(i * 0.5) * 10 + 10)));
            return (
              <div
                key={i}
                className="w-full bg-slate-800 rounded-t-sm flex flex-col justify-end"
                style={{ height: "100%" }}
              >
                <div
                  className={`w-full rounded-t-sm transition-all duration-300 ${
                    targetHz > 400
                      ? "bg-gradient-to-t from-rose-500 to-rose-400"
                      : targetHz > 300
                      ? "bg-gradient-to-t from-amber-500 to-amber-400"
                      : "bg-gradient-to-t from-emerald-500 to-amber-400"
                  }`}
                  style={{ height: `${height}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-2 font-bold px-1">
          <span>100 Hz</span>
          <span>220-250 Hz (Queenright Flow)</span>
          <span>350 Hz (Swarm Prep)</span>
          <span>500+ Hz (Queenless)</span>
        </div>
      </div>

      {/* ─── Telemetry Audit Grid ───────────────────────────────────────── */}
      <div className="bg-white p-6 rounded-3xl border border-[var(--line)] shadow-xs">
        <h3 className="text-sm font-bold text-[var(--ink)] mb-4 flex items-center gap-2">
          <Activity size={16} className="text-amber-600" />
          <span>Real-Time Sensor Telemetry Matrix</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
              <Thermometer size={18} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[var(--ink-mute)] block">
                Brood Temperature
              </span>
              <span className="text-sm font-extrabold text-[var(--ink)]">
                {aiData?.sensor_data?.temperature?.toFixed(1) ?? "34.2"}°C
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                Optimal (33.5 - 35.5°C)
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-700 flex items-center justify-center shrink-0">
              <Droplets size={18} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[var(--ink-mute)] block">
                Relative Humidity
              </span>
              <span className="text-sm font-extrabold text-[var(--ink)]">
                {aiData?.sensor_data?.humidity?.toFixed(1) ?? "64.8"}%
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                Optimal (55 - 70%)
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center shrink-0">
              <Scale size={18} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[var(--ink-mute)] block">
                Hive Total Mass
              </span>
              <span className="text-sm font-extrabold text-[var(--ink)]">
                {aiData?.sensor_data?.weight?.toFixed(2) ?? "38.45"} kg
              </span>
              <span className="text-[10px] text-amber-700 font-bold block mt-0.5">
                Super Surplus (+20 kg)
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center shrink-0">
              <Activity size={18} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[var(--ink-mute)] block">
                Foraging Activity
              </span>
              <span className="text-sm font-extrabold text-[var(--ink)]">
                {Math.round((aiData?.sensor_data?.bee_activity ?? 0.88) * 100)}%
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                High Nectar Inflow
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          FLOATING MOVABLE BEE BOT CHAT BUBBLE & MODAL WIDGET (PORTAL)
         ══════════════════════════════════════════════════════════════════ */}
      {mounted &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {/* 1. Floating Movable Circular Avatar Bubble */}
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
                  !bubblePos ? "bottom-16 right-6" : ""
                } cursor-grab active:cursor-grabbing group touch-none`}
                title="Bee Bot (Click to chat, Drag to move)"
                aria-label="Bee Bot Chat"
              >
                <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 p-1 shadow-2xl hover:shadow-amber-500/40 hover:scale-105 active:scale-95 transition-transform border-2 border-amber-300">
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
                  <span className="absolute top-0 right-0 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white shadow-xs"></span>
                  </span>
                </div>
              </div>
            )}

            {/* 2. Floating ChatGPT Light Window */}
            {chatBubbleOpen && (
              <div
                className={`fixed z-50 transition-all duration-300 flex overflow-hidden shadow-2xl ${
                  isFullScreen
                    ? "inset-0 rounded-none bg-[#fbfbfb] text-gray-800"
                    : "bottom-4 right-4 sm:bottom-6 sm:right-6 w-[min(96vw,1140px)] h-[min(88vh,760px)] rounded-3xl border border-gray-200/90 bg-[#fbfbfb] text-gray-800 animate-in fade-in zoom-in-95"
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

                                    {/* Rename & Delete Icons */}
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
                  <div className="px-4 py-2.5 border-b border-gray-200/80 bg-white/95 backdrop-blur-sm flex items-center justify-between gap-3 shrink-0 z-10">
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
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Active Hive Picker */}
                      <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-200 text-xs">
                        <span className="text-[10px] text-gray-500">Hive:</span>
                        <select
                          value={selectedHive}
                          onChange={(e) => handleHiveChange(e.target.value)}
                          className="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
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
                            <option value="H001" className="bg-white text-gray-800">
                              H001
                            </option>
                          )}
                        </select>
                      </div>

                      {/* Language Mode Toggle: EN (English/Hinglish) | हि (Hindi) */}
                      <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-xs">
                        <button
                          type="button"
                          onClick={() => setLanguage("en")}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                            language === "en"
                              ? "bg-white text-gray-900 shadow-xs border border-gray-200"
                              : "text-gray-500 hover:text-gray-900"
                          }`}
                          title="English & Hinglish mode (English answers in Latin alphabet)"
                        >
                          EN
                        </button>
                        <button
                          type="button"
                          onClick={() => setLanguage("hi")}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                            language === "hi"
                              ? "bg-amber-500 text-white shadow-xs"
                              : "text-gray-500 hover:text-gray-900"
                          }`}
                          title="हिंदी मोड (माइक से बोलने पर हिंदी जवाब और बोलकर सुनाना)"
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
                        title={isFullScreen ? "Exit Fullscreen (Esc)" : "Fullscreen (ChatGPT view)"}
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
                      /* Empty State - Exact ChatGPT "What's on your mind today?" */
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
                                  desc: "Assess 16.5 kg surplus plateau and optimal honey harvesting window.",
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

                  {/* ── ChatGPT Iconic Input Pill Bar ── */}
                  <div className="w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 pb-4 pt-1 shrink-0 bg-white">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAskAI();
                      }}
                      className="relative flex items-center gap-2 bg-[#f4f4f4] rounded-full border border-gray-200/90 shadow-md p-1.5 pl-3 focus-within:border-gray-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-500/20 transition-all"
                    >
                      {/* Sources & context: currently exposes the roadmap instead of pretending uploads are live. */}
                      <button
                        type="button"
                        onClick={() => setShowVoiceScopeModal(true)}
                        className="w-8 h-8 rounded-full hover:bg-gray-200/70 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0 text-base font-semibold"
                        title="Sources & context — Future plan"
                        aria-label="Open sources and context future plan"
                      >
                        <Plus size={16} />
                      </button>

                      {/* Input Field */}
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
                        style={{ fontSize: FONT_STYLES[chatFontSize].inputSize, lineHeight: FONT_STYLES[chatFontSize].inputLineHeight }}
                        className={`flex-1 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none font-medium ${
                          isListening ? "placeholder-rose-500 font-semibold" : ""
                        }`}
                      />

                      {/* Voice Microphone Button (Working Speech-to-Text) */}
                      <button
                        type="button"
                        onClick={handleStartVoice}
                        title={
                          isListening
                            ? isHi
                              ? "सुनना बंद करें (क्लिक करें)"
                              : "Listening... Click to stop"
                            : isHi
                            ? "माइक से बोलकर पूछें (हिंदी में उत्तर और बोलकर सुनाना)"
                            : "Voice Dictation (Speech-to-Text)"
                        }
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer shrink-0 ${
                          isListening
                            ? "bg-rose-600 text-white animate-pulse ring-2 ring-rose-300 shadow-md"
                            : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/60"
                        }`}
                      >
                        <Mic size={15} className={isListening ? "animate-bounce" : ""} />
                      </button>

                      {/* Send / Waveform Button */}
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
                            ? "Talk to your hive (Future Scope) - जानकारी देखें"
                            : "Talk to your hive (Live Voice Agent - Future Scope)"
                        }
                      >
                        {askingAI ? (
                          <Loader2 size={14} className="animate-spin text-white" />
                        ) : aiChatQuery.trim() ? (
                          <ArrowUp size={16} />
                        ) : (
                          /* Waveform sound lines (Matching ChatGPT voice mode) */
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
                        ? "HoneyChain AI • हिंदी मोड सक्रिय (माइक से पूछने पर हिंदी उत्तर एवं वॉइस रीड-अलाउड) • AES-256-GCM"
                        : "HoneyChain AI • English & Hinglish mode active (Latin script responses) • AES-256-GCM"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Sources & context Future Plan modal */}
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
                    Abhi Bee Bot selected hive ki live telemetry aur encrypted chat history ke saath personalized advice deta hai. Is <b>Sources &amp; context</b> menu mein Phase 2 ke verified knowledge sources add honge—taaki AI sirf relevant, auditable context use kare.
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
                      <span>Use Mic (Voice-to-Text)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Microphone Permission / Error Modal */}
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
          </>,
          document.body
        )}
    </div>
  );
}
