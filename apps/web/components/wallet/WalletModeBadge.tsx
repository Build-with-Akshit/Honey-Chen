"use client";

import React, { useState, useEffect } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { generateWalletBindingMessage } from "@/lib/signature";

interface WalletModeBadgeProps {
  actionName?: string;
  className?: string;
  onWalletBound?: () => void;
}

export function WalletModeBadge({
  actionName = "Operation",
  className = "",
  onWalletBound,
}: WalletModeBadgeProps) {
  const { user, linkWallet } = useAuth();
  const wallet = useWallet();
  const [linking, setLinking] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  const userLinkedWallet = user?.walletAddress?.toLowerCase();
  const connectedWallet = wallet.address?.toLowerCase();
  const isMatching = Boolean(
    userLinkedWallet &&
    connectedWallet &&
    wallet.isConnected &&
    connectedWallet === userLinkedWallet
  );
  const isMismatch = Boolean(
    userLinkedWallet &&
    connectedWallet &&
    wallet.isConnected &&
    connectedWallet !== userLinkedWallet
  );

  const handleQuickBind = async () => {
    setLinking(true);
    setLinkError(null);
    try {
      let targetAddress = wallet.address;
      if (!wallet.isConnected || !targetAddress) {
        await wallet.connect();
        const eth = (window as any).ethereum;
        if (eth) {
          const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
          if (accounts && accounts.length > 0) {
            targetAddress = accounts[0];
          }
        }
      }

      if (!targetAddress) {
        throw new Error("No wallet address available from MetaMask.");
      }

      let signature: string | undefined;
      let message: string | undefined;

      const eth = (window as any).ethereum;
      if (eth) {
        const { BrowserProvider } = await import("ethers");
        const provider = new BrowserProvider(eth);
        const signer = await provider.getSigner();
        message = generateWalletBindingMessage({
          userName: user?.name,
          userEmail: user?.email,
          userRole: user?.role,
          walletAddress: targetAddress,
        });
        signature = await signer.signMessage(message);
      }

      await linkWallet(targetAddress, signature, message);
      if (onWalletBound) onWalletBound();
    } catch (err: any) {
      console.error("Failed to quick-bind wallet:", err);
      if (err.code === 4001 || (err.message && err.message.toLowerCase().includes("reject"))) {
        setLinkError("Signature request was cancelled in MetaMask.");
      } else {
        setLinkError(err.message || "Failed to link wallet");
      }
    } finally {
      setLinking(false);
    }
  };

  // Case 1: No wallet linked to user profile
  if (!userLinkedWallet) {
    return (
      <div className={`rounded-2xl p-4 border-2 border-amber-300 bg-amber-50/80 text-xs shadow-xs space-y-2.5 ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-amber-950">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-200 text-amber-900 text-xs font-black shrink-0 shadow-2xs mt-0.5">
              ⚠️
            </span>
            <div>
              <span className="font-extrabold text-amber-950 text-sm block">
                Web3 Wallet Required for {actionName}
              </span>
              <span className="text-[11px] text-amber-900/80 block mt-0.5">
                Your account has no smart contract wallet bound. You must bind your MetaMask wallet to sign transactions on the Sepolia blockchain.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleQuickBind}
              disabled={linking}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {linking ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Binding...</span>
                </>
              ) : (
                <>
                  <span>🔗</span>
                  <span>
                    {wallet.isConnected && wallet.shortAddress
                      ? `Bind Active Wallet (${wallet.shortAddress})`
                      : "Connect & Bind MetaMask"}
                  </span>
                </>
              )}
            </button>
            <Link
              href="/dashboard/profile#bind-wallet"
              className="px-3 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-100/50 text-amber-900 font-bold text-xs transition-colors"
            >
              Profile
            </Link>
          </div>
        </div>

        {linkError && (
          <p className="text-[11px] text-rose-700 font-semibold bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
            {linkError}
          </p>
        )}
      </div>
    );
  }

  const [hasOnChainRole, setHasOnChainRole] = useState<boolean | null>(null);
  const [isCheckingRole, setIsCheckingRole] = useState(false);
  const [isSyncingRole, setIsSyncingRole] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!isMatching || !wallet.address || !user?.role || user.role === "ADMIN") {
      setHasOnChainRole(null);
      return;
    }

    const checkRole = async () => {
      try {
        setIsCheckingRole(true);
        const { keccak256, toUtf8Bytes } = await import("ethers");
        const roleMap: Record<string, string> = {
          BEEKEEPER: "BEEKEEPER_ROLE",
          PROCESSOR: "PROCESSOR_ROLE",
          LAB: "LAB_ROLE",
          DISTRIBUTOR: "DISTRIBUTOR_ROLE",
          WHOLESALER: "DISTRIBUTOR_ROLE",
          RETAILER: "RETAILER_ROLE",
        };
        const roleString = roleMap[user.role];
        if (!roleString) return;

        const roleHash = keccak256(toUtf8Bytes(roleString));
        const { getContract } = await import("@/lib/blockchain");
        const contract = getContract();
        const verified = await contract.hasRole(roleHash, wallet.address);
        if (active) {
          setHasOnChainRole(Boolean(verified));
        }
      } catch (err) {
        console.warn("[WalletModeBadge] Role verification check failed:", err);
      } finally {
        if (active) setIsCheckingRole(false);
      }
    };

    checkRole();
    return () => {
      active = false;
    };
  }, [isMatching, wallet.address, user?.role]);

  const handleSyncRole = async () => {
    setIsSyncingRole(true);
    setSyncError(null);
    try {
      const res = await fetch("/api/blockchain/register-role", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to register role on-chain.");
      }
      setHasOnChainRole(true);
    } catch (err: any) {
      setSyncError(err?.message || "Sync failed.");
    } finally {
      setIsSyncingRole(false);
    }
  };

  // Case 2: Matching wallet connected
  if (isMatching) {
    // Sub-case 2A: On-chain role check failed (not yet registered on smart contract)
    if (hasOnChainRole === false) {
      return (
        <div className={`rounded-2xl p-4 border-2 border-amber-300 bg-amber-50/90 text-xs shadow-xs space-y-2.5 ${className}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-amber-950">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-200 text-amber-900 text-xs font-black shrink-0 shadow-2xs mt-0.5">
                ⚠️
              </span>
              <div>
                <span className="font-extrabold text-amber-950 text-sm block">
                  On-Chain Role Authorization Required
                </span>
                <span className="text-[11px] text-amber-900/80 block mt-0.5">
                  Wallet <span className="font-mono font-bold">{wallet.shortAddress}</span> is linked to your profile, but does not yet possess the <span className="font-semibold">{user?.role}_ROLE</span> on Sepolia smart contract.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSyncRole}
              disabled={isSyncingRole}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
            >
              {isSyncingRole ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Authorizing on Sepolia...</span>
                </>
              ) : (
                <>
                  <span>⚡</span>
                  <span>Authorize On-Chain Role</span>
                </>
              )}
            </button>
          </div>

          {syncError && (
            <p className="text-[11px] text-rose-700 font-semibold bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1">
              {syncError}
            </p>
          )}
        </div>
      );
    }

    // Sub-case 2B: Fully verified on-chain
    return (
      <div className={`rounded-2xl p-3.5 border border-emerald-300/80 bg-emerald-50/70 text-xs flex items-center justify-between gap-3 shadow-2xs ${className}`}>
        <div className="flex items-center gap-2.5 text-emerald-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-200 text-emerald-800 text-[10px] font-black shrink-0">
            ✓
          </span>
          <div>
            <span className="font-bold text-emerald-950 block">
              Verified On-Chain Identity Active
            </span>
            <span className="text-[11px] text-emerald-800 block font-mono">
              {wallet.shortAddress} (Verified {user?.role || "Actor"} on Sepolia)
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200/80 text-emerald-900 px-2.5 py-1 rounded-full shrink-0">
          Ready to Sign
        </span>
      </div>
    );
  }

  // Case 3: Wallet mismatch
  if (isMismatch) {
    return (
      <div className={`rounded-2xl p-3.5 border-2 border-rose-300 bg-rose-50 text-xs shadow-xs space-y-2 ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-rose-950">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-200 text-rose-800 text-xs font-black shrink-0 mt-0.5">
              ✕
            </span>
            <div>
              <span className="font-bold text-rose-950 block">
                MetaMask Account Mismatch
              </span>
              <span className="text-[11px] text-rose-900/80 block mt-0.5">
                Your HoneyChain account is bound to <span className="font-mono font-bold">{userLinkedWallet.slice(0, 6)}...{userLinkedWallet.slice(-4)}</span>, but MetaMask currently has <span className="font-mono font-bold text-rose-700">{wallet.shortAddress}</span> active.
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={wallet.openModal}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  // Case 4: Bound wallet is disconnected
  return (
    <div className={`rounded-2xl p-3.5 border border-stone-300 bg-stone-50 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs ${className}`}>
      <div className="flex items-center gap-2.5 text-stone-800">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200 text-stone-700 text-[10px] font-black shrink-0">
          OFF
        </span>
        <div>
          <span className="font-bold text-stone-950 block">Bound Wallet Disconnected</span>
          <span className="text-[11px] text-stone-600 block">
            Connect your bound wallet (<span className="font-mono font-bold">{userLinkedWallet.slice(0, 6)}...{userLinkedWallet.slice(-4)}</span>) to proceed with on-chain {actionName}.
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={wallet.connect}
        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-xs shadow-xs transition-colors shrink-0 cursor-pointer"
      >
        Connect Wallet
      </button>
    </div>
  );
}
