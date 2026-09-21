"use client";

import React, { useState, useEffect } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useLanguage } from "@/context/LanguageContext";
import {
  Wallet,
  X,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Compass,
  ArrowRightLeft,
  LogOut,
  Clock,
  Sparkles,
  HelpCircle,
  Maximize2,
} from "lucide-react";
import { NETWORK_CONFIG } from "@/lib/contracts";
import MetaMaskIcon from "@/components/icons/MetaMaskIcon";

export default function WalletGuideModal() {
  const wallet = useWallet();
  const { language, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [showHelperTips, setShowHelperTips] = useState(false);
  const [recheckCount, setRecheckCount] = useState(0);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && wallet.isModalOpen) {
        wallet.closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [wallet]);

  if (!wallet.isModalOpen) return null;

  const handleCopy = () => {
    if (!wallet.address) return;
    navigator.clipboard.writeText(wallet.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRecheck = () => {
    const detected = wallet.checkExtension();
    setRecheckCount((c) => c + 1);
    if (detected) {
      wallet.connect();
    }
  };

  const isHindi = language === "hi";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) wallet.closeModal();
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl border border-amber-100/80 transition-all">
        {/* Header gradient banner */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md shadow-inner text-amber-50">
              <MetaMaskIcon size={22} />
            </div>
            <div>
              <h2 id="wallet-modal-title" className="text-base font-bold tracking-tight">
                {t("wallet.modalTitle")}
              </h2>
              <p className="text-[11px] text-amber-100/90 font-medium">
                {isHindi ? "हनी-चेन ब्लॉकचेन पहचान" : "HoneyChain Web3 Identity"}
              </p>
            </div>
          </div>
          <button
            onClick={wallet.closeModal}
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/20 hover:text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* =================================================================== */}
          {/* STATE 1: Extension NOT installed (!hasMetaMask or NOT_INSTALLED)     */}
          {/* =================================================================== */}
          {!wallet.hasMetaMask || wallet.errorType === "NOT_INSTALLED" ? (
            <div className="space-y-5">
              {/* Info banner */}
              <div className="flex items-start gap-3.5 rounded-xl bg-amber-50/90 border border-amber-200/70 p-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white shadow-xs">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-950">
                    {t("wallet.notInstalledTitle")}
                  </h3>
                  <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
                    {t("wallet.notInstalledDesc")}
                  </p>
                </div>
              </div>

              {/* 3 Simple Steps */}
              <div className="space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500 px-0.5">
                  {isHindi ? "शुरू करने के 3 आसान कदम" : "3 Simple Steps to Get Started"}
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                    1
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-stone-900">{t("wallet.step1Title")}</p>
                    <p className="text-stone-600 mt-0.5">{t("wallet.step1Desc")}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                    2
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-stone-900">{t("wallet.step2Title")}</p>
                    <p className="text-stone-600 mt-0.5">{t("wallet.step2Desc")}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-stone-200 bg-stone-50/70 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                    3
                  </span>
                  <div className="text-xs">
                    <p className="font-bold text-stone-900">{t("wallet.step3Title")}</p>
                    <p className="text-stone-600 mt-0.5">{t("wallet.step3Desc")}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <a
                  href="https://metamask.io/download/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-4 text-xs font-bold text-white shadow-md hover:shadow-lg transition-all active:scale-[0.98] text-center"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>{t("wallet.downloadBtn")}</span>
                </a>

                <button
                  type="button"
                  onClick={handleRecheck}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-4 text-xs font-semibold text-stone-700 shadow-xs transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t("wallet.checkAgain")}</span>
                </button>
              </div>

              {recheckCount > 0 && !wallet.hasMetaMask && (
                <p className="text-[11px] text-center text-rose-600 font-medium animate-pulse">
                  {isHindi
                    ? "मेटामास्क अभी भी नहीं मिला। कृपया एक्सटेंशन इंस्टॉल करने के बाद पेज रिफ्रेश (F5) करें।"
                    : "MetaMask not detected yet. After installing, please refresh the page (F5)."}
                </p>
              )}
            </div>
          ) : wallet.isConnected ? (
            /* =================================================================== */
            /* STATE 2: ALREADY CONNECTED                                          */
            /* =================================================================== */
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 text-white shadow-xs shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-emerald-950">
                    {t("wallet.connected")}
                  </h3>
                  <p className="text-xs text-emerald-700">
                    {isHindi
                      ? "आपकी पहचान सुरक्षित रूप से सत्यापित है।"
                      : "Your Web3 wallet is active and authenticated."}
                  </p>
                </div>
              </div>

              {/* Address card */}
              <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 space-y-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  {isHindi ? "वॉलेट पता" : "Wallet Address"}
                </span>
                <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-stone-200/80 px-3 py-2">
                  <span className="font-mono text-xs font-semibold text-stone-800 break-all select-all">
                    {wallet.address}
                  </span>
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors shrink-0 cursor-pointer"
                    title={t("wallet.copyAddress")}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">{t("wallet.copied")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t("wallet.copyAddress")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Network Status */}
              <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/80 p-3 text-xs">
                <span className="text-stone-600 font-medium">
                  {isHindi ? "नेटवर्क स्थिति" : "Network Status"}:
                </span>
                {wallet.isCorrectNetwork ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-100/70 px-2.5 py-1 rounded-md">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    {NETWORK_CONFIG.networkName}
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                      <AlertTriangle className="h-3 w-3" />
                      {t("wallet.wrongNetwork")}
                    </span>
                    <button
                      onClick={wallet.switchNetwork}
                      className="inline-flex items-center gap-1 rounded-md bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      <ArrowRightLeft className="h-3 w-3" />
                      {t("wallet.switchNetwork")}
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom buttons */}
              <div className="pt-2 flex justify-between items-center gap-2">
                <button
                  type="button"
                  onClick={wallet.disconnect}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 hover:bg-rose-100 text-rose-700 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{t("wallet.disconnect")}</span>
                </button>

                <button
                  type="button"
                  onClick={wallet.closeModal}
                  className="rounded-xl bg-stone-800 hover:bg-stone-900 text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                >
                  {t("action.close")}
                </button>
              </div>
            </div>
          ) : wallet.isConnecting ? (
            /* =================================================================== */
            /* STATE 3: CONNECTING & WAITING FOR METAMASK APPROVAL                 */
            /* =================================================================== */
            <div className="space-y-4 text-center py-1">
              {/* Radar Pulse Animation */}
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-30" />
                <span className="absolute inline-flex h-14 w-14 animate-pulse rounded-full bg-amber-100" />
                <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg border border-amber-200">
                  <MetaMaskIcon size={26} className="animate-bounce" />
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-stone-900">
                  {t("wallet.connectingTitle")}
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  {isHindi
                    ? "मेटामास्क एक्सटेंशन में अनुमति की प्रतीक्षा की जा रही है।"
                    : "Waiting for approval in your MetaMask browser extension."}
                </p>
              </div>

              {/* Point-wise Connection Instructions */}
              <div className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-3.5 sm:p-4 text-left shadow-2xs space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-amber-200/60">
                  <MetaMaskIcon size={18} className="shrink-0" />
                  <span className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                    {isHindi ? "त्वरित निर्देश" : "Follow these steps to connect"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {/* Point 1 */}
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white shadow-2xs mt-0.5">
                      1
                    </span>
                    <div className="text-xs leading-relaxed">
                      <strong className="text-amber-950 font-bold block">
                        {isHindi ? "टूलबार में 🦊 मेटामास्क आइकन पर क्लिक करें" : "Click the 🦊 MetaMask Icon in Your Toolbar"}
                      </strong>
                      <span className="text-stone-600 text-[11px]">
                        {isHindi
                          ? "ब्राउज़र के ऊपर-दाएं कोने में 🦊 आइकन दबाकर मंज़ूरी पॉपअप खोलें।"
                          : "Please click the 🦊 icon at your top-right toolbar."}
                      </span>
                    </div>
                  </div>

                  {/* Point 2 */}
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white shadow-2xs mt-0.5">
                      2
                    </span>
                    <div className="text-xs leading-relaxed">
                      <strong className="text-amber-950 font-bold block">
                        {isHindi ? "पासवर्ड डालकर अनलॉक करें (यदि लॉक है)" : "Unlock MetaMask if Locked"}
                      </strong>
                      <span className="text-stone-600 text-[11px]">
                        {isHindi
                          ? "अगर मेटामास्क लॉक है, तो पहले अपना पासवर्ड दर्ज करके अनलॉक करें।"
                          : "If your wallet extension is currently locked, enter your password first."}
                      </span>
                    </div>
                  </div>

                  {/* Point 3 */}
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white shadow-2xs mt-0.5">
                      3
                    </span>
                    <div className="text-xs leading-relaxed">
                      <strong className="text-amber-950 font-bold block">
                        {isHindi ? "अनुरोध स्वीकार करें" : "Approve the Request"}
                      </strong>
                      <span className="text-stone-600 text-[11px]">
                        {isHindi
                          ? "हनी-चेन को अनुमति देने के लिए 'Next' और फिर 'Connect' पर क्लिक करें।"
                          : "Review the connection prompt and click 'Next' followed by 'Connect'."}
                      </span>
                    </div>
                  </div>

                  {/* Point 4 - Brave Browser note if applicable */}
                  {wallet.isBrave && (
                    <div className="flex items-start gap-2.5 pt-2 border-t border-amber-200/60">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs">
                        🦁
                      </span>
                      <div className="text-[11px] leading-relaxed text-orange-900">
                        <strong className="font-bold">Brave Browser:</strong>{" "}
                        {isHindi
                          ? "ब्रेव शील्ड्स पॉपअप रोक सकता है। कृपया टूलबार में 🦊 आइकन सीधे दबाएं।"
                          : "Brave Shields may block automatic popups. Please click the 🦊 fox icon directly in your top-right toolbar."}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action controls */}
              <div className="pt-2 flex flex-col gap-2">
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={wallet.requestPermissions}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-3 text-xs font-bold text-white shadow-sm transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>{isHindi ? "पॉपअप विंडो खोलें" : "Open Popup Window"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={wallet.connect}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50/80 hover:bg-amber-100 py-2.5 px-3 text-xs font-bold text-amber-900 transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-700" />
                    <span>{isHindi ? "स्वीकार कर लिया / चेक करें" : "I've Approved / Check"}</span>
                  </button>
                </div>

                <div className="flex justify-between items-center pt-1 px-1">
                  <button
                    type="button"
                    onClick={() => setShowHelperTips(!showHelperTips)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 transition-colors cursor-pointer"
                  >
                    <HelpCircle className="h-3 w-3" />
                    <span>
                      {showHelperTips
                        ? isHindi
                          ? "मदद छिपाएं"
                          : "Hide Help"
                        : isHindi
                          ? "पॉपअप नहीं दिख रहा?"
                          : "Don't see the popup?"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={wallet.cancelConnect}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                    <span>{t("wallet.cancel")}</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Helper Tips */}
              {showHelperTips && (
                <div className="text-left rounded-xl bg-stone-50 border border-stone-200 p-3 text-xs text-stone-600 space-y-1.5 animate-in fade-in">
                  <p className="font-bold text-stone-800">
                    {isHindi ? "पॉपअप ढूँढने का तरीका:" : "How to find the popup:"}
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-stone-600">
                    <li>
                      {isHindi
                        ? "ब्राउज़र के ऊपर-दाएं कोने में 🦊 मेटामास्क या 🧩 एक्सटेंशन मेन्यू देखें।"
                        : "Look at the very top right of your browser for the 🦊 fox icon or 🧩 puzzle piece."}
                    </li>
                    <li>
                      {isHindi
                        ? "यदि 🦊 आइकन पर नीला या लाल बिंदु है, तो उस पर क्लिक करें।"
                        : "If the 🦊 icon has a blue notification dot, click it to see the waiting request."}
                    </li>
                    <li>
                      {isHindi
                        ? "अनलॉक करने के बाद 'स्वीकार कर लिया / चेक करें' दबाएं।"
                        : "Once unlocked and approved, click 'I've Approved / Check'."}
                    </li>
                  </ul>
                </div>
              )}
            </div>
          ) : (
            /* =================================================================== */
            /* STATE 4: ERROR / INTERRUPTED STATES (Rejected, Pending, etc.)      */
            /* =================================================================== */
            <div className="space-y-4">
              {wallet.errorType === "REJECTED" ? (
                <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-950">
                      {t("wallet.rejectedTitle")}
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      {t("wallet.rejectedHint")}
                    </p>
                  </div>
                </div>
              ) : wallet.errorType === "ALREADY_PENDING" ? (
                <div className="flex items-start gap-3 rounded-xl bg-blue-50 border border-blue-200 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-blue-950">
                      {t("wallet.pendingTitle")}
                    </h3>
                    <p className="text-xs text-blue-800 leading-relaxed">
                      {isHindi
                        ? "मेटामास्क में पहले से अनुरोध पेंडिंग है। अपने ब्राउज़र के ऊपरी-दाएं कोने में 🦊 आइकन पर क्लिक करके उसे मंज़ूरी दें।"
                        : "A connection request is already waiting in MetaMask. Click the 🦊 fox icon in your top right browser toolbar to approve it."}
                    </p>
                  </div>
                </div>
              ) : wallet.errorType === "LOCKED" ? (
                <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-white shrink-0">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-950">
                      {isHindi ? "मेटामास्क लॉक है" : "MetaMask is Locked"}
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      {isHindi
                        ? "कृपया टूलबार में 🦊 आइकन खोलकर अपना पासवर्ड डालें और अनलॉक करें।"
                        : "Please open the 🦊 extension icon in your browser toolbar and enter your password to unlock."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-xl bg-rose-50 border border-rose-200 p-3.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 text-white shrink-0">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-rose-950">
                      {t("wallet.generalErrorTitle")}
                    </h3>
                    <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">
                      {wallet.error || (isHindi ? "कनेक्शन में रुकावट आई।" : "Unable to complete connection.")}
                    </p>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={wallet.requestPermissions}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 py-2.5 px-4 text-xs font-bold text-white shadow-md transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>{isHindi ? "पॉपअप विंडो खोलें" : "Open Popup Window"}</span>
                </button>

                <button
                  type="button"
                  onClick={wallet.connect}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-4 text-xs font-semibold text-stone-700 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{t("wallet.retry")}</span>
                </button>

                <button
                  type="button"
                  onClick={wallet.cancelConnect}
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white hover:bg-stone-50 py-2.5 px-3 text-xs font-semibold text-stone-600 transition-colors cursor-pointer"
                >
                  {t("action.close")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
