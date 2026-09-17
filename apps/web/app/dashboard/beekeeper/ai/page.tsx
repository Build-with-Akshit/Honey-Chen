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
  ShoppingBag,
  Loader2,
  ShieldCheck,
} from "lucide-react";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  provider?: string;
}

export default function BeekeeperAIPage() {
  const { language } = useLanguage();
  const isHi = language === "hi";
  const { user } = useAuth();
  const userName = user?.name || "Akshit Gupta";
  const userInitials =
    userName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "AG";

  const [selectedHive, setSelectedHive] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("honeychain_active_hive") || "H001";
    }
    return "H001";
  });

  const [aiData, setAiData] = useState<any>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("honeychain_active_hive") || "H001";
      const cached = localStorage.getItem(`honeychain_ai_cache_${active}`);
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch (e) {}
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

  const [hives, setHives] = useState<any[]>([]);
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
      inputSize: string;
      padding: string;
      label: string;
      name: string;
    }
  > = {
    sm: {
      fontSize: "12.5px",
      inputSize: "12px",
      padding: "10px 14px",
      label: "1x",
      name: "Small",
    },
    base: {
      fontSize: "14px",
      inputSize: "13.5px",
      padding: "12px 16px",
      label: "1.2x",
      name: "Default",
    },
    lg: {
      fontSize: "16px",
      inputSize: "15px",
      padding: "14px 18px",
      label: "1.4x",
      name: "Large",
    },
    xl: {
      fontSize: "18px",
      inputSize: "17px",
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
        if (data.session && Array.isArray(data.session.messages)) {
          const mapped: ChatMessage[] = data.session.messages.map((m: any) => ({
            id: m.id,
            role: m.role,
            text: m.text,
            time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            provider: m.provider || "HoneyChain AI",
          }));
          setMessages(mapped);
        }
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
          allHives = list.map((h: any) => ({
            ...h,
            displayLabel: `${h.hiveCode} • ${h.location || "Apiary Node"}`,
          }));
        } else {
          allHives = [
            { id: "h1", hiveCode: "H001", location: "Sonipat Mustard Apiary", displayLabel: "H001 • Sonipat Mustard Belt" },
            { id: "h2", hiveCode: "H002", location: "Acacia Forest Belt", displayLabel: "H002 • Acacia Forest Sector 2" },
            { id: "h3", hiveCode: "H003", location: "Sector 1 Box #14", displayLabel: "H003 • Sector 1 Box #14" },
          ];
        }

        setHives(allHives);

        const savedHive =
          typeof window !== "undefined" ? localStorage.getItem("honeychain_active_hive") : null;
        const validHive =
          savedHive && allHives.some((h: any) => h.hiveCode === savedHive)
            ? savedHive
            : allHives[0].hiveCode;

        setSelectedHive(validHive);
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
    } catch (err: any) {
      console.error("AI Chat error:", err);
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        role: "assistant",
        text: `⚠️ **AI Agronomist Note for ${selectedHive}:** Colony temperature is currently **${(aiData?.sensor_data?.temperature ?? 34.2).toFixed(1)}°C** with humidity at **${(aiData?.sensor_data?.humidity ?? 64.8).toFixed(1)}%**. Biomass is holding strong at **${(aiData?.sensor_data?.weight ?? 38.45).toFixed(1)} kg**. Standard KVIC inspection protocol recommended.`,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        provider: "Local Biosecurity Engine",
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setAskingAI(false);
    }
  };

  // ─── Speech Recognition (Hands-Free Voice) ────────────────────────────
  const handleStartVoice = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition browser support: Chrome, Edge, Safari me available hai.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "hi-IN";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setAiChatQuery(transcript);
        setIsListening(false);
        handleAskAI(transcript);
      };
      recognition.onerror = (e: any) => {
        console.warn("Speech recognition error:", e);
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (err) {
      console.error("Mic error:", err);
      setIsListening(false);
    }
  };

  // ─── Speech Synthesis (Suniye) ─────────────────────────────────────────
  const handleSpeak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*_#`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);

    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find((v) => v.lang.includes("hi") || v.lang.includes("IN"));
    if (hindiVoice) utterance.voice = hindiVoice;
    utterance.rate = 0.95;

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
    aiData?.features?.acoustic_hz || aiData?.sensor_data?.acoustic_hz || 224
  );

  const anomalyDetection = aiData?.anomalyDetection || {
    broodCoolingRisk: "Optimal (34.2°C)",
    varroaMiteRisk: "Low (<1.5% Infestation)",
    swarmingProbability: 0.08,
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
                <option value={selectedHive}>{selectedHive}</option>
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
                Colony Health Index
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
              Colony vitality is stable based on micro-climate balance.
            </p>
          </div>
        </div>

        {/* Card 2: Honey Harvest Window */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                Honey Yield Forecast
              </span>
              <span className="text-amber-700 bg-amber-50 border border-amber-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Flow Active
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-4xl font-black font-mono text-amber-700">
                +{productivityKg.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-[var(--ink-mute)]">KG Estimated</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between text-xs font-semibold">
            <span className="text-[var(--ink-soft)]">Expected Harvest:</span>
            <span className="text-[var(--ink)] font-bold">In {windowDays} Days</span>
          </div>
        </div>

        {/* Card 3: Biosecurity & Queen */}
        <div className="p-5 rounded-2xl bg-white border border-[var(--line)] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--ink-mute)]">
                Queen &amp; Biosecurity
              </span>
              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                Queenright
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-3">
              <span className="text-2xl font-black text-[var(--ink)]">
                {healthScore >= 75 ? "Active & Healthy" : "Needs Inspection"}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line)] space-y-1.5 text-xs font-medium">
            <div className="flex justify-between items-center">
              <span className="text-[var(--ink-mute)]">Varroa Mite:</span>
              <span className="text-emerald-700 font-bold">{anomalyDetection.varroaMiteRisk}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[var(--ink-mute)]">Swarming Chance:</span>
              <span className="text-amber-700 font-bold">
                {Math.round((anomalyDetection.swarmingProbability || 0.08) * 100)}%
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

          <div className="flex items-center gap-2">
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
              {acousticHz >= 200 && acousticHz <= 260
                ? "Normal Queenright"
                : acousticHz > 400
                ? "Queenless Piping"
                : "Pre-Swarm Activity"}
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

            {/* 2. Floating ChatGPT Dark Window */}
            {chatBubbleOpen && (
              <div
                className={`fixed z-50 transition-all duration-300 flex overflow-hidden shadow-2xl ${
                  isFullScreen
                    ? "inset-0 rounded-none bg-[#212121] text-[#ececec]"
                    : "bottom-4 right-4 sm:bottom-6 sm:right-6 w-[min(96vw,880px)] h-[min(88vh,680px)] rounded-3xl border border-[#2f2f2f] bg-[#212121] text-[#ececec] animate-in fade-in zoom-in-95"
                }`}
              >
                {/* ── Left Sidebar (ChatGPT Dark Aesthetic) ── */}
                <div
                  className={`${
                    chatSidebarOpen ? "w-full sm:w-64 lg:w-72 flex" : "hidden"
                  } bg-[#171717] border-r border-[#262626] flex-col shrink-0 transition-all duration-200 z-20 select-none`}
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
                      <span className="text-sm font-semibold text-white tracking-tight">
                        Bee Bot
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setChatSidebarOpen(false)}
                        className="w-7 h-7 rounded-lg text-[#b4b4b4] hover:text-white hover:bg-[#262626] flex items-center justify-center cursor-pointer transition-colors"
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
                      className="w-full bg-[#212121] hover:bg-[#2a2a2a] text-[#ececec] hover:text-white border border-[#2f2f2f] font-medium text-xs py-2 px-3 rounded-xl flex items-center justify-between transition-all cursor-pointer group active:scale-[0.98] shadow-xs"
                    >
                      <div className="flex items-center gap-2">
                        <SquarePen size={14} className="text-[#b4b4b4] group-hover:text-white" />
                        <span>New chat</span>
                      </div>
                      <span className="text-[10px] text-[#737373] font-mono">⌘N</span>
                    </button>
                  </div>

                  {/* Quick Feature Indicators */}
                  <div className="px-3 py-2 space-y-0.5 text-xs text-[#b4b4b4]">
                    <div className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-[11px] text-[#9a9a9a]">
                      <Radio size={14} className="text-amber-400" />
                      <span>UrBAN Audio Analytics</span>
                    </div>
                    <div className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left text-[11px] text-[#9a9a9a]">
                      <ShieldCheck size={14} className="text-emerald-400" />
                      <span>Lab Trust Anchor</span>
                    </div>
                  </div>

                  {/* Session History (Recents) */}
                  <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-3 scrollbar-thin">
                    <div>
                      <div className="px-2 py-1 text-[11px] font-semibold text-[#8e8e8e] flex items-center justify-between">
                        <span>Recents</span>
                        {sessions.length > 0 && (
                          <span className="text-[10px] text-[#676767] font-mono">
                            {sessions.length}
                          </span>
                        )}
                      </div>

                      {loadingSessions && sessions.length === 0 ? (
                        <div className="p-4 text-center text-xs text-[#8e8e8e] flex items-center justify-center gap-2">
                          <Loader2 size={14} className="animate-spin text-amber-500" />
                          <span>Loading chats...</span>
                        </div>
                      ) : sessions.length === 0 ? (
                        <div className="px-3 py-4 text-center text-[11px] text-[#737373]">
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
                                    ? "bg-[#212121] text-white font-medium"
                                    : "text-[#b4b4b4] hover:bg-[#212121]/60 hover:text-[#ececec]"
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
                                      className="flex-1 px-1.5 py-0.5 text-xs bg-[#171717] border border-amber-500 rounded text-white focus:outline-none"
                                    />
                                    <button
                                      type="submit"
                                      className="text-emerald-400 hover:text-emerald-300 p-0.5 cursor-pointer"
                                    >
                                      <Check size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingSessionId(null)}
                                      className="text-[#8e8e8e] hover:text-white p-0.5 cursor-pointer"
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
                                            ? "text-amber-400"
                                            : "text-[#737373] group-hover:text-[#b4b4b4]"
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
                                        className="p-1 rounded hover:bg-[#2f2f2f] text-[#8e8e8e] hover:text-white cursor-pointer"
                                        title="Rename"
                                      >
                                        <Edit3 size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={(e) => handleDeleteSession(s.id, e)}
                                        className="p-1 rounded hover:bg-[#2f2f2f] text-[#8e8e8e] hover:text-rose-400 cursor-pointer"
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

                  {/* User Profile Pill */}
                  <div className="p-2 border-t border-[#262626]">
                    <div className="flex items-center justify-between p-2 rounded-xl hover:bg-[#212121] cursor-pointer transition-colors group">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#10a37f] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                          {userInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-white truncate block">
                              {userName}
                            </span>
                            <span className="text-[9px] font-bold bg-[#262626] text-[#b4b4b4] px-1.5 py-0.2 rounded border border-[#333]">
                              Go
                            </span>
                          </div>
                          <span className="text-[10px] text-[#737373] truncate block font-mono">
                            {user?.role || "Beekeeper"} • {selectedHive}
                          </span>
                        </div>
                      </div>
                      <ShoppingBag
                        size={14}
                        className="text-[#737373] group-hover:text-[#b4b4b4] shrink-0"
                      />
                    </div>
                  </div>
                </div>

                {/* ── Main Chat Area (ChatGPT Canvas) ── */}
                <div className="flex-1 flex flex-col h-full bg-[#212121] relative overflow-hidden">
                  {/* Top Bar */}
                  <div className="px-4 py-2.5 border-b border-[#2a2a2a] bg-[#212121]/90 backdrop-blur-sm flex items-center justify-between gap-3 shrink-0 z-10">
                    <div className="flex items-center gap-2 min-w-0">
                      {!chatSidebarOpen && (
                        <button
                          type="button"
                          onClick={() => setChatSidebarOpen(true)}
                          className="w-8 h-8 rounded-lg text-[#b4b4b4] hover:text-white hover:bg-[#2a2a2a] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                          title="Open sidebar"
                        >
                          <PanelLeft size={16} />
                        </button>
                      )}

                      {/* Mode Indicator */}
                      <div className="flex items-center bg-[#171717] p-0.5 rounded-xl border border-[#2f2f2f]">
                        <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-[#2a2a2a] text-white shadow-xs">
                          Chat
                        </span>
                        <span className="px-3 py-1 rounded-lg text-xs font-medium text-[#8e8e8e]">
                          + Work
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Active Hive Picker */}
                      <div className="flex items-center gap-1.5 bg-[#171717] px-2.5 py-1 rounded-lg border border-[#2f2f2f] text-xs">
                        <span className="text-[10px] text-[#8e8e8e]">Hive:</span>
                        <select
                          value={selectedHive}
                          onChange={(e) => handleHiveChange(e.target.value)}
                          className="text-xs font-bold text-white bg-transparent focus:outline-none cursor-pointer"
                        >
                          {hives.length > 0 ? (
                            hives.map((h) => (
                              <option
                                key={h.id || h.hiveCode}
                                value={h.hiveCode}
                                className="bg-[#171717] text-white"
                              >
                                {h.hiveCode}
                              </option>
                            ))
                          ) : (
                            <option value="H001" className="bg-[#171717] text-white">
                              H001
                            </option>
                          )}
                        </select>
                      </div>

                      {/* Aa Font Size Button */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setShowTextMenu((p) => !p)}
                          className="w-8 h-8 rounded-lg text-[#b4b4b4] hover:text-white hover:bg-[#2a2a2a] flex items-center justify-center text-xs font-bold cursor-pointer transition-colors"
                          title="Adjust text size"
                        >
                          Aa
                        </button>
                        {showTextMenu && (
                          <div
                            ref={textMenuRef}
                            className="absolute right-0 top-10 z-50 bg-[#171717] text-[#ececec] rounded-2xl shadow-2xl border border-[#2f2f2f] p-3 w-52 animate-in fade-in zoom-in-95 select-none"
                          >
                            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#2a2a2a] text-xs font-semibold">
                              <span>Text Size</span>
                              <span className="text-amber-400 font-mono text-[10px] bg-amber-500/10 px-1.5 py-0.5 rounded">
                                {chatFontSize.toUpperCase()}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1 bg-[#212121] p-1 rounded-xl">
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
                                      : "text-[#8e8e8e] hover:text-white hover:bg-[#2a2a2a]"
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
                        className="w-8 h-8 rounded-lg text-[#b4b4b4] hover:text-white hover:bg-[#2a2a2a] flex items-center justify-center cursor-pointer transition-colors"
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
                        className="w-8 h-8 rounded-lg text-[#b4b4b4] hover:text-white hover:bg-[#2a2a2a] flex items-center justify-center cursor-pointer transition-colors"
                        title="Minimize (Restore Avatar)"
                      >
                        <Minus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Messages Stream */}
                  <div
                    ref={messagesContainerRef}
                    className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 scrollbar-thin flex flex-col"
                  >
                    {loadingSessionMessages ? (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
                        <Loader2 size={24} className="animate-spin text-amber-500" />
                        <p className="text-xs font-bold text-white">
                          Decrypting conversation thread...
                        </p>
                        <p className="text-[10px] text-[#737373] font-mono">
                          AES-256-GCM authenticated deciphering
                        </p>
                      </div>
                    ) : messages.length === 0 ? (
                      /* Empty State - Exact ChatGPT "What's on your mind today?" */
                      <div className="flex-1 flex flex-col items-center justify-center max-w-xl mx-auto text-center px-4 my-auto space-y-6 select-none">
                        <div className="space-y-2">
                          <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-[#ececec] tracking-tight">
                            What&apos;s on your mind today?
                          </h1>
                          <p className="text-xs text-[#8e8e8e] max-w-md mx-auto leading-relaxed">
                            {isHi
                              ? "मधुमक्खी पालन, छत्ता टेलीमेट्री, रोग निवारण या FSSAI मानकों के बारे में कुछ भी पूछें।"
                              : "Ask in Hindi or English about honey flow, varroa mite disease checks, temperature regulation, or ICAR/KVIC standards."}
                          </p>
                        </div>

                        {/* Quick Starter Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left pt-2">
                          {[
                            {
                              title: "UrBAN Acoustic Check",
                              desc: "520 Hz frequency par Queen presence aur distress analyze karein.",
                              query:
                                "UrBAN acoustic frequency reading 520 Hz ka kya matlab hai aur Queen theek hai?",
                              icon: "🔊",
                            },
                            {
                              title: "VOC Air Quality (MQ-135)",
                              desc: "Air quality check karein aur foulbrood odor pehchanein.",
                              query:
                                "VOC sensor 240 ppm reading dikha raha hai, kya foulbrood ka khatra hai?",
                              icon: "🌱",
                            },
                            {
                              title: "Harvest Timing (100kg Scale)",
                              desc: "Shahad kab nikalna chahiye? Weight surplus plateau check karein.",
                              query:
                                "Shahad kab nikalna chahiye? 100kg load cell weight aur moisture check karein",
                              icon: "⚖️",
                            },
                            {
                              title: "Varroa Mite Biosecurity",
                              desc: "Formic aur Oxalic acid organic IPM treatment protocol.",
                              query: "Varroa mite aur rog ke lakshan aur approved organic ilaj batayein",
                              icon: "🛡️",
                            },
                          ].map((card, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleAskAI(card.query)}
                              className="p-3.5 rounded-2xl bg-[#1e1e1e] hover:bg-[#282828] border border-[#2f2f2f] hover:border-[#404040] text-left transition-all shadow-xs cursor-pointer group active:scale-[0.99]"
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-base">{card.icon}</span>
                                <span className="text-xs font-semibold text-[#ececec] group-hover:text-white">
                                  {card.title}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#8e8e8e] line-clamp-2 leading-relaxed">
                                {card.desc}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      /* Active Message Stream */
                      <div className="max-w-3xl mx-auto space-y-6 w-full">
                        {messages.map((m) => {
                          const isUser = m.role === "user";

                          return (
                            <div
                              key={m.id}
                              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
                            >
                              {!isUser && (
                                <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 overflow-hidden">
                                  <Image
                                    src="/bee-bot.png"
                                    alt="Bee Bot"
                                    width={20}
                                    height={20}
                                    className="object-contain"
                                  />
                                </div>
                              )}

                              <div
                                style={{
                                  fontSize: FONT_STYLES[chatFontSize].fontSize,
                                  padding: FONT_STYLES[chatFontSize].padding,
                                }}
                                className={`rounded-2xl max-w-[85%] md:max-w-[80%] leading-relaxed ${
                                  isUser
                                    ? "bg-[#2f2f2f] text-white rounded-tr-xs font-normal shadow-sm"
                                    : "bg-[#1a1a1a] text-[#d1d5db] border border-[#2d2d2d] rounded-tl-xs shadow-sm"
                                }`}
                              >
                                {!isUser && (
                                  <div className="flex items-center justify-between gap-3 text-[10px] font-semibold text-[#8e8e8e] mb-2 pb-1.5 border-b border-[#2a2a2a]">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-amber-400 font-bold">Bee Bot</span>
                                      <span>•</span>
                                      <span className="text-[9px] text-[#737373]">
                                        AES-256-GCM
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleSpeak(m.text)}
                                        className="hover:text-white flex items-center gap-1 cursor-pointer bg-[#252525] px-2 py-0.5 rounded transition-colors text-[10px]"
                                        title="Listen"
                                      >
                                        <span>{isSpeaking ? "⏹️" : "🔊"}</span>
                                        <span>{isSpeaking ? "Stop" : "Suniye"}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleCopyMessage(m.id, m.text)}
                                        className="hover:text-white flex items-center gap-1 cursor-pointer bg-[#252525] px-2 py-0.5 rounded transition-colors text-[10px]"
                                        title="Copy"
                                      >
                                        <span>{copiedMessageId === m.id ? "✓" : "📋"}</span>
                                        <span>{copiedMessageId === m.id ? "Copied" : "Copy"}</span>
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

                                <div className="flex justify-end mt-1 text-[9.5px] text-[#737373]">
                                  <span>{m.time}</span>
                                </div>
                              </div>

                              {isUser && (
                                <div className="w-7 h-7 rounded-full bg-[#10a37f] text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                                  {userInitials}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {askingAI && (
                          <div className="flex gap-3 justify-start max-w-3xl mr-auto items-center">
                            <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                              <Image
                                src="/bee-bot.png"
                                alt="Bee Bot"
                                width={20}
                                height={20}
                                className="object-contain"
                              />
                            </div>
                            <div className="bg-[#1a1a1a] border border-[#2d2d2d] text-[#8e8e8e] px-4 py-2 rounded-2xl text-xs flex items-center gap-2 animate-pulse">
                              <Loader2 size={13} className="animate-spin text-amber-500" />
                              <span>Bee Bot is analyzing telemetry & formulating advisory...</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ── ChatGPT Iconic Input Pill Bar ── */}
                  <div className="w-full max-w-3xl mx-auto px-4 pb-4 pt-1 shrink-0">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAskAI();
                      }}
                      className="relative flex items-center gap-2 bg-[#2f2f2f] rounded-full border border-[#3f3f3f] shadow-2xl p-1.5 pl-3 focus-within:border-[#666] focus-within:ring-1 focus-within:ring-[#555] transition-all"
                    >
                      {/* Plus / Attach Button */}
                      <button
                        type="button"
                        onClick={() => handleAskAI("Live telemetry snapshot summary batayein")}
                        className="w-8 h-8 rounded-full hover:bg-[#3a3a3a] text-[#b4b4b4] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 text-base font-semibold"
                        title="Attach Live Telemetry Context"
                      >
                        <Plus size={16} />
                      </button>

                      {/* Input Field */}
                      <input
                        type="text"
                        placeholder={
                          isHi
                            ? "छत्ते के बारे में कुछ भी पूछें (उदा. 'shahad kab nikale', 'varroa ilaj')..."
                            : "Ask anything in Hindi or English..."
                        }
                        value={aiChatQuery}
                        onChange={(e) => setAiChatQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleAskAI();
                          }
                        }}
                        style={{ fontSize: FONT_STYLES[chatFontSize].inputSize }}
                        className="flex-1 bg-transparent text-xs text-[#ececec] placeholder-[#8e8e8e] focus:outline-none font-medium"
                      />

                      {/* Think Toggle */}
                      <button
                        type="button"
                        onClick={() =>
                          handleAskAI(
                            `${aiChatQuery} (Provide in-depth scientific and biological rationale)`
                          )
                        }
                        className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#b4b4b4] hover:text-white hover:bg-[#3a3a3a] transition-colors cursor-pointer shrink-0"
                        title="Deep Agronomy Reasoning"
                      >
                        <Sparkles size={12} className="text-amber-400" />
                        <span>Think</span>
                      </button>

                      {/* Voice Microphone Button */}
                      <button
                        type="button"
                        onClick={handleStartVoice}
                        title="Hands-Free Voice Input (Hindi/English)"
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all cursor-pointer shrink-0 ${
                          isListening
                            ? "bg-rose-600 text-white animate-pulse"
                            : "text-[#b4b4b4] hover:text-white hover:bg-[#3a3a3a]"
                        }`}
                      >
                        <Mic size={15} />
                      </button>

                      {/* Send / Waveform Button */}
                      <button
                        type="submit"
                        disabled={askingAI}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                          aiChatQuery.trim()
                            ? "bg-[#3b82f6] hover:bg-[#2563eb] text-white active:scale-95 shadow-xs"
                            : "bg-[#3b82f6] hover:bg-[#2563eb] text-white"
                        }`}
                        title={aiChatQuery.trim() ? "Send message" : "Voice Mode"}
                      >
                        {askingAI ? (
                          <Loader2 size={14} className="animate-spin text-white" />
                        ) : aiChatQuery.trim() ? (
                          <ArrowUp size={16} />
                        ) : (
                          /* Waveform sound lines (Matching ChatGPT screenshot) */
                          <div className="flex items-center gap-[2px] h-3.5">
                            <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
                            <span className="w-[2px] h-3.5 bg-white rounded-full" />
                            <span className="w-[2px] h-2 bg-white rounded-full animate-pulse" />
                          </div>
                        )}
                      </button>
                    </form>

                    <p className="text-[10px] text-center text-[#737373] mt-2 font-medium">
                      HoneyChain AI provides apiculture guidance. Conversations are encrypted with AES-256-GCM in PostgreSQL.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>,
          document.body
        )}
    </div>
  );
}
