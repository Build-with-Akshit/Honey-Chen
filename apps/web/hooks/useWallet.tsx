"use client";

import React, { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import { BrowserProvider, Contract, JsonRpcSigner } from "ethers";
import { HONEY_CHAIN_ABI, CONTRACT_ADDRESS, NETWORK_CONFIG } from "@/lib/contracts";

export type WalletErrorType =
  | "NOT_INSTALLED"
  | "REJECTED"
  | "ALREADY_PENDING"
  | "LOCKED"
  | "TIMEOUT"
  | "UNKNOWN";

export interface WalletState {
  isConnected: boolean;
  isConnecting: boolean;
  address: string | null;
  shortAddress: string | null;
  chainId: number | null;
  isCorrectNetwork: boolean;
  provider: BrowserProvider | null;
  signer: JsonRpcSigner | null;
  contract: Contract | null;
  error: string | null;
  errorType: WalletErrorType | null;
  isModalOpen: boolean;
}

export interface WalletContextType extends WalletState {
  connect: (options?: { silent?: boolean } | unknown) => Promise<void>;
  disconnect: () => void;
  switchNetwork: () => Promise<void>;
  cancelConnect: () => void;
  openModal: () => void;
  closeModal: () => void;
  checkExtension: () => boolean;
  requestPermissions: () => Promise<void>;
  hasMetaMask: boolean;
  isBrave: boolean;
}

export const WALLET_MANUAL_CONNECTED_KEY = "honeychain_wallet_manual_connected";

const WalletContext = createContext<WalletContextType | null>(null);

/**
 * Returns the true MetaMask EIP-1193 provider even in multi-provider
 * environments (e.g. Brave Wallet + MetaMask, Coinbase, Phantom).
 */
export function getEthereumProvider(): any {
  if (typeof window === "undefined" || !window.ethereum) return null;
  const anyEth = window.ethereum as any;

  // Handle multi-injected extensions (e.g. Brave Wallet + MetaMask)
  if (Array.isArray(anyEth.providers) && anyEth.providers.length > 0) {
    const mm = anyEth.providers.find((p: any) => p.isMetaMask && !p.isBraveWallet);
    if (mm) return mm;
    const anyMetaMask = anyEth.providers.find((p: any) => p.isMetaMask);
    if (anyMetaMask) return anyMetaMask;
    return anyEth.providers[0];
  }

  // If Brave Wallet has overridden window.ethereum, check detected array
  if (anyEth.isBraveWallet && Array.isArray(anyEth.detected) && anyEth.detected.length > 0) {
    const mm = anyEth.detected.find((p: any) => p.isMetaMask && !p.isBraveWallet);
    if (mm) return mm;
  }

  return window.ethereum;
}

function useWalletValue(): WalletContextType {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    isConnecting: false,
    address: null,
    shortAddress: null,
    chainId: null,
    isCorrectNetwork: false,
    provider: null,
    signer: null,
    contract: null,
    error: null,
    errorType: null,
    isModalOpen: false,
  });

  const [hasMetaMask, setHasMetaMask] = useState<boolean>(() => {
    return typeof window !== "undefined" && !!getEthereumProvider();
  });

  const [isBrave, setIsBrave] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const isBraveBrowser =
        !!(navigator as any).brave ||
        navigator.userAgent.includes("Brave") ||
        !!(window.ethereum as any)?.isBraveWallet;
      setIsBrave(Boolean(isBraveBrowser));
    }
  }, []);

  const shortenAddress = (addr: string) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const checkExtension = useCallback(() => {
    const provider = getEthereumProvider();
    const has = typeof window !== "undefined" && !!provider;
    setHasMetaMask(has);
    if (has) {
      setState((s) => ({
        ...s,
        error: s.errorType === "NOT_INSTALLED" ? null : s.error,
        errorType: s.errorType === "NOT_INSTALLED" ? null : s.errorType,
      }));
    }
    return has;
  }, []);

  const cancelConnect = useCallback(() => {
    setState((s) => ({
      ...s,
      isConnecting: false,
      error: null,
      errorType: null,
    }));
  }, []);

  const openModal = useCallback(() => {
    checkExtension();
    setState((s) => ({ ...s, isModalOpen: true }));
  }, [checkExtension]);

  const closeModal = useCallback(() => {
    setState((s) => ({ ...s, isModalOpen: false }));
  }, []);

  /**
   * Helper to set up provider, signer, network and contract once
   * accounts are approved.
   */
  const finishConnection = useCallback(async (eth: any, account: string) => {
    const provider = new BrowserProvider(eth);
    const signer = await provider.getSigner();
    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);
    const isCorrectNetwork = chainId === NETWORK_CONFIG.chainId;

    let contract: Contract | null = null;
    if (isCorrectNetwork && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000") {
      contract = new Contract(CONTRACT_ADDRESS, HONEY_CHAIN_ABI, signer);
    }

    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(WALLET_MANUAL_CONNECTED_KEY, "true");
      }
    } catch {}

    setState({
      isConnected: true,
      isConnecting: false,
      address: account,
      shortAddress: shortenAddress(account),
      chainId,
      isCorrectNetwork,
      provider,
      signer,
      contract,
      error: null,
      errorType: null,
      isModalOpen: false,
    });
  }, []);

  /**
   * Forces MetaMask to open its interactive account permission popup.
   * Useful when standard eth_requestAccounts gets minimized by browser or is pending.
   */
  const requestPermissions = useCallback(async () => {
    const eth = getEthereumProvider();
    if (!eth) return;

    setState((s) => ({
      ...s,
      isConnecting: true,
      error: null,
      errorType: null,
      isModalOpen: true,
    }));

    try {
      await eth.request({
        method: "wallet_requestPermissions",
        params: [{ eth_accounts: {} }],
      });
      const accounts = (await eth.request({ method: "eth_accounts" })) as string[];
      if (accounts && accounts.length > 0) {
        await finishConnection(eth, accounts[0]);
      } else {
        setState((s) => ({ ...s, isConnecting: false }));
      }
    } catch (err: any) {
      const lowerMsg = (err?.message || "").toLowerCase();
      let errorType: WalletErrorType = "UNKNOWN";
      if (err?.code === 4001 || lowerMsg.includes("reject") || lowerMsg.includes("denied")) {
        errorType = "REJECTED";
      } else if (err?.code === -32002 || lowerMsg.includes("already pending")) {
        errorType = "ALREADY_PENDING";
      }
      setState((s) => ({
        ...s,
        isConnecting: false,
        error: err?.message || "Failed to open permissions dialog",
        errorType,
      }));
    }
  }, [finishConnection]);

  const connect = useCallback(async (options?: { silent?: boolean } | unknown) => {
    const isOptionsObj =
      options &&
      typeof options === "object" &&
      "silent" in options &&
      !("nativeEvent" in options);
    const silent = isOptionsObj ? Boolean((options as { silent?: boolean }).silent) : false;
    const eth = getEthereumProvider();
    const hasEth = !!eth;
    setHasMetaMask(hasEth);

    if (!hasEth) {
      if (!silent) {
        setState((s) => ({
          ...s,
          isConnecting: false,
          error: "MetaMask not found. Please install MetaMask.",
          errorType: "NOT_INSTALLED",
          isModalOpen: true,
        }));
      }
      return;
    }

    // 1. Check if already authorized (instant silent connect without modal)
    let accounts: string[] = [];
    try {
      const existing = (await eth.request({ method: "eth_accounts" })) as string[];
      if (Array.isArray(existing) && existing.length > 0) {
        accounts = existing;
      }
    } catch {}

    // If accounts are already authorized, connect smoothly without flashing the modal
    if (accounts.length > 0) {
      setState((s) => ({
        ...s,
        isConnecting: true,
        error: null,
        errorType: null,
        isModalOpen: false,
      }));
      try {
        await finishConnection(eth, accounts[0]);
        return;
      } catch (finishErr) {
        console.error("Failed to finish connection with authorized account:", finishErr);
      }
    }

    // If silent (e.g. page reload or background account sync), do NOT open modal or trigger popups!
    if (silent) {
      setState((s) => ({ ...s, isConnecting: false, isModalOpen: false }));
      return;
    }

    // 2. If not already authorized and user triggered manually, open assistant modal
    setState((s) => ({
      ...s,
      isConnecting: true,
      error: null,
      errorType: null,
      isModalOpen: true,
    }));

    try {
      try {
        accounts = (await eth.request({
          method: "eth_requestAccounts",
        })) as string[];
      } catch (reqErr: any) {
        // If a request is already pending (-32002), try wallet_requestPermissions
        // which prompts MetaMask to foreground its window!
        if (reqErr?.code === -32002 || reqErr?.message?.includes("already pending")) {
          try {
            await eth.request({
              method: "wallet_requestPermissions",
              params: [{ eth_accounts: {} }],
            });
            accounts = (await eth.request({ method: "eth_accounts" })) as string[];
          } catch {
            throw reqErr; // Throw the original -32002 if permission fails
          }
        } else {
          throw reqErr;
        }
      }

      if (!accounts || accounts.length === 0) {
        throw new Error("No accounts authorized");
      }

      await finishConnection(eth, accounts[0]);
    } catch (err: unknown) {
      let errorType: WalletErrorType = "UNKNOWN";
      let message = err instanceof Error ? err.message : "Connection failed";
      const anyErr = err as { code?: number | string; message?: string };
      const code = anyErr?.code;
      const lowerMsg = (anyErr?.message || message).toLowerCase();

      if (
        code === 4001 ||
        code === "ACTION_REJECTED" ||
        lowerMsg.includes("reject") ||
        lowerMsg.includes("denied")
      ) {
        errorType = "REJECTED";
        message = "Connection rejected by user in MetaMask.";
      } else if (
        code === -32002 ||
        lowerMsg.includes("already pending") ||
        lowerMsg.includes("resource unavailable")
      ) {
        errorType = "ALREADY_PENDING";
        message = "Approval request already waiting in MetaMask.";
      } else if (code === -32603 || lowerMsg.includes("locked")) {
        errorType = "LOCKED";
        message = "MetaMask is locked. Please enter your password to unlock.";
      }

      setState((s) => ({
        ...s,
        isConnecting: false,
        error: message,
        errorType,
        isModalOpen: !silent,
      }));
    }
  }, [finishConnection]);

  const disconnect = useCallback(() => {
    try {
      if (typeof window !== "undefined") {
        localStorage.removeItem(WALLET_MANUAL_CONNECTED_KEY);
      }
    } catch {}

    setState({
      isConnected: false,
      isConnecting: false,
      address: null,
      shortAddress: null,
      chainId: null,
      isCorrectNetwork: false,
      provider: null,
      signer: null,
      contract: null,
      error: null,
      errorType: null,
      isModalOpen: false,
    });
  }, []);

  const switchNetwork = useCallback(async () => {
    const eth = getEthereumProvider();
    if (!eth) return;

    try {
      await eth.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: NETWORK_CONFIG.chainIdHex }],
      });
    } catch (switchError: unknown) {
      const err = switchError as { code?: number };
      if (err.code === 4902) {
        try {
          await eth.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: NETWORK_CONFIG.chainIdHex,
                chainName: NETWORK_CONFIG.networkName,
                nativeCurrency: {
                  name: "Ether",
                  symbol: NETWORK_CONFIG.currencySymbol,
                  decimals: 18,
                },
                rpcUrls: [NETWORK_CONFIG.rpcUrl],
              },
            ],
          });
        } catch (addError) {
          console.error("Failed to add network:", addError);
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleEthereumInitialized = () => {
      setHasMetaMask(true);
    };
    window.addEventListener("ethereum#initialized", handleEthereumInitialized, { once: true });

    const eth = getEthereumProvider();
    if (!eth) return;

    // Strictly require manual connection intent:
    // Only auto-connect if user explicitly clicked connect previously in this browser session.
    const wasManuallyConnected =
      typeof window !== "undefined" &&
      localStorage.getItem(WALLET_MANUAL_CONNECTED_KEY) === "true";

    if (wasManuallyConnected) {
      eth
        .request({ method: "eth_accounts" })
        .then((accounts: unknown) => {
          if (Array.isArray(accounts) && accounts.length > 0) {
            connect({ silent: true });
          } else {
            disconnect();
          }
        })
        .catch(console.error);
    }

    const handleAccountsChanged = (...args: unknown[]) => {
      const isManual =
        typeof window !== "undefined" &&
        localStorage.getItem(WALLET_MANUAL_CONNECTED_KEY) === "true";
      const accounts = args[0] as string[];
      if (!accounts || accounts.length === 0) {
        disconnect();
      } else if (isManual) {
        connect({ silent: true });
      }
    };

    const handleChainChanged = () => {
      const isManual =
        typeof window !== "undefined" &&
        localStorage.getItem(WALLET_MANUAL_CONNECTED_KEY) === "true";
      if (isManual) {
        connect({ silent: true });
      }
    };

    eth.on?.("accountsChanged", handleAccountsChanged);
    eth.on?.("chainChanged", handleChainChanged);

    return () => {
      window.removeEventListener("ethereum#initialized", handleEthereumInitialized);
      eth.removeListener?.("accountsChanged", handleAccountsChanged);
      eth.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [connect, disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    switchNetwork,
    cancelConnect,
    openModal,
    closeModal,
    checkExtension,
    requestPermissions,
    hasMetaMask,
    isBrave,
  };
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const wallet = useWalletValue();
  return <WalletContext.Provider value={wallet}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context) {
    return context;
  }
  return useWalletValue();
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
      isMetaMask?: boolean;
      isBraveWallet?: boolean;
      providers?: unknown[];
    };
  }
}
