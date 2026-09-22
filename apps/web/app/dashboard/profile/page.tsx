"use client";

import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useLanguage } from "@/context/LanguageContext";
import type { Language } from "@/lib/i18n";
import { speakSpeechText } from "@/lib/speech";
import {
  User,
  Mail,
  Phone,
  Wallet,
  Edit3,
  Save,
  X,
  Link2,
  Lock,
  Languages,
  CheckCircle2,
  Volume2,
  VolumeX,
  Check,
  Settings,
  AlertTriangle,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { formatPhoneInput, formatLocalPhoneInput, formatPhoneDisplay, isValidIndianMobile } from "@/lib/phone";
import { generateWalletBindingMessage } from "@/lib/signature";

export default function ProfilePage() {
  const { user, linkWallet, unlinkWallet } = useAuth();
  const wallet = useWallet();
  const { language, setLanguage, t } = useLanguage();

  const [isEditing, setIsEditing] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isBinding, setIsBinding] = useState(false);
  const [bindingError, setBindingError] = useState<string | null>(null);

  // Voice Test & Speed state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceRate, setVoiceRate] = useState<number>(0.95);
  const [langSavedToast, setLangSavedToast] = useState(false);
  const cancelSpeechRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const savedRate = localStorage.getItem("honeychain_voice_rate");
    if (savedRate) {
      setVoiceRate(parseFloat(savedRate));
    }

    return () => {
      if (cancelSpeechRef.current) {
        cancelSpeechRef.current();
        cancelSpeechRef.current = null;
      }
    };
  }, []);

  // Auto-scroll to Web3 Wallet Binding section if requested via URL hash (#bind-wallet)
  useEffect(() => {
    const scrollToWallet = () => {
      if (typeof window !== "undefined") {
        const hash = window.location.hash;
        if (hash === "#bind-wallet" || hash === "#wallet") {
          setTimeout(() => {
            const el = document.getElementById("bind-wallet");
            if (el) {
              el.scrollIntoView({ behavior: "smooth", block: "center" });
              el.classList.add("ring-3", "ring-amber-500", "ring-offset-2");
              setTimeout(() => {
                el.classList.remove("ring-3", "ring-amber-500", "ring-offset-2");
              }, 2500);
            }
          }, 200);
        }
      }
    };

    scrollToWallet();
    window.addEventListener("hashchange", scrollToWallet);
    return () => window.removeEventListener("hashchange", scrollToWallet);
  }, []);

  const handleEditClick = () => {
    setPhoneInput(user?.phone ? formatLocalPhoneInput(user.phone) : "");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFormError("");
    setFormSuccess("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setFormError("");
    setFormSuccess("");
  };

  const handleUnlink = async () => {
    const confirmUnlink = window.confirm(
      language === "hi"
        ? "क्या आप वाकई इस वॉलेट को अपने खाते से अलग (Unlink) करना चाहते हैं?"
        : "Are you sure you want to unlink this wallet from your account?"
    );
    if (!confirmUnlink) return;
    try {
      await unlinkWallet();
      wallet.disconnect();
      window.location.reload();
    } catch (err: any) {
      alert("Failed to unlink wallet: " + (err?.message || "Error"));
    }
  };

  const handleSignAndBind = async () => {
    setIsBinding(true);
    setBindingError(null);
    try {
      const eth = (window as any).ethereum;
      if (!eth) {
        wallet.openModal();
        setIsBinding(false);
        return;
      }

      // 1. Ensure wallet is connected in browser
      let targetAddress = wallet.address;
      if (!wallet.isConnected || !targetAddress) {
        await wallet.connect();
        const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
        if (accounts && accounts.length > 0) {
          targetAddress = accounts[0];
        }
      }

      if (!targetAddress) {
        throw new Error("No wallet address authorized from MetaMask.");
      }

      // 2. Request cryptographic signature - THIS EXPLICITLY OPENS METAMASK SIDE PANEL / POPUP!
      const { BrowserProvider } = await import("ethers");
      const provider = new BrowserProvider(eth);
      const signer = await provider.getSigner();
      const message = generateWalletBindingMessage({
        userName: user?.name,
        userEmail: user?.email,
        userRole: user?.role,
        walletAddress: targetAddress,
      });

      const signature = await signer.signMessage(message);

      // 3. Send verified payload to backend
      await linkWallet(targetAddress, signature, message);
      alert(language === "hi" ? "वॉलेट सफलतापूर्वक सत्यापित और लिंक हो गया!" : "Wallet verified and bound successfully!");
      window.location.reload();
    } catch (err: any) {
      console.error("Binding error:", err);
      if (err.code === 4001 || (err.message && err.message.toLowerCase().includes("reject"))) {
        setBindingError(language === "hi" ? "MetaMask में हस्ताक्षर अनुरोध रद्द/अस्वीकार कर दिया गया।" : "Signature request was rejected in MetaMask.");
      } else {
        setBindingError(err.message || "Failed to bind wallet.");
      }
    } finally {
      setIsBinding(false);
    }
  };

  const handleSaveDetails = async () => {
    setFormError("");
    setFormSuccess("");

    if (phoneInput && phoneInput.trim() !== "") {
      if (!isValidIndianMobile(phoneInput)) {
        setFormError(
          language === "hi"
            ? "कृपया एक मान्य 10-अंकों का मोबाइल नंबर दर्ज करें (उदा. 97192 97192)।"
            : "Please enter a valid 10-digit mobile number (e.g. 97192 97192)."
        );
        return;
      }
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        setFormError(
          language === "hi"
            ? "नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।"
            : "New password must be at least 6 characters long."
        );
        return;
      }
      if (newPassword !== confirmPassword) {
        setFormError(
          language === "hi"
            ? "नया पासवर्ड और पुष्टि पासवर्ड मेल नहीं खाते हैं।"
            : "New password and confirmation password do not match."
        );
        return;
      }
      if (!currentPassword) {
        setFormError(
          language === "hi"
            ? "पासवर्ड बदलने के लिए वर्तमान पासवर्ड दर्ज करना आवश्यक है।"
            : "Current password is required to change password."
        );
        return;
      }
    }

    try {
      setIsSaving(true);
      const payload: { phone: string; currentPassword?: string; newPassword?: string } = {
        phone: phoneInput.trim() ? formatPhoneDisplay(phoneInput) : "",
      };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      const res = await fetch("/api/auth/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setFormSuccess(
          newPassword
            ? (language === "hi"
                ? "प्रोफ़ाइल और पासवर्ड सफलतापूर्वक अपडेट हो गया!"
                : "Profile & password updated successfully!")
            : (language === "hi"
                ? "प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई!"
                : "Profile details updated successfully!")
        );
        setTimeout(() => {
          setIsEditing(false);
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          setFormSuccess("");
          window.location.reload();
        }, 1200);
      } else {
        setFormError(json.error || "Failed to update profile.");
      }
    } catch (err: any) {
      setFormError("Error saving profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
    setLangSavedToast(true);
    setTimeout(() => setLangSavedToast(false), 2500);
  };

  const handleVoiceSpeedChange = (rate: number) => {
    setVoiceRate(rate);
    try {
      localStorage.setItem("honeychain_voice_rate", rate.toString());
    } catch { }
  };

  const handleTestVoice = async () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Speech synthesis is not supported on this browser.");
      return;
    }

    if (isSpeaking) {
      if (cancelSpeechRef.current) {
        cancelSpeechRef.current();
        cancelSpeechRef.current = null;
      }
      setIsSpeaking(false);
      return;
    }

    const sampleText = t("profile.voice.sampleText");
    const cancelFn = await speakSpeechText({
      text: sampleText,
      language: language as "hi" | "en",
      rate: voiceRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        cancelSpeechRef.current = null;
      },
      onError: (err) => {
        console.warn("Audio test error:", err);
        setIsSpeaking(false);
        cancelSpeechRef.current = null;
      },
    });

    cancelSpeechRef.current = cancelFn;
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-slide-up pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Settings size={22} className="text-amber-600" />
            <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
              {t("profile.title")}
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {t("profile.sub")}
          </p>
        </div>

        {langSavedToast && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold shadow-sm animate-fade-in">
            <CheckCircle2 size={16} className="text-emerald-600" />
            <span>{t("profile.saved")}</span>
          </div>
        )}
      </div>

      <div className="space-y-6">
        {/* User Identity Card */}
        <div>
          <Card className="p-6 shadow-sm border border-[var(--line)]">
            <div className="flex flex-col sm:flex-row gap-5 items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white font-black text-2xl sm:text-3xl shadow-md border-2 border-amber-300 shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-center sm:text-left space-y-1">
                <h2 className="text-xl font-bold text-[var(--text-primary)] font-[family-name:var(--font-outfit)]">
                  {user.name}
                </h2>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <StatusBadge state="pass" label={user.role} />
                  {user.isVerified ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs">
                      <ShieldCheck size={12} className="text-amber-700" />
                      <span>{language === "hi" ? "केवीआईसी मान्यता प्राप्त" : "KVIC Verified"}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-800 border border-rose-200">
                      <AlertTriangle size={12} className="text-rose-600" />
                      <span>{language === "hi" ? "सत्यापन लंबित" : "Verification Pending"}</span>
                    </span>
                  )}
                  {wallet.isConnected && user.walletAddress && wallet.address?.toLowerCase() === user.walletAddress.toLowerCase() ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span>✓</span> On-Chain Linked & Active
                    </span>
                  ) : wallet.isConnected && !user.walletAddress ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                      <span>⚡</span> Connected (Unbound)
                    </span>
                  ) : !wallet.isConnected && user.walletAddress ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                      <span>🔗</span> Bound (Disconnected)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-50 text-stone-500 border border-stone-200">
                      No Wallet Bound
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Settings & Preferences */}
        <div className="space-y-6">
          {/* 1. Language Preferences (खाता भाषा प्राथमिकता) */}
          <Card className="p-6 space-y-4 shadow-sm border border-[var(--line)]">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-700 border border-amber-500/20">
                  <Languages size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--text-primary)]">
                    {t("profile.lang.title")}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t("profile.lang.desc")}
                  </p>
                </div>
              </div>

              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                {language === "hi" ? "हिन्दी सक्रिय" : "English Active"}
              </span>
            </div>

            {/* Language Selection Radio Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Hindi Option */}
              <div
                onClick={() => handleSelectLanguage("hi")}
                className={`cursor-pointer rounded-xl p-4 border-2 transition-all relative flex flex-col justify-between ${language === "hi"
                  ? "border-amber-500 bg-amber-50/70 shadow-sm ring-2 ring-amber-400/20"
                  : "border-gray-200 hover:border-amber-300 bg-white hover:bg-amber-50/20"
                  }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-base font-bold text-gray-900 flex items-center gap-2">
                      🇮🇳 {t("profile.lang.hiTitle")}
                    </span>
                    {language === "hi" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
                        <Check size={14} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {t("profile.lang.hiDesc")}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-amber-200/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-amber-800">
                    {language === "hi" ? "केवीआईसी हनी मिशन (अनुशंसित)" : "KVIC Honey Mission (Recommended)"}
                  </span>
                  {language === "hi" && (
                    <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                      ✓ {t("profile.lang.activeBadge")}
                    </span>
                  )}
                </div>
              </div>

              {/* English Option */}
              <div
                onClick={() => handleSelectLanguage("en")}
                className={`cursor-pointer rounded-xl p-4 border-2 transition-all relative flex flex-col justify-between ${language === "en"
                  ? "border-amber-500 bg-amber-50/70 shadow-sm ring-2 ring-amber-400/20"
                  : "border-gray-200 hover:border-amber-300 bg-white hover:bg-amber-50/20"
                  }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-base font-bold text-gray-900 flex items-center gap-2">
                      🌐 {t("profile.lang.enTitle")}
                    </span>
                    {language === "en" && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs">
                        <Check size={14} />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {t("profile.lang.enDesc")}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-amber-200/60 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-gray-700">Supply Chain &amp; Labs</span>
                  {language === "en" && (
                    <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                      ✓ {t("profile.lang.activeBadge")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* 2. Hands-Free Voice Guidance Field Settings (ऑडियो सहायता) */}
          <Card className="p-6 space-y-4 shadow-sm border border-[var(--line)]">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-orange-500/10 text-orange-600 border border-orange-500/20">
                  <Volume2 size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--text-primary)]">
                    {t("profile.voice.title")}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t("profile.voice.desc")}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Voice Speed Selection */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  {t("profile.voice.speed")}
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleVoiceSpeedChange(0.85)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold transition-all ${voiceRate < 0.9
                      ? "border-amber-500 bg-amber-500 text-white shadow-xs"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    {t("profile.voice.slow")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVoiceSpeedChange(1.0)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold transition-all ${voiceRate >= 0.9
                      ? "border-amber-500 bg-amber-500 text-white shadow-xs"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    {t("profile.voice.normal")}
                  </button>
                </div>
              </div>

              {/* Test Audio Button */}
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">
                  {language === "hi" ? "आवाज़ परीक्षण" : "Voice Audio Test"}
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleTestVoice}
                  className="w-full h-10 border-amber-400 bg-amber-50/50 hover:bg-amber-100/70 text-amber-900 font-bold"
                  leftIcon={isSpeaking ? VolumeX : Volume2}
                >
                  {isSpeaking ? t("profile.voice.testing") : t("profile.voice.testBtn")}
                </Button>
              </div>
            </div>
          </Card>

          {/* 3. Account Details (Email & Phone for SMS/WhatsApp Alerts & Password) */}
          <Card className="p-6 space-y-4 shadow-sm border border-[var(--line)]">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--line)]">
              <User size={16} className="text-amber-600" />
              <h3 className="font-bold text-sm text-[var(--text-primary)]">{t("profile.details")}</h3>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-semibold flex items-center gap-2">
                <X size={14} className="text-red-500 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                  {t("profile.email")}
                </label>
                <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-muted)] rounded-[var(--radius-md)] border border-[var(--border-default)] text-sm text-[var(--text-primary)]">
                  <Mail size={14} className="text-[var(--text-muted)]" />
                  {user.email}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                  {t("profile.phone")}
                </label>
                {isEditing ? (
                  <div className="space-y-1.5">
                    <div className="flex rounded-xl border border-[var(--border-default)] bg-white overflow-hidden shadow-2xs focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500 transition-all">
                      <div className="flex items-center gap-1.5 px-3.5 py-2.5 bg-amber-50/80 border-r border-amber-200/80 text-amber-950 font-bold text-sm select-none shrink-0">
                        <span>🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(formatLocalPhoneInput(e.target.value))}
                        placeholder="97192 97192"
                        maxLength={11}
                        className="w-full px-3.5 py-2.5 text-sm font-semibold tracking-wider text-gray-900 bg-transparent outline-hidden font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {language === "hi"
                        ? "केवल 10 अंकों का मोबाइल नंबर दर्ज करें (उदा. 97192 97192)"
                        : "Enter 10-digit mobile number in format: XXXXX XXXXX"}
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-muted)] rounded-[var(--radius-md)] border border-[var(--border-default)] text-sm text-[var(--text-primary)] font-mono">
                    <Phone size={14} className="text-[var(--text-muted)] shrink-0" />
                    {user.phone ? (
                      formatPhoneDisplay(user.phone)
                    ) : (
                      <span className="text-[var(--text-muted)] italic font-sans">
                        {language === "hi" ? "दर्ज नहीं है" : "Not provided"}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Password Change Fields (Shown when editing) */}
              {isEditing && (
                <div className="pt-4 border-t border-[var(--line)] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
                      <Lock size={14} className="text-amber-600" />
                      <span>{language === "hi" ? "पासवर्ड बदलें (वैकल्पिक)" : "Change Password (Optional)"}</span>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {language === "hi" ? "केवल फ़ोन बदलने के लिए खाली छोड़ें" : "Leave blank to keep current password"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                        {language === "hi" ? "वर्तमान पासवर्ड" : "Current Password"}
                      </label>
                      <Input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        leftIcon={Lock}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                        {language === "hi" ? "नया पासवर्ड" : "New Password"}
                      </label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={language === "hi" ? "कम से कम 6 अक्षर" : "Min. 6 chars"}
                        leftIcon={Lock}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-1">
                        {language === "hi" ? "पुष्टि करें" : "Confirm Password"}
                      </label>
                      <Input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        leftIcon={Lock}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              {isEditing ? (
                <>
                  <Button variant="ghost" size="sm" leftIcon={X} onClick={handleCancelEdit} disabled={isSaving}>
                    {t("profile.cancel")}
                  </Button>
                  <Button variant="primary" size="sm" leftIcon={Save} onClick={handleSaveDetails} disabled={isSaving}>
                    {isSaving ? "Saving..." : t("profile.save")}
                  </Button>
                </>
              ) : (
                <Button variant="ghost" size="sm" leftIcon={Edit3} onClick={handleEditClick}>
                  {t("profile.edit")}
                </Button>
              )}
            </div>
          </Card>

          {/* 4. Web3 Identity (Blockchain Signature & Traceability) */}
          <Card id="bind-wallet" className="p-6 space-y-4 shadow-sm border border-[var(--line)] transition-all duration-500">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-amber-600" />
                <div>
                  <h3 className="font-bold text-sm text-[var(--text-primary)]">{t("profile.web3.title")}</h3>
                  <p className="text-[11px] text-[var(--text-secondary)]">{t("profile.web3.desc")}</p>
                </div>
              </div>
            </div>

            {/* Dual Status Panels: MetaMask Browser Connection vs Account Bound Record */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1. Browser Connection */}
              <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-muted)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">MetaMask in Browser</span>
                  {wallet.isConnected ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-100/90 px-2.5 py-0.5 rounded-full">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Connected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-stone-500 bg-stone-200/80 px-2.5 py-0.5 rounded-full">
                      <span className="h-1.5 w-1.5 rounded-full bg-stone-400" />
                      Disconnected
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-[var(--text-secondary)] truncate" title={wallet.address || undefined}>
                  {wallet.address || "No active wallet session"}
                </div>
              </div>

              {/* 2. Account Binding (Database) */}
              <div className="p-3.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-muted)] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">Account Bound Wallet</span>
                  {user.walletAddress ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/90 px-2.5 py-0.5 rounded-full">
                      ✓ Bound to Profile
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100/90 px-2.5 py-0.5 rounded-full">
                      Not Bound
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-[var(--text-secondary)] truncate" title={user.walletAddress || undefined}>
                  {user.walletAddress || "None bound to account yet"}
                </div>
              </div>
            </div>

            {/* Error banner if signature request fails */}
            {bindingError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={15} className="shrink-0 text-rose-500" />
                  <span>{bindingError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBindingError(null)}
                  className="text-rose-500 hover:text-rose-700 font-bold text-xs"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Contextual Action Panels */}
            {/* Case 1: Active in Browser AND Bound to Account */}
            {wallet.isConnected && user.walletAddress && wallet.address?.toLowerCase() === user.walletAddress.toLowerCase() && (
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 text-xs font-bold">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>
                    {language === "hi"
                      ? "वॉलेट पूरी तरह से सत्यापित और सक्रिय है! आप सेपोलिया ब्लॉकचेन पर बैच साइन कर सकते हैं।"
                      : "Wallet is fully verified & active! You can sign batches on Sepolia blockchain."}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={wallet.disconnect}
                    className="flex-1 text-xs"
                  >
                    <LogOut size={13} className="mr-1.5" />
                    {language === "hi" ? "मेटामास्क डिस्कनेक्ट करें" : "Disconnect MetaMask"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleUnlink}
                    className="flex-1 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200"
                  >
                    {language === "hi" ? "खाते से अलग करें (Unlink)" : "Unlink Wallet from Account"}
                  </Button>
                </div>
              </div>
            )}

            {/* Case 2: Connected in Browser, but NOT YET BOUND to Account */}
            {wallet.isConnected && !user.walletAddress && (
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/80 space-y-3">
                <div className="text-amber-950 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Lock size={14} className="text-amber-700" />
                    {language === "hi"
                      ? `मेटामास्क (${wallet.shortAddress}) कनेक्टेड है, लेकिन प्रोफाइल से बंधा नहीं है।`
                      : `MetaMask wallet (${wallet.shortAddress}) is connected, but not bound to your account.`}
                  </p>
                  <p className="text-amber-800 text-[11px]">
                    {language === "hi"
                      ? "अधिकारिक सप्लाई-चेन बैच साइन करने के लिए नीचे दिए बटन पर क्लिक करें। मेटामास्क साइड पैनल खुलेगा जिसमें आपको डिजिटल हस्ताक्षर (Sign) करना होगा।"
                      : "Click below to authenticate. MetaMask will open its side panel requesting your signature confirmation."}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={Link2}
                    disabled={isBinding}
                    onClick={handleSignAndBind}
                    className="flex-1 text-xs bg-amber-500 hover:bg-amber-600 text-white shadow-xs"
                  >
                    {isBinding
                      ? (language === "hi" ? "मेटामास्क साइड पैनल में पुष्टि करें..." : "Confirm in MetaMask Side Panel...")
                      : (language === "hi" ? "हस्ताक्षर करके लिंक करें (Sign & Bind Wallet)" : "Sign & Bind Wallet (Opens MetaMask)")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={wallet.disconnect}
                    className="text-xs"
                  >
                    {language === "hi" ? "डिस्कनेक्ट" : "Disconnect"}
                  </Button>
                </div>
              </div>
            )}

            {/* Case 3: Connected in Browser, but MISMATCH with previously bound address */}
            {wallet.isConnected && user.walletAddress && wallet.address?.toLowerCase() !== user.walletAddress.toLowerCase() && (
              <div className="p-4 rounded-xl border border-rose-300 bg-rose-50/80 space-y-3">
                <div className="text-rose-950 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-rose-600" />
                    {language === "hi"
                      ? "वॉलेट मिसमैच: सक्रिय मेटामास्क पता और लिंक्ड पता अलग हैं!"
                      : "Wallet Mismatch: Active MetaMask address differs from bound wallet."}
                  </p>
                  <p className="text-rose-800 text-[11px] font-mono">
                    Active: {wallet.shortAddress} | Bound: {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={Link2}
                    disabled={isBinding}
                    onClick={handleSignAndBind}
                    className="flex-1 text-xs bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    {language === "hi" ? "सक्रिय पते से अपडेट करें (Sign in MetaMask)" : "Update Bound Wallet (Sign in MetaMask)"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUnlink}
                    className="text-xs text-rose-700 border-rose-200"
                  >
                    {language === "hi" ? "अनलिंक करें" : "Unlink"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={wallet.disconnect}
                    className="text-xs"
                  >
                    {language === "hi" ? "डिस्कनेक्ट" : "Disconnect"}
                  </Button>
                </div>
              </div>
            )}

            {/* Case 4: Disconnected in Browser */}
            {!wallet.isConnected && (
              <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 space-y-3">
                <div className="text-stone-700 text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Wallet size={14} className="text-stone-500" />
                    {user.walletAddress
                      ? (language === "hi"
                          ? `खाता ${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)} से लिंक्ड है, लेकिन मेटामास्क डिस्कनेक्ट है।`
                          : `Account is bound to ${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}, but MetaMask is disconnected.`)
                      : (language === "hi"
                          ? "मेटामास्क डिस्कनेक्ट है। सत्यापन के लिए वॉलेट कनेक्ट करें।"
                          : "MetaMask is disconnected. Connect wallet to verify on-chain credentials.")}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={Wallet}
                    onClick={wallet.connect}
                    className="flex-1 text-xs bg-amber-500 hover:bg-amber-600 text-white"
                  >
                    {language === "hi" ? "मेटामास्क कनेक्ट करें (Connect Wallet)" : "Connect MetaMask Wallet"}
                  </Button>
                  {user.walletAddress && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleUnlink}
                      className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200"
                    >
                      {language === "hi" ? "खाते से अलग करें (Unlink)" : "Unlink Wallet"}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
