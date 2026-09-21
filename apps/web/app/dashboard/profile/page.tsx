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
} from "lucide-react";

export default function ProfilePage() {
  const { user, unlinkWallet } = useAuth();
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

  const handleEditClick = () => {
    setPhoneInput(user?.phone || "");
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

  const handleSaveDetails = async () => {
    setFormError("");
    setFormSuccess("");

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
        phone: phoneInput,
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
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <StatusBadge state="pass" label={user.role} />
                  {user.walletAddress && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <span>✓</span> On-Chain Linked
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
                  <Input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder={t("profile.phonePlaceholder")}
                    leftIcon={Phone}
                  />
                ) : (
                  <div className="flex items-center gap-2 px-4 py-2.5 bg-[var(--bg-muted)] rounded-[var(--radius-md)] border border-[var(--border-default)] text-sm text-[var(--text-primary)]">
                    <Phone size={14} className="text-[var(--text-muted)]" />
                    {user.phone || <span className="text-[var(--text-muted)] italic">Not provided</span>}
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
          <Card className="p-6 space-y-4 shadow-sm border border-[var(--line)]">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--line)]">
              <Wallet size={16} className="text-amber-600" />
              <div>
                <h3 className="font-bold text-sm text-[var(--text-primary)]">{t("profile.web3.title")}</h3>
                <p className="text-[11px] text-[var(--text-secondary)]">{t("profile.web3.desc")}</p>
              </div>
            </div>

            <div className="p-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-muted)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">Linked Smart Contract Wallet</span>
                {user.walletAddress ? (
                  <StatusBadge state="pass" label="On-Chain Linked" />
                ) : (
                  <StatusBadge state="pending" label="Not Linked" />
                )}
              </div>
              <div className="font-mono text-xs text-[var(--text-secondary)] break-all">
                {user.walletAddress || "No Web3 wallet bound to this account."}
              </div>
            </div>

            {!user.walletAddress ? (
              <div className="p-4 rounded-[var(--radius-lg)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)]">
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1.5">
                  <Lock size={14} />
                  On-Chain Minting Requires Linked Wallet
                </h4>
                <p className="text-xs text-[var(--text-secondary)] mb-3">
                  Bind your MetaMask wallet to sign off on harvest batches and verify KVIC biosecurity certificates on Sepolia blockchain.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={Link2}
                  onClick={async () => {
                    await wallet.connect();
                    if (wallet.address) {
                      const res = await fetch("/api/auth/link-wallet", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ walletAddress: wallet.address }),
                      });
                      if (res.ok) window.location.reload();
                      else alert("Failed to link wallet: " + (await res.json()).error);
                    }
                  }}
                  className="w-full"
                >
                  Bind MetaMask Wallet
                </Button>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    await wallet.connect();
                    if (wallet.address) {
                      const res = await fetch("/api/auth/link-wallet", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ walletAddress: wallet.address }),
                      });
                      if (res.ok) {
                        alert("Wallet synced successfully!");
                        window.location.reload();
                      } else {
                        alert("Failed to sync wallet: " + (await res.json()).error);
                      }
                    }
                  }}
                  className="w-full"
                >
                  Sync Active MetaMask Wallet
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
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
                  }}
                  className="w-full text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200"
                >
                  {language === "hi" ? "वॉलेट अलग करें (Unlink Wallet)" : "Unlink Wallet from Account"}
                </Button>

                <p className="text-xs text-[var(--text-muted)] text-center">
                  Wallet bound for signing supply chain events on the HoneyChain smart contract.
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
