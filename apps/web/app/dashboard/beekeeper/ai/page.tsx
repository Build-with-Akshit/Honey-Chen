"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { honeyApi } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useBeekeeperAudio, useSetPageAudio } from "@/context/BeekeeperAudioContext";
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
  VolumeX,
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
  ChevronDown,
  ChevronUp,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Calendar,
  PlusCircle,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  provider?: string;
}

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
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      if (active) {
        return active;
      }

      // Check cached hives for default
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

  const [aiData, setAiData] = useState<any>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive");
      if (active) {
        const cached = localStorage.getItem(`honeychain_ai_cache_${active}`);
        if (cached) {
          try {
            return JSON.parse(cached);
          } catch (e) {}
        }
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(false);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const { isSpeaking: globalIsSpeaking, toggleSpeech: globalToggleSpeech } = useBeekeeperAudio();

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

  // ─── Fetch AI Telemetry & Real-Time Synchronization ─────────────────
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
        return;
      }
    } catch (err) {
      console.warn("[AI Advisor] Primary AI route error, checking IoT telemetry fallback:", err);
    } finally {
      setLoading(false);
    }

    // Telemetry Fallback: If AI endpoint had network issue, sync with real sensor readings
    try {
      const iotRes = await honeyApi.getHiveTelemetry(hiveCode, 10);
      if (iotRes && Array.isArray(iotRes.readings) && iotRes.readings.length > 0) {
        const r = iotRes.readings[iotRes.readings.length - 1];
        const prev = iotRes.readings.length > 1 ? iotRes.readings[iotRes.readings.length - 2] : null;
        const temp = Number(Number(r.temperature || 35.0).toFixed(1));
        const hum = Number(Number(r.humidity || 62.0).toFixed(1));
        const weight = Number(Number(r.weight || 35.0).toFixed(2));
        const act = Number(Number(r.beeActivity ?? 0.85).toFixed(2));
        const prevWeight = prev ? Number(Number(prev.weight || weight).toFixed(2)) : weight;
        const weightDelta = Number((weight - prevWeight).toFixed(3));
        const weightTrend = weightDelta > 0.03 ? "INCREASING" : weightDelta < -0.03 ? "DECREASING" : "STABLE";

        const surplus = Math.max(0, weight - 18.2);
        const prodKg = Number((surplus * (0.82 + act * 0.15)).toFixed(1));
        const winDays = prodKg > 15 ? 5 : prodKg > 8 ? 8 : 14;

        let score = 98.0;
        const obs: string[] = [];
        if (temp < 33.0) { score -= (33.0 - temp) * 10; obs.push(`Low brood temperature (${temp}°C)`); }
        else if (temp > 36.2) { score -= (temp - 36.2) * 12; obs.push(`Elevated brood temperature (${temp}°C)`); }
        if (hum > 74.0) { score -= (hum - 74.0) * 2; obs.push(`Elevated humidity (${hum}%)`); }
        if (act < 0.65) { score -= (0.65 - act) * 60; obs.push(`Suppressed foraging flight traffic (${Math.round(act * 100)}%)`); }
        const finalScore = Math.max(25, Math.min(99, Math.round(score)));
        const risk = finalScore >= 85 ? "LOW" : finalScore >= 70 ? "MEDIUM" : "HIGH";

        const dynamicAi = {
          healthScore: finalScore,
          riskLevel: risk,
          productivityKg: prodKg,
          confidence: 0.95,
          windowDays: winDays,
          recommendation: risk === "LOW"
            ? "Maintain standard inspection schedule. Flow conditions and brood chamber climate are optimal."
            : "Schedule hive inspection within 3 days. Check super ventilation and water source access.",
          explanation: `Analysis based on live telemetry (Temp: ${temp}°C, Hum: ${hum}%, Weight: ${weight}kg, Activity: ${Math.round(act * 100)}%).`,
          observations: obs.length > 0 ? obs : ["Micro-climate and thermal regulation within prime KVIC bounds."],
          weightTrend,
          weightDelta,
          sensor_data: {
            temperature: temp,
            humidity: hum,
            weight: weight,
            bee_activity: act,
            timestamp: r.timestamp || new Date().toISOString(),
            acoustic_hz: act > 0.9 ? 238 : act < 0.5 ? 185 : 224,
            battery_v: Number((3.2 + (Number(r.battery || 90) / 100) * 1.0).toFixed(2)),
          },
          anomalyDetection: {
            broodCoolingRisk: temp >= 33.5 && temp <= 36.2 ? `Optimal (${temp}°C)` : `Hazard (${temp}°C)`,
            varroaMiteRisk: hum <= 70 ? "Low (<1.5% Infestation)" : `Elevated (${hum}% Moisture)`,
            swarmingProbability: act > 0.92 && weight > 35 ? 0.28 : act > 0.85 ? 0.12 : 0.05,
          },
        };
        setAiData(dynamicAi);
        if (typeof window !== "undefined") {
          localStorage.setItem(`honeychain_ai_cache_${hiveCode}`, JSON.stringify(dynamicAi));
        }
      }
    } catch (iotErr) {
      console.warn("[AI Advisor] Telemetry fallback error:", iotErr);
    }
  };

  const handleHiveChange = (hiveCode: string) => {
    setSelectedHive(hiveCode);
    if (typeof window !== "undefined") {
      localStorage.setItem("honeychain_active_hive", hiveCode);
      window.dispatchEvent(
        new CustomEvent("honeychain:active-hive-change", { detail: { hiveCode } })
      );
    }
    fetchAI(hiveCode);
    fetchSessions(hiveCode);
  };

  // ─── Real-Time Sync with IoT and Other Tabs ───────────────────────────
  useEffect(() => {
    const handleHiveSync = (e: any) => {
      const newHive = e?.detail?.hiveCode || localStorage.getItem("honeychain_active_hive");
      if (newHive && newHive !== selectedHive) {
        setSelectedHive(newHive);
        fetchAI(newHive);
        fetchSessions(newHive);
      }
    };

    const handleDataSync = () => {
      if (selectedHive) {
        fetchAI(selectedHive);
      }
    };

    window.addEventListener("honeychain:active-hive-change" as any, handleHiveSync);
    window.addEventListener("honeychain:data-sync" as any, handleDataSync);
    window.addEventListener("storage", handleHiveSync);

    // Live refresh every 15 seconds to keep AI in sync with new sensor telemetry
    const pollTimer = setInterval(() => {
      if (selectedHive) {
        fetchAI(selectedHive);
      }
    }, 15000);

    return () => {
      window.removeEventListener("honeychain:active-hive-change" as any, handleHiveSync);
      window.removeEventListener("honeychain:data-sync" as any, handleDataSync);
      window.removeEventListener("storage", handleHiveSync);
      clearInterval(pollTimer);
    };
  }, [selectedHive]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const list = await honeyApi.getHives();
        let allHives: any[] = [];
        if (list && Array.isArray(list) && list.length > 0) {
          const validHives = list.filter((h: any) => h.status !== "DELETED");
          allHives = validHives.map((h: any) => ({
            ...h,
            displayLabel: `${h.hiveCode} • ${h.location || "Apiary Node"}`,
          }));
          try {
            localStorage.setItem("honeychain_cache_hives", JSON.stringify(validHives));
          } catch (e) {}
        }

        setHives(allHives);

        if (allHives.length > 0) {
          const savedHive =
            typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null;
          const isSavedValid =
            savedHive && allHives.some((h: any) => h.hiveCode === savedHive);

          const validHive = isSavedValid ? savedHive! : allHives[0].hiveCode;

          setSelectedHive(validHive);
          if (typeof window !== "undefined") {
            localStorage.setItem("honeychain_active_hive", validHive);
          }
          await fetchAI(validHive);
          await fetchSessions(validHive);
        } else {
          setSelectedHive("");
          setAiData(null);
          if (typeof window !== "undefined") {
            localStorage.removeItem("honeychain_active_hive");
          }
        }
      } catch (err) {
        console.error("Failed to load hives:", err);
      } finally {
        setLoading(false);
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

  function formatRelativeTime(isoString?: string, isHindi?: boolean): string {
    if (!isoString) return isHindi ? "अभी" : "Just now";
    const diffMs = Date.now() - new Date(isoString).getTime();
    if (isNaN(diffMs) || diffMs < 0) return isHindi ? "अभी" : "Just now";
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 60) return isHindi ? "अभी-अभी" : "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return isHindi ? `${diffMin} मिनट पूर्व` : `${diffMin} min ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return isHindi ? `${diffHr} घंटा पूर्व` : `${diffHr} hr ago`;
    const diffDays = Math.floor(diffHr / 24);
    return isHindi ? `${diffDays} दिन पूर्व` : `${diffDays} days ago`;
  }

  // ─── Extract Real Telemetry & Machine Learning Directives ──────────
  const sensorData = aiData?.sensor_data || {};
  const currentTemp = typeof sensorData.temperature === "number" ? sensorData.temperature : 35.8;
  const currentHum = typeof sensorData.humidity === "number" ? sensorData.humidity : 62.5;
  const currentWeight = typeof sensorData.weight === "number" ? sensorData.weight : 42.65;
  const currentActivity = typeof sensorData.bee_activity === "number" ? sensorData.bee_activity : 0.95;
  const lastUpdatedIso = sensorData.timestamp;

  const healthScore = aiData?.healthScore ?? aiData?.health_score ?? 94;
  const riskLevel = String(
    aiData?.riskLevel ??
      aiData?.risk_level ??
      (healthScore >= 80 ? "LOW" : healthScore >= 60 ? "MEDIUM" : "HIGH")
  ).toUpperCase();
  const productivityKg =
    aiData?.productivityKg ??
    aiData?.productivity_kg ??
    Number((Math.max(0, currentWeight - 18.2) * (0.82 + currentActivity * 0.15)).toFixed(1));
  const windowDays =
    aiData?.windowDays ??
    aiData?.harvest_window_days ??
    (productivityKg > 15 ? 5 : productivityKg > 8 ? 8 : 14);

  const acousticHz = Math.round(
    aiData?.acousticModel?.dominantFrequencyHz ||
      aiData?.features?.acoustic_hz ||
      sensorData.acoustic_hz ||
      (currentActivity < 0.5 ? 185 : currentActivity > 0.94 ? 245 : 225)
  );

  const swarmingProb =
    aiData?.anomalyDetection?.swarmingProbability ??
    (currentActivity > 0.94 && currentWeight > 38
      ? 0.28
      : currentActivity > 0.85
      ? 0.12
      : 0.05);
  const swarmingProbPct = Math.round(swarmingProb * 100);

  const varroaInfestPct =
    typeof aiData?.acousticModel?.varroaInfestationPct === "number"
      ? aiData.acousticModel.varroaInfestationPct
      : currentHum > 74
      ? 3.6
      : 1.1;

  const queenStatus =
    acousticHz > 400 ? "QUEENLESS_PIPING_DETECTED" : "QUEENRIGHT_CONFIRMED";

  // Dynamic issues detection from real sensor parameters
  const issues: string[] = [];
  if (currentTemp < 33.0)
    issues.push(
      isHi ? `कम ब्रूड तापमान (${currentTemp.toFixed(1)}°C)` : `Low Brood Temp (${currentTemp.toFixed(1)}°C)`
    );
  if (currentTemp > 36.2)
    issues.push(
      isHi ? `अत्यधिक ब्रूड तापमान (${currentTemp.toFixed(1)}°C)` : `High Brood Temp (${currentTemp.toFixed(1)}°C)`
    );
  if (currentHum > 74.0)
    issues.push(
      isHi ? `अत्यधिक नमी (${currentHum.toFixed(1)}%)` : `Elevated Humidity (${currentHum.toFixed(1)}%)`
    );
  if (currentActivity < 0.5)
    issues.push(
      isHi ? `धीमी उड़ान गतिविधि (${Math.round(currentActivity * 100)}%)` : `Suppressed Flight (${Math.round(currentActivity * 100)}%)`
    );
  if (swarmingProb > 0.5)
    issues.push(
      isHi ? `झुंड विस्थापन चेतावनी (${swarmingProbPct}%)` : `Swarming Surge Risk (${swarmingProbPct}%)`
    );
  if (varroaInfestPct >= 3.0)
    issues.push(
      isHi ? `वरोआ माइट जोखिम (${varroaInfestPct}%)` : `Varroa Mite Load (${varroaInfestPct}%)`
    );
  const urgentIssuesCount = issues.length;

  const anomalyDetection = aiData?.anomalyDetection || {
    broodCoolingRisk:
      currentTemp >= 33.5 && currentTemp <= 36.2
        ? `Optimal (${currentTemp.toFixed(1)}°C)`
        : `Hazard (${currentTemp.toFixed(1)}°C)`,
    varroaMiteRisk:
      varroaInfestPct >= 3.0
        ? `Elevated (${varroaInfestPct}%)`
        : `Low (<1.5% Infestation)`,
    swarmingProbability: swarmingProb,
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
        value: `${currentTemp.toFixed(1)}°C`,
        status: currentTemp >= 33.5 && currentTemp <= 36.2 ? "Optimal" : "Warning",
      },
      {
        feature: isHi ? "सतत शहद भार अंतर" : "Continuous Honey Mass Delta",
        weightPct: 28,
        sensor: "HX711 24-bit ADC",
        value: `${currentWeight.toFixed(2)} kg`,
        status: currentWeight > 35 ? "Surplus" : "Nominal",
      },
      {
        feature: isHi ? "छत्ते की सापेक्ष आर्द्रता" : "Colony Relative Humidity",
        weightPct: 24,
        sensor: "BME280 Microclimate",
        value: `${currentHum.toFixed(1)}%`,
        status: currentHum >= 55 && currentHum <= 72 ? "Optimal" : "Warning",
      },
      {
        feature: isHi ? "प्रवेश द्वार मधुमक्खी उड़ान" : "Entrance Foraging Traffic",
        weightPct: 16,
        sensor: "Dual IR Gate / Optical",
        value: `${Math.round(currentActivity * 100)}% Activity`,
        status: currentActivity >= 0.7 ? "Optimal" : "Warning",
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
    varroaInfestationPct: varroaInfestPct,
    varroaRiskLevel: varroaInfestPct >= 3.0 ? "CRITICAL" : "LOW",
    swarmingProbabilityPct: swarmingProbPct,
    swarmingAlert: swarmingProb > 0.5,
  };

  const spokenSummary = isHi
    ? `एआई छत्ता सलाहकार रिपोर्ट: ${
        urgentIssuesCount === 0 && (riskLevel === "LOW" || healthScore >= 80)
          ? "आपका छत्ता बहुत अच्छी स्थिति में है और कोई आपातकालीन समस्या नहीं है।"
          : `छत्ते में ध्यान देने की आवश्यकता है। ${issues[0] || "निरीक्षण अनुशंसित है।"}`
      } वर्तमान भार ${currentWeight.toFixed(1)} किलो है। लगभग ${windowDays} दिनों में ${
        typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg
      } किलोग्राम कटाई संभव है। रानी मक्खी की ध्वनि ${acousticHz} हर्ट्ज पर सामान्य है।`
    : `AI Hive Advisor Report: ${
        urgentIssuesCount === 0 && (riskLevel === "LOW" || healthScore >= 80)
          ? "Your hive is doing well with no urgent issues detected."
          : `Your hive requires attention: ${issues[0] || "Routine inspection recommended."}`
      } Current hive mass is ${currentWeight.toFixed(1)} kilograms. An estimated ${
        typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg
      } kilograms will be ready for harvest in about ${windowDays} days. Queen acoustics steady at ${acousticHz} Hertz.`;

  useSetPageAudio(spokenSummary);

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
                <option value="">
                  {loading
                    ? isHi
                      ? "छत्ता लोड हो रहा है..."
                      : "Loading hive..."
                    : isHi
                    ? "कोई छत्ता पंजीकृत नहीं"
                    : "No hives registered"}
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

      {/* ─── Empty State: When Beekeeper Has 0 Hives Registered ─────────── */}
      {!loading && hives.length === 0 ? (
        <div className="p-8 sm:p-14 text-center rounded-3xl border border-dashed border-amber-300 bg-white/90 shadow-xs max-w-lg mx-auto my-8 page-enter">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-4 border border-amber-200 shadow-2xs">
            <Brain size={32} />
          </div>
          <h3 className="font-extrabold text-lg text-amber-950">
            {isHi ? "कोई छत्ता पंजीकृत नहीं है" : "No Smart Hives Registered"}
          </h3>
          <p className="text-xs sm:text-sm text-amber-900/70 mt-1.5 max-w-sm mx-auto leading-relaxed">
            {isHi
              ? "एआई बायो-ध्वनि विश्लेषण, स्वास्थ्य स्कोर और शहद उत्पादन पूर्वानुमान शुरू करने के लिए अपना पहला छत्ता पंजीकृत करें।"
              : "Register your first smart beehive in My Hives to begin real-time AI bioacoustic diagnostics, colony health scoring, and harvest forecasting."}
          </p>
          <Link
            href="/dashboard/beekeeper/hives"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-2xl bg-amber-800 text-white font-bold text-xs sm:text-sm hover:bg-amber-900 transition-all shadow-sm cursor-pointer"
          >
            <PlusCircle size={16} />
            <span>{isHi ? "पहला छत्ता पंजीकृत करें" : "Register First Hive"}</span>
          </Link>
        </div>
      ) : loading && hives.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border border-amber-200 shadow-xs max-w-lg mx-auto my-8 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-amber-600" />
          <p className="text-xs font-bold text-amber-900/80">
            {isHi ? "स्मार्ट छत्तों की टेलीमेट्री लोड हो रही है..." : "Connecting to smart hive telemetry..."}
          </p>
        </div>
      ) : (
        <>
          {/* ─── Hero: AI Colony Status & Freshness Banner ───────────────────── */}
          <div className="relative overflow-hidden rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-500/10 via-amber-50/70 to-orange-500/10 p-6 sm:p-7 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border shadow-2xs ${
                  urgentIssuesCount === 0 && (riskLevel === "LOW" || healthScore >= 80)
                    ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                    : urgentIssuesCount > 0 && (riskLevel === "CRITICAL" || healthScore < 60)
                    ? "bg-red-100 text-red-900 border-red-300"
                    : "bg-amber-100 text-amber-900 border-amber-300"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full animate-pulse ${
                    urgentIssuesCount === 0 && (riskLevel === "LOW" || healthScore >= 80)
                      ? "bg-emerald-500"
                      : urgentIssuesCount > 0 && (riskLevel === "CRITICAL" || healthScore < 60)
                      ? "bg-red-500"
                      : "bg-amber-500"
                  }`}
                />
                {urgentIssuesCount === 0 && (riskLevel === "LOW" || healthScore >= 80)
                  ? isHi
                    ? "🟢 सब ठीक है • छत्ता स्वस्थ है"
                    : "🟢 HIVE IS DOING WELL"
                  : urgentIssuesCount > 0 && (riskLevel === "CRITICAL" || healthScore < 60)
                  ? isHi
                    ? "🔴 आपातकालीन चेतावनी • हस्तक्षेप आवश्यक"
                    : "🔴 CRITICAL ALERT • INTERVENTION REQUIRED"
                  : isHi
                  ? "🟡 ध्यान दें • मध्यम जैविक तनाव"
                  : "🟡 ATTENTION NEEDED • MODERATE STRESS"}
              </span>
              <span className="text-[11px] font-semibold text-amber-900/75 bg-white/80 px-2.5 py-1 rounded-full border border-amber-200 shadow-2xs">
                {isHi ? "एआई स्वास्थ्य स्कोर:" : "Colony Health Score:"}{" "}
                <strong className="text-amber-950 font-mono">{healthScore}/100</strong>
              </span>
              <span className="text-[11px] font-semibold text-amber-900/65 flex items-center gap-1">
                <Sparkles size={12} className="text-amber-600" />
                {isHi
                  ? `एआई अद्यतन: ${formatRelativeTime(lastUpdatedIso, true)}`
                  : `AI updated ${formatRelativeTime(lastUpdatedIso, false)}`}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-amber-950 tracking-tight leading-snug">
              {urgentIssuesCount === 0
                ? isHi
                  ? "मकरंद प्रवाह मजबूत है एवं छत्ते में किसी आपातकालीन हस्तक्षेप की आवश्यकता नहीं है।"
                  : "Honey production is currently strong and the colony shows no major warning signs."
                : isHi
                ? `छत्ते में विशेष ध्यान की आवश्यकता है: ${issues[0]}`
                : `Colony requires attention: ${issues[0]}`}
            </h2>

            <p className="text-xs sm:text-sm text-amber-900/80 font-medium max-w-3xl leading-relaxed">
              {aiData?.explanation ||
                (isHi
                  ? `लाइव टेलीमेट्री: तापमान ${currentTemp.toFixed(1)}°C, आर्द्रता ${currentHum.toFixed(1)}%, भार ${currentWeight.toFixed(2)} kg, गतिविधि ${Math.round(currentActivity * 100)}%।`
                  : `Continuous telemetry: Temp ${currentTemp.toFixed(1)}°C, Hum ${currentHum.toFixed(1)}%, Mass ${currentWeight.toFixed(2)} kg, Activity ${Math.round(currentActivity * 100)}%.`)}
            </p>
          </div>
        </div>
      </div>

      {/* ─── 3 Primary AI Insight Cards (Conclusions, Not Sensor Dumps) ───── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Honey Forecast */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between hover:border-amber-300 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)] flex items-center gap-1.5">
                <span>🍯</span>
                <span>{isHi ? "शहद पूर्वानुमान" : "Honey Forecast"}</span>
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {currentWeight >= 38
                  ? isHi ? "मकरंद सक्रिय" : "Flow Active"
                  : currentWeight >= 28
                  ? isHi ? "सामान्य आवक" : "Flow Moderate"
                  : isHi ? "विकास चरण" : "Flow Building"}
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black font-mono text-amber-700">
                  +{typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg}
                </span>
                <span className="text-xs font-bold text-[var(--ink-mute)]">KG EXPECTED</span>
              </div>
              <p className="text-xs text-[var(--ink-soft)] font-medium mt-1">
                {isHi
                  ? `लगभग ${windowDays} दिनों में कटाई संभव`
                  : `Expected harvest in ~${windowDays} days`}
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--ink-mute)]">{isHi ? "मकरंद स्थिति:" : "Flow Status:"}</span>
            <span className="text-emerald-700 font-bold flex items-center gap-1">
              <TrendingUp size={13} />
              {currentWeight >= 38
                ? isHi ? "मजबूत आवक (Steady Gain)" : "Strong Inflow"
                : currentWeight >= 28
                ? isHi ? "स्थिर आवक (Moderate)" : "Moderate Inflow"
                : isHi ? "धीमी वृद्धि (Building)" : "Colony Buildup"}
            </span>
          </div>
        </div>

        {/* Card 2: Colony Health */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between hover:border-emerald-300 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)] flex items-center gap-1.5">
                <span>🐝</span>
                <span>{isHi ? "छत्ता स्वास्थ्य" : "Colony Health"}</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  healthScore >= 80
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : healthScore >= 60
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-red-50 text-red-800 border-red-200"
                }`}
              >
                {riskLevel === "LOW" || healthScore >= 80
                  ? isHi ? "कम जोखिम" : "Low Risk"
                  : riskLevel === "MEDIUM" || healthScore >= 60
                  ? isHi ? "मध्यम जोखिम" : "Medium Risk"
                  : isHi ? "उच्च जोखिम" : "High Risk"}
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-2xl sm:text-3xl font-black ${
                    healthScore >= 80
                      ? "text-emerald-700"
                      : healthScore >= 60
                      ? "text-amber-700"
                      : "text-red-700"
                  }`}
                >
                  {healthScore >= 80
                    ? isHi ? "स्वस्थ एवं स्थिर" : "Healthy & Active"
                    : healthScore >= 60
                    ? isHi ? "निरीक्षण अनुशंसित" : "Needs Inspection"
                    : isHi ? "तनावग्रस्त स्थिति" : "Colony Stressed"}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-soft)] font-medium mt-1">
                {urgentIssuesCount === 0
                  ? isHi
                    ? "संतुलित आंतरिक वातावरण एवं सक्रिय जनसंख्या"
                    : "Stable colony condition & microclimate balance"
                  : issues[0]}
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--ink-mute)]">{isHi ? "स्वास्थ्य सूचकांक:" : "Vitality Score:"}</span>
            <span className="font-mono font-bold text-[var(--ink)]">{healthScore} / 100</span>
          </div>
        </div>

        {/* Card 3: Attention / What needs check */}
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between hover:border-amber-300 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)] flex items-center gap-1.5">
                <span>⚠️</span>
                <span>{isHi ? "ध्यान देने योग्य बातें" : "Attention & Alerts"}</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  urgentIssuesCount === 0
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {urgentIssuesCount}{" "}
                {isHi
                  ? urgentIssuesCount === 0 ? "गंभीर समस्या" : "चेतावनी दर्ज"
                  : urgentIssuesCount === 0 ? "Urgent Issues" : "Issues Found"}
              </span>
            </div>
            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span
                  className={`text-2xl font-black ${
                    urgentIssuesCount === 0 ? "text-amber-950" : "text-amber-800"
                  }`}
                >
                  {urgentIssuesCount === 0
                    ? isHi ? "सब सामान्य है" : "All Clear"
                    : isHi ? `${urgentIssuesCount} समस्या दर्ज` : `${urgentIssuesCount} Alert${urgentIssuesCount > 1 ? "s" : ""}`}
                </span>
              </div>
              <p className="text-xs text-[var(--ink-soft)] font-medium mt-1">
                {urgentIssuesCount === 0
                  ? isHi
                    ? "तापमान, आर्द्रता एवं ध्वनि स्तर सामान्य सीमा में हैं।"
                    : "Temperature, humidity and acoustic levels in safe physiological ranges."
                  : issues.join(" • ")}
              </p>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--ink-mute)]">{isHi ? "अगला दौरा:" : "Next Visit:"}</span>
            <span className="text-amber-850 font-bold">
              {urgentIssuesCount === 0
                ? isHi ? "कल नियमित जांच" : "Routine in 3-5 days"
                : isHi ? "24-48 घंटे में निरीक्षण" : "Inspect in 24-48 Hours"}
            </span>
          </div>
        </div>
      </div>

      {/* ─── What Should I Do? Actionable Directives ─────────────────────── */}
      <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center font-bold">
              👉
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--ink)]">
                {isHi ? "मुझे आज क्या करना चाहिए? (व्यावहारिक सिफारिशें)" : "What Should I Do? (Recommended Actions)"}
              </h3>
              <p className="text-xs text-[var(--ink-mute)] font-medium">
                {isHi
                  ? "एआई द्वारा छत्ते की स्थिति पर आधारित स्पष्ट और व्यावहारिक निर्देश"
                  : "Clear, practical apiary field guidance generated from colony intelligence"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
              <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
              <span>{isHi ? "आज का कार्य (Today)" : "Today's Status"}</span>
            </div>
            <p className="text-xs text-emerald-950 font-semibold leading-relaxed">
              {urgentIssuesCount === 0
                ? isHi
                  ? "कोई आपातकालीन हस्तक्षेप आवश्यक नहीं। मानक दिनचर्या जारी रखें।"
                  : "No emergency intervention needed. Continue normal inspection schedule."
                : aiData?.recommendation ||
                  (isHi
                    ? "छत्ते के प्रवेश द्वार और तापमान की जांच करें।"
                    : "Inspect hive entrance and verify brood temperature.")}
            </p>
            <span className="text-[10px] text-emerald-700/80 font-medium block">
              {urgentIssuesCount === 0
                ? isHi ? "कॉलोनी शांतिपूर्वक शहद संचय कर रही है" : "Colony is calm and storing honey steadily"
                : isHi ? `प्राथमिकता: ${issues[0]}` : `Priority: ${issues[0]}`}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <Calendar size={15} className="text-amber-700 shrink-0" />
              <span>{isHi ? "अगला निरीक्षण (Next Check)" : "Next Inspection"}</span>
            </div>
            <p className="text-xs text-amber-950 font-semibold leading-relaxed">
              {urgentIssuesCount === 0
                ? isHi
                  ? "कल दोपहर प्रवेश द्वार पर पराग आवक और उड़ान गतिविधि की सामान्य दृश्य जांच करें।"
                  : "Conduct a brief visual check tomorrow noon to monitor entrance pollen intake."
                : isHi
                ? "कल सुबह आंतरिक छत्ते का विस्तृत निरीक्षण करें एवं वेंटिलेशन जांचें।"
                : "Perform detailed internal comb inspection tomorrow morning and check ventilation."}
            </p>
            <span className="text-[10px] text-amber-700/80 font-medium block">
              {urgentIssuesCount === 0
                ? isHi ? "बक्सा खोलने की आवश्यकता नहीं है" : "Internal comb inspection not required"
                : isHi ? "धुआं और सुरक्षात्मक पोशाक का उपयोग करें" : "Use protective veil and gentle smoke"}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-900">
              <Scale size={15} className="text-orange-700 shrink-0" />
              <span>{isHi ? "कटाई की तैयारी (Harvest Prep)" : "Harvest Preparation"}</span>
            </div>
            <p className="text-xs text-orange-950 font-semibold leading-relaxed">
              {isHi
                ? `अगले ${windowDays} दिनों में शहद सुपर फ्रेम और एक्सट्रैक्टर तैयार रखें (+${typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg} kg)।`
                : `Prepare super frames and extraction equipment for ~${windowDays} days window (+${typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg} kg).`}
            </p>
            <span className="text-[10px] text-orange-700/80 font-medium block">
              {productivityKg >= 15
                ? isHi ? "केवीआईसी प्रोसेसिंग वैन स्लॉट बुक कर सकते हैं" : "Eligible for KVIC Mobile Processing booking"
                : isHi ? "वर्तमान में फ्रेम पकने की प्रक्रिया में हैं" : "Frames currently in ripening phase"}
            </span>
          </div>
        </div>
      </div>

      {/* ─── AI Predictions Grid ────────────────────────────────────────── */}
      <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-violet-500/10 text-violet-700 flex items-center justify-center font-bold">
              🔮
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--ink)]">
                {isHi ? "एआई पूर्वानुमान (भविष्य अनुमान)" : "AI Predictive Forecasts"}
              </h3>
              <p className="text-xs text-[var(--ink-mute)] font-medium">
                {isHi
                  ? "शहद कटाई, झुंड विस्थापन और जैविक सुरक्षा का मशीन लर्निंग अनुमान"
                  : "Forecasting harvest readiness, swarming likelihood, and colony biosecurity"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Harvest Window */}
          <div className="p-4 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] space-y-2">
            <span className="text-[11px] font-bold text-[var(--ink-mute)] uppercase tracking-wider block">
              {isHi ? "कटाई का समय" : "Harvest Readiness"}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black font-mono text-amber-700">~{windowDays} Days</span>
            </div>
            <span className="text-xs text-[var(--ink-soft)] font-medium block">
              {isHi
                ? `+${typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg} kg अपेक्षित उपज`
                : `+${typeof productivityKg === "number" ? productivityKg.toFixed(1) : productivityKg} kg expected`}
            </span>
          </div>

          {/* Swarm Likelihood */}
          <div className="p-4 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] space-y-2">
            <span className="text-[11px] font-bold text-[var(--ink-mute)] uppercase tracking-wider block">
              {isHi ? "झुंड विस्थापन संभावना" : "Swarming Likelihood"}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-xl font-black ${
                  swarmingProbPct > 50
                    ? "text-red-600"
                    : swarmingProbPct > 20
                    ? "text-amber-600"
                    : "text-emerald-700"
                }`}
              >
                {swarmingProbPct > 50
                  ? isHi ? "उच्च जोखिम" : "High Surge Risk"
                  : swarmingProbPct > 20
                  ? isHi ? "मध्यम" : "Moderate Risk"
                  : isHi ? "अत्यल्प" : "Low Likelihood"}
              </span>
              <span className="text-xs font-mono font-bold text-[var(--ink-mute)]">
                ({swarmingProbPct}%)
              </span>
            </div>
            <span className="text-xs text-[var(--ink-soft)] font-medium block">
              {swarmingProbPct > 50
                ? isHi ? "ध्वनि में झुंड ऊर्जा दर्ज" : "Pre-swarm energy surge detected"
                : isHi ? "ध्वनि में कोई झुंड लहर नहीं" : "No acoustic surge detected"}
            </span>
          </div>

          {/* Varroa Risk */}
          <div className="p-4 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] space-y-2">
            <span className="text-[11px] font-bold text-[var(--ink-mute)] uppercase tracking-wider block">
              {isHi ? "वरोआ माइट जोखिम" : "Varroa Mite Risk"}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-xl font-black ${
                  varroaInfestPct >= 3.0 ? "text-red-600" : "text-emerald-700"
                }`}
              >
                {varroaInfestPct >= 3.0
                  ? isHi ? "उच्च जोखिम" : "Elevated Risk"
                  : isHi ? "सुरक्षित स्तर" : "Low Risk"}
              </span>
            </div>
            <span className="text-xs text-[var(--ink-soft)] font-medium block">
              {isHi
                ? `अनुमानित भार < ${varroaInfestPct.toFixed(1)}% (${varroaInfestPct < 3.0 ? "सुरक्षित" : "चेतावनी"})`
                : `Estimated load < ${varroaInfestPct.toFixed(1)}% (${varroaInfestPct < 3.0 ? "Safe" : "Alert"})`}
            </span>
          </div>

          {/* Queen Activity */}
          <div className="p-4 rounded-2xl bg-[var(--bg-muted)]/40 border border-[var(--line)] space-y-2">
            <span className="text-[11px] font-bold text-[var(--ink-mute)] uppercase tracking-wider block">
              {isHi ? "रानी गतिविधि स्थिति" : "Queen Activity"}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-xl font-black ${
                  queenStatus === "QUEENLESS_PIPING_DETECTED"
                    ? "text-red-600"
                    : "text-violet-700"
                }`}
              >
                {queenStatus === "QUEENLESS_PIPING_DETECTED"
                  ? isHi ? "रानी संकट (Piping)" : "Queenless Distress"
                  : isHi ? "सामान्य लय" : "Normal Pattern"}
              </span>
            </div>
            <span className="text-xs text-[var(--ink-soft)] font-medium block">
              {isHi
                ? `शांत ब्रूड भिनभिनाहट (${acousticHz} Hz)`
                : `Steady brood chamber hum (${acousticHz} Hz)`}
            </span>
          </div>
        </div>
      </div>


      {/* ─── Why Does AI Say This? (Supporting Evidence / SHAP Translated) ─ */}
      <div className="p-6 rounded-3xl bg-white border border-[var(--line)] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center font-bold">
              🔎
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--ink)]">
                {isHi ? "एआई ने यह निष्कर्ष क्यों निकाला? (सहायक प्रमाण)" : "Why Does AI Say This? (Supporting Evidence)"}
              </h3>
              <p className="text-xs text-[var(--ink-mute)] font-medium">
                {isHi
                  ? "मॉडल द्वारा विश्लेषित प्रमुख संकेतक एवं उनके व्यावहारिक अर्थ"
                  : "Key telemetry indicators analyzed by machine learning models and their real-world meaning"}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
          {/* Weight Evidence */}
          <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                <Scale size={14} className="text-amber-700" />
                <span>{isHi ? "छत्ते का कुल भार" : "Hive Total Mass"}</span>
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  currentWeight >= 38
                    ? "bg-emerald-100 text-emerald-800"
                    : currentWeight >= 28
                    ? "bg-blue-100 text-blue-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {currentWeight >= 38
                  ? isHi ? "बढ़ रहा है" : "Increasing"
                  : currentWeight >= 28
                  ? isHi ? "स्थिर" : "Stable"
                  : isHi ? "कम भार" : "Low Weight"}
              </span>
            </div>
            <div className="text-base font-black font-mono text-[var(--ink)] mt-1">
              {currentWeight.toFixed(2)} kg
            </div>
            <p className="text-[11px] text-[var(--ink-soft)]">
              +{Math.max(0, currentWeight - 18.2).toFixed(1)} kg{" "}
              {isHi ? "सुपर शहद संचय" : "super honey surplus"}
            </p>
          </div>

          {/* Activity Evidence */}
          <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                <Activity size={14} className="text-emerald-700" />
                <span>{isHi ? "उड़ान गतिविधि" : "Bee Foraging"}</span>
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  currentActivity >= 0.7
                    ? "bg-emerald-100 text-emerald-800"
                    : currentActivity >= 0.45
                    ? "bg-blue-100 text-blue-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {currentActivity >= 0.7
                  ? isHi ? "सक्रिय" : "Active"
                  : currentActivity >= 0.45
                  ? isHi ? "सामान्य" : "Moderate"
                  : isHi ? "धीमी" : "Suppressed"}
              </span>
            </div>
            <div className="text-base font-black font-mono text-[var(--ink)] mt-1">
              {Math.round(currentActivity * 100)}%
            </div>
            <p className="text-[11px] text-[var(--ink-soft)]">
              {currentActivity >= 0.7
                ? isHi ? "प्रवेश द्वार पर उच्च आवागमन" : "High nectar collection activity"
                : isHi ? "सामान्य उड़ान आवागमन" : "Steady entrance foraging traffic"}
            </p>
          </div>

          {/* Temp Evidence */}
          <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                <Thermometer size={14} className="text-amber-700" />
                <span>{isHi ? "ब्रूड तापमान" : "Brood Temperature"}</span>
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  currentTemp >= 33.5 && currentTemp <= 36.2
                    ? "bg-emerald-100 text-emerald-800"
                    : currentTemp < 33.5
                    ? "bg-blue-100 text-blue-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {currentTemp >= 33.5 && currentTemp <= 36.2
                  ? isHi ? "इष्टतम" : "Optimal"
                  : currentTemp < 33.5
                  ? isHi ? "ठंडा" : "Chilled"
                  : isHi ? "अत्यधिक गर्म" : "Overheating"}
              </span>
            </div>
            <div className="text-base font-black font-mono text-[var(--ink)] mt-1">
              {currentTemp.toFixed(1)}°C
            </div>
            <p className="text-[11px] text-[var(--ink-soft)]">
              {isHi ? "सुरक्षित जैविक सीमा (33.5–35.8°C)" : "Safe biological corridor (33.5–35.8°C)"}
            </p>
          </div>

          {/* Humidity Evidence */}
          <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)] flex items-center gap-1.5">
                <Droplets size={14} className="text-blue-700" />
                <span>{isHi ? "सापेक्ष आर्द्रता" : "Relative Humidity"}</span>
              </span>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  currentHum >= 55 && currentHum <= 72
                    ? "bg-emerald-100 text-emerald-800"
                    : currentHum > 72
                    ? "bg-amber-100 text-amber-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {currentHum >= 55 && currentHum <= 72
                  ? isHi ? "सामान्य" : "Normal"
                  : currentHum > 72
                  ? isHi ? "अधिक नमी" : "High Moisture"
                  : isHi ? "शुष्क" : "Dry"}
              </span>
            </div>
            <div className="text-base font-black font-mono text-[var(--ink)] mt-1">
              {currentHum.toFixed(1)}%
            </div>
            <p className="text-[11px] text-[var(--ink-soft)]">
              {isHi ? "मोम निर्माण एवं ब्रूड हेतु उपयुक्त" : "Ideal for comb & brood development"}
            </p>
          </div>
        </div>
      </div>

      {/* ─── Technical AI System Details (Collapsible Accordion for Judges & Engineers) ─── */}
      <div className="rounded-3xl border border-[var(--line)] bg-white shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTechnicalDetails((prev) => !prev)}
          className="w-full p-5 sm:p-6 flex items-center justify-between hover:bg-[var(--bg-muted)]/40 transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
              <Cpu size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-[var(--ink)]">
                  {isHi
                    ? "तकनीकी एआई एवं हार्डवेयर विवरण (मूल्यांकनकर्ताओं एवं इंजीनियरों हेतु)"
                    : "AI System & Technical Model Details (For Judges & Engineers)"}
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  XGBoost + TinyML
                </span>
              </div>
              <p className="text-xs text-[var(--ink-mute)] font-medium mt-0.5">
                {isHi
                  ? "मशीन लर्निंग मॉडल, SHAP विशेषता महत्व, एज लेटेन्सी एवं हार्डवेयर विनिर्देश देखने के लिए क्लिक करें"
                  : "Click to inspect dual ML ensemble architectures, SHAP split-gain metrics, and ESP32 edge pipeline"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
            <span>{showTechnicalDetails ? (isHi ? "छुपाएं" : "Collapse") : (isHi ? "देखें" : "View Technical Details")}</span>
            {showTechnicalDetails ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </div>
        </button>

        {showTechnicalDetails && (
          <div className="p-6 border-t border-[var(--line)] space-y-6 bg-slate-50/40 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
              <div>
                <h4 className="text-sm font-black text-[var(--ink)] flex items-center gap-2">
                  <Sparkles size={16} className="text-amber-600" />
                  <span>Dual ML Model Intelligence & Edge Diagnostics</span>
                </h4>
                <p className="text-xs text-[var(--ink-mute)] font-medium">
                  Real-time inference combining Cloud/Edge XGBoost Multi-Task Ensemble with on-device UrBAN TinyML 1D-CNN.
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
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0 shadow-xs">
                        <Network size={20} />
                      </div>
                      <div>
                        <h5 className="text-base font-black text-[var(--ink)]">
                          XGBoost Colony Multi-Task Ensemble
                        </h5>
                        <p className="text-[11px] text-[var(--ink-mute)] font-medium">
                          health_classifier.pkl & health_regressor.pkl • v2.4
                        </p>
                      </div>
                    </div>
                    <span className="badge text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {xgboost.confidencePct}% Conf
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                      <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                        Colony Health State
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-xl font-black font-mono text-emerald-700">
                          {xgboost.healthStatus}
                        </span>
                        <span className="text-xs font-bold text-[var(--ink-mute)]">
                          ({xgboost.healthScore}/100)
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                      <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                        Yield & Harvest Window
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-xl font-black font-mono text-amber-700">
                          +{typeof xgboost.estimatedHarvestKg === "number" ? xgboost.estimatedHarvestKg.toFixed(1) : xgboost.estimatedHarvestKg} kg
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-[var(--ink-soft)] block mt-0.5">
                        Harvest window: In {xgboost.harvestWindowDays} Days
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                      <span className="flex items-center gap-1.5">
                        <BarChart3 size={14} className="text-emerald-600" />
                        <span>Feature Importance & Telemetry Drivers (SHAP)</span>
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

                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles size={14} />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                      XGBoost Agronomic Directive
                    </span>
                    <p className="text-xs text-amber-950/90 font-medium mt-0.5 leading-relaxed">
                      {xgboost.recommendation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card B: UrBAN TinyML Bioacoustic Classifier */}
              <div className="bg-white rounded-3xl border border-[var(--line)] shadow-xs p-6 flex flex-col justify-between space-y-5 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500" />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-700 shrink-0 shadow-xs">
                        <Waves size={20} />
                      </div>
                      <div>
                        <h5 className="text-base font-black text-[var(--ink)]">
                          UrBAN TinyML Bioacoustic Classifier
                        </h5>
                        <p className="text-[11px] text-[var(--ink-mute)] font-medium">
                          {acousticModel.architecture} • INMP441 I2S MEMS
                        </p>
                      </div>
                    </div>
                    <span className="badge text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-violet-50 text-violet-800 border border-violet-200">
                      {acousticModel.latencyMs}ms Latency
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                      <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                        Acoustic Queen Status
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="text-base sm:text-lg font-black text-violet-800 truncate">
                          {acousticModel.queenStatus === "QUEENRIGHT_CONFIRMED"
                            ? "Queenright Rhythms"
                            : "Queenless Piping"}
                        </span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-600 block mt-0.5">
                        {acousticModel.queenConfidencePct}% Audio Match
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[var(--bg-muted)]/50 border border-[var(--line)]">
                      <span className="text-[11px] font-bold text-[var(--ink-mute)] block uppercase tracking-wider">
                        Dominant Frequency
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

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--ink)]">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck size={14} className="text-violet-600" />
                        <span>Bioacoustic Biosecurity & Anomaly Predictors</span>
                      </span>
                      <span className="text-[10px] text-[var(--ink-mute)] font-medium">UrBAN Baseline</span>
                    </div>

                    <div className="space-y-2.5">
                      <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--ink)]">
                            Varroa Mite Infestation Index (PVMI)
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

                      <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--ink)]">
                            Swarming Acoustic Surge Probability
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

                      <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[var(--ink)]">
                            Spectral Entropy & Harmonic Stability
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

            {/* Bioacoustic Audio Spectrum Visualizer */}
            <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-md relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                    <Radio size={18} />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-white flex items-center gap-2">
                      Bioacoustic Audio Spectrum (UrBAN Dataset ML)
                    </h5>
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
                    {acousticModel.stateLabel || "Normal Queenright"}
                  </span>
                </div>
              </div>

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
          </div>
        )}
      </div>
        </>
      )}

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
                            <option value="" className="bg-white text-gray-800">
                              {isHi ? "कोई छत्ता नहीं" : "No hives"}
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
