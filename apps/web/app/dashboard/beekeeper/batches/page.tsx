"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { honeyApi } from "@/lib/api";
import { useVisibilityPolling } from "@/hooks/useVisibilityPolling";
import Link from "next/link";

import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { MetaMaskIcon } from "@/components/icons/MetaMaskIcon";
import { ExternalLink, Printer, QrCode, Tag, X, Copy, Check, CheckCircle2, AlertCircle, ArrowRight, Building2, FileText } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getDisplayStatus } from "@/app/dashboard/supply-chain/[...slug]/page";
import BeeLoader from "@/components/ui/BeeLoader";
import { getPinataGatewayUrl } from "@/lib/pinata";

export default function BeekeeperBatchesPage() {
  const { user } = useAuth();
  const wallet = useWallet();
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Transfer Modal State
  const [transferModal, setTransferModal] = useState<{
    open: boolean;
    batch: any | null;
  }>({ open: false, batch: null });
  const [drumTagModal, setDrumTagModal] = useState<{
    open: boolean;
    batch: any | null;
  }>({ open: false, batch: null });
  const [copiedSeal, setCopiedSeal] = useState(false);
  const [copiedBatchId, setCopiedBatchId] = useState(false);

  const transferModalRef = useRef<HTMLDivElement>(null);
  const drumTagModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (transferModal.open) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (transferModalRef.current) {
          transferModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [transferModal.open]);

  useEffect(() => {
    if (drumTagModal.open) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (drumTagModalRef.current) {
          drumTagModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [drumTagModal.open]);

  useEffect(() => {
    if (transferModal.open || drumTagModal.open) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setTransferModal({ open: false, batch: null });
          setDrumTagModal({ open: false, batch: null });
        }
      };
      window.addEventListener("keydown", onKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", onKeyDown);
      };
    }
  }, [transferModal.open, drumTagModal.open]);

  // Dynamic Transfer Modal State (Zero Hardcoded Data)
  const [eligibilityData, setEligibilityData] = useState<any | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [eligibilityError, setEligibilityError] = useState<string | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<any | null>(null);
  const [cachedFacilities, setCachedFacilities] = useState<any[]>([]);
  const [transferring, setTransferring] = useState(false);
  const [transferStep, setTransferStep] = useState<
    "IDLE" | "CHECKING_LEDGER" | "WAITING_WALLET" | "SUBMITTING_TX" | "CONFIRMING_DB" | "SUCCESS" | "ERROR"
  >("IDLE");
  const [transferStepMessage, setTransferStepMessage] = useState("");
  const [transferSuccess, setTransferSuccess] = useState<{
    batchId: string;
    facilityName: string;
    quantityKg: string | number;
    honeyType: string;
    nextStage: string;
    txHash: string;
  } | null>(null);
  const [transferError, setTransferError] = useState<string | null>(null);

  const loadBatches = useCallback((isBackground = false, fresh = false) => {
    if (!isBackground) setLoading(true);
    honeyApi
      .getBatches(fresh)
      .then((data) => {
        if (Array.isArray(data)) {
          setBatches(data);
          try {
            localStorage.setItem("honeychain_cache_batches", JSON.stringify(data));
          } catch (e) { }

          // Background pre-warm eligible facilities so modal opens with 0ms delay (only once)
          if (data.length > 0 && cachedFacilities.length === 0) {
            honeyApi
              .getEligibleFacilities(data[0].batchId || data[0].id)
              .then((facData) => {
                if (facData?.facilities && facData.facilities.length > 0) {
                  setCachedFacilities(facData.facilities);
                  try {
                    localStorage.setItem(
                      "honeychain_cache_eligible_facilities",
                      JSON.stringify(facData.facilities)
                    );
                  } catch (e) { }
                }
              })
              .catch(() => { });
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [cachedFacilities.length]);

  // Page-Visibility-Aware Polling (25s visible interval, completely halted when tab is hidden or minimized)
  useVisibilityPolling((isResume?: boolean) => loadBatches(true, Boolean(isResume)), 25000);

  useEffect(() => {
    // 1. Instant Cache Hydration (0ms render)
    try {
      const cached = localStorage.getItem("honeychain_cache_batches");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          setBatches(parsed);
          setLoading(false);
        }
      }
      const cachedFacs = localStorage.getItem("honeychain_cache_eligible_facilities");
      if (cachedFacs) {
        const parsedFacs = JSON.parse(cachedFacs);
        if (Array.isArray(parsedFacs) && parsedFacs.length > 0) {
          setCachedFacilities(parsedFacs);
        }
      }
    } catch (e) { }

    // Multi-tab or manual app data sync event handler
    const handleSync = () => loadBatches(true, true);
    window.addEventListener("honeychain:data-sync", handleSync);

    return () => {
      window.removeEventListener("honeychain:data-sync", handleSync);
    };
  }, [loadBatches]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTransferModal({ open: false, batch: null });
        setDrumTagModal({ open: false, batch: null });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSyncToBlockchain = async (batch: any) => {
    try {
      setLoading(true);
      if (typeof window !== "undefined" && (window as any).ethereum) {
        const { getContractWithSigner } = await import("@/lib/blockchain");
        const { ethers } = await import("ethers");
        const contract = await getContractWithSigner();

        const metadataPayload = JSON.stringify({
          batchId: batch.batchId || batch.id,
          hive: batch.hive?.hiveCode || batch.hiveCode || "UNKNOWN",
          type: batch.honeyType || "Mixed Flora",
          quantity: String(batch.quantityKg || batch.quantity || 0)
        });
        const metadataHash = ethers.keccak256(ethers.toUtf8Bytes(metadataPayload));

        const quantityGrams = Math.floor(Number(batch.quantityKg || batch.quantity || 0) * 1000);
        const harvestTimestamp = Math.floor(new Date(batch.harvestDate || batch.createdAt || Date.now()).getTime() / 1000);

        const exists = await contract.doesBatchExist(batch.batchId || batch.id);
        let finalTxHash = batch.blockchainTx || "0x0000000000000000000000000000000000000000000000000000000000000000";

        if (!exists) {
          const tx = await contract.createBatch(
            batch.batchId || batch.id,
            metadataHash,
            quantityGrams,
            harvestTimestamp
          );

          await tx.wait();
          finalTxHash = tx.hash;
        }

        // Update backend
        await fetch(`/api/batches/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batchId: batch.batchId || batch.id, txHash: finalTxHash, metadataHash })
        });

        alert("Batch synced successfully!");
        window.location.reload(); // Reload the list
      } else {
        alert("MetaMask not found!");
      }
    } catch (err: any) {
      console.error(err);
      // Only alert if they didn't manually reject the transaction
      if (err.code !== 'ACTION_REJECTED' && err.code !== 4001) {
        alert("Sync failed: " + (err.reason || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  const openTransferModal = async (batch: any) => {
    setTransferModal({ open: true, batch });
    setEligibilityError(null);
    setTransferSuccess(null);
    setTransferError(null);
    setTransferStep("IDLE");

    // ⚡ Instant 0ms hydration: if facilities are already cached, render immediately without spinner!
    if (cachedFacilities.length > 0) {
      setEligibilityLoading(false);
      const defaultFac = cachedFacilities.find((f: any) => f.walletAddress) || cachedFacilities[0];
      setSelectedFacility(defaultFac);
      setEligibilityData({
        workflow: {
          currentStage: batch.status || "HARVESTED",
          currentStageLabel: batch.status === "CREATED" ? "Harvested" : (batch.status || "Harvested"),
          nextStage: batch.status === "CREATED" ? "COLLECTION" : "PROCESSING",
          nextStageLabel: batch.status === "CREATED" ? "Collection" : "Processing",
          blockchainStageInt: batch.status === "CREATED" ? 1 : 2,
          isTransferable: batch.status === "HARVESTED" || batch.status === "CREATED",
        },
        facilities: cachedFacilities,
      });
    } else {
      setEligibilityLoading(true);
      setSelectedFacility(null);
      setEligibilityData(null);
    }

    try {
      const data = await honeyApi.getEligibleFacilities(batch.batchId || batch.id);
      setEligibilityData(data);
      if (data.facilities && data.facilities.length > 0) {
        setCachedFacilities(data.facilities);
        try {
          localStorage.setItem(
            "honeychain_cache_eligible_facilities",
            JSON.stringify(data.facilities)
          );
        } catch (e) { }
        setSelectedFacility((prev: any) => {
          if (prev && data.facilities.some((f: any) => f.id === prev.id)) return prev;
          return data.facilities.find((f: any) => f.walletAddress) || data.facilities[0];
        });
      }
    } catch (err: any) {
      console.error("Failed to load eligible facilities:", err);
      if (cachedFacilities.length === 0) {
        setEligibilityError(err.message || "Failed to load eligible destination facilities.");
      }
    } finally {
      setEligibilityLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedFacility || !transferModal.batch) return;

    const batchId = transferModal.batch.batchId || transferModal.batch.id;
    setTransferring(true);
    setTransferError(null);

    let contract: any = null;
    try {
      setTransferStep("CHECKING_LEDGER");
      setTransferStepMessage("Preparing…");

      const { getContractWithSigner } = await import("@/lib/blockchain");
      const { ethers } = await import("ethers");
      contract = await getContractWithSigner();

      // Check on-chain existence and transfer readiness
      const exists = await contract.doesBatchExist(batchId);
      if (exists) {
        const onChainBatch = await contract.getBatch(batchId);
        if (onChainBatch.isTransferPending) {
          setTransferStep("ERROR");
          setTransferError(
            `A transfer is already pending for batch ${batchId} on the blockchain. The destination facility must accept custody (or the pending transfer must be rejected) before you can initiate another transfer.`
          );
          return;
        }
      } else {
        setTransferStepMessage("Preparing blockchain record…");
        const metadataPayload = JSON.stringify({
          batchId,
          hive: transferModal.batch.hive?.hiveCode || transferModal.batch.hiveCode || "UNKNOWN",
          type: transferModal.batch.honeyType || "Mixed Flora",
          quantity: String(transferModal.batch.quantityKg || transferModal.batch.quantity || 0),
        });
        const metadataHash = ethers.keccak256(ethers.toUtf8Bytes(metadataPayload));
        const quantityGrams = Math.floor(
          Number(transferModal.batch.quantityKg || transferModal.batch.quantity || 0) * 1000
        );
        const harvestTimestamp = Math.floor(
          new Date(
            transferModal.batch.harvestDate || transferModal.batch.createdAt || Date.now()
          ).getTime() / 1000
        );

        setTransferStepMessage("Please approve batch creation in MetaMask…");
        const regTx = await contract.createBatch(
          batchId,
          metadataHash,
          quantityGrams,
          harvestTimestamp
        );
        setTransferStepMessage("Registering batch on Ethereum Sepolia (~12-15s)…");
        await regTx.wait();

        // Sync registration to DB
        await fetch(`/api/batches/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ batchId, txHash: regTx.hash, metadataHash }),
        });
      }

      setTransferStep("WAITING_WALLET");
      setTransferStepMessage("Please approve transaction in MetaMask…");

      if (!selectedFacility?.walletAddress) {
        setTransferError(`Cannot transfer to ${selectedFacility?.name || "selected facility"}: MetaMask wallet is not linked yet.`);
        return;
      }

      const recipientAddress = selectedFacility.walletAddress.toLowerCase();
      const blockchainStageInt = eligibilityData?.workflow?.blockchainStageInt ?? 1;

      const tx = await contract.initiateTransfer(
        batchId,
        recipientAddress,
        blockchainStageInt
      );

      setTransferStep("SUBMITTING_TX");
      setTransferStepMessage("Mining block on Ethereum Sepolia (~12-15s)…");
      await tx.wait();

      setTransferStep("CONFIRMING_DB");
      setTransferStepMessage("Recording cryptographic custody lineage…");

      await honeyApi.transferBatch(batchId, {
        recipientWallet: recipientAddress,
        txHash: tx.hash,
        stage: eligibilityData?.workflow?.nextStage || "PROCESSING",
        action: "INITIATE",
        location: selectedFacility.facilityType || "KVIC Common Facility Centre (CFC)",
        notes: `Custody Transfer initiated to ${selectedFacility.name}`,
      });

      setTransferStep("SUCCESS");
      setTransferSuccess({
        batchId,
        facilityName: selectedFacility.name,
        quantityKg: transferModal.batch.quantityKg || transferModal.batch.quantity || "2.3",
        honeyType: transferModal.batch.honeyType || "Pure Honey",
        nextStage: eligibilityData?.workflow?.nextStageLabel || "Processing",
        txHash: tx.hash,
      });

      // Background reload so batches list updates
      loadBatches(true);
    } catch (err: any) {
      console.error("Transfer failed:", err);
      setTransferStep("ERROR");
      try {
        const { parseBlockchainError } = await import("@/lib/blockchain");
        const parsed = parseBlockchainError(err, contract);
        setTransferError(parsed);
      } catch {
        setTransferError(err?.reason || err?.message || "Couldn't send this batch right now.");
      }
    } finally {
      setTransferring(false);
    }
  };

  const roleIcon = (role: string) => {
    const map: Record<string, string> = {
      PROCESSOR: "🏭",
      LAB: "🧪",
      DISTRIBUTOR: "🚚",
      WHOLESALER: "🛒",
      RETAILER: "🏪",
      BEEKEEPER: "🐝",
      ADMIN: "👑",
    };
    return map[role] || "👤";
  };

  const roleColor = (role: string) => {
    const map: Record<string, string> = {
      PROCESSOR: "bg-blue-50 text-blue-700 border-blue-200",
      LAB: "bg-purple-50 text-purple-700 border-purple-200",
      DISTRIBUTOR: "bg-indigo-50 text-indigo-700 border-indigo-200",
      WHOLESALER: "bg-teal-50 text-teal-700 border-teal-200",
      RETAILER: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
    return map[role] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">My Honey Batches</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Immutable raw harvest records, KVIC custody transfers & bulk drum tags
          </p>
        </div>
        <Link
          href="/dashboard/beekeeper/harvest"
          className="btn-primary !min-h-0 !text-xs !py-2 !px-4 shadow-sm whitespace-nowrap w-full sm:w-auto text-center justify-center shrink-0"
        >
          + Create New Batch
        </Link>
      </div>

      {loading ? (
        <BeeLoader fullScreen={false} message="Loading Batches from Ledger..." />
      ) : batches.length === 0 ? (
        <div className="card p-8 sm:p-12 text-center bg-white border border-dashed border-amber-300 flex flex-col items-center justify-center">
          <span className="text-4xl mb-3">🍯</span>
          <h3 className="text-lg font-bold text-gray-800 mb-1">No Honey Batches Found</h3>
          <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
            You haven't harvested or registered any honey batches on the blockchain yet.
          </p>
          <Link
            href="/dashboard/beekeeper/harvest"
            className="btn-primary !text-xs !py-2.5 sm:!py-2 !px-5 shadow-sm w-full sm:w-auto text-center justify-center"
          >
            + Create New Batch
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden bg-white !p-0 sm:!p-4">
          <div className="divide-y divide-gray-100">
            {batches.map((batch) => {
              const events = batch.events || [];
              const lastEvent = events[events.length - 1];
              const isPendingForMe = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === user?.id;
              const isPendingForOther = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId !== user?.id;

              return (
                <div key={batch.id} className="p-4 sm:p-5 hover:bg-amber-50/30 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3 w-full md:w-auto justify-between">
                      <span className="font-mono text-sm font-bold text-amber-900">
                        {batch.batchId || batch.id}
                      </span>
                      <span className="badge badge-verified !min-h-[auto] md:!text-[14px] !text-[10px] !font-bold">{getDisplayStatus(batch, user)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full md:w-auto mt-2 md:mt-0">
                      {!batch.metadataHash && (
                        <button
                          onClick={() => handleSyncToBlockchain(batch)}
                          className="w-full sm:w-auto justify-center px-3 py-2 sm:py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                          disabled={loading}
                        >
                          {loading ? "Syncing..." : "Sync to Ledger 🔄"}
                        </button>
                      )}
                      {batch.qualityTests && batch.qualityTests.length > 0 && (
                        <a
                          href={
                            getPinataGatewayUrl(
                              batch.qualityTests[batch.qualityTests.length - 1].reportUrl ||
                              batch.qualityTests[batch.qualityTests.length - 1].reportHash ||
                              batch.qualityCertificate
                            ) || "#"
                          }
                          target="_blank"
                          rel="noreferrer"
                          className="w-full sm:w-auto justify-center px-3 py-2 sm:py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg sm:rounded-full transition-colors shadow-2xs inline-flex items-center gap-1.5"
                          title="View Lab Report on Pinata IPFS"
                        >
                          <FileText className="w-3.5 h-3.5 text-purple-600" />
                          <span>View Lab Report</span>
                          <ExternalLink size={11} className="text-purple-500" />
                        </a>
                      )}
                      {batch.status === "CREATED" || batch.status === "HARVESTED" ? (
                        isPendingForOther ? (
                          <span
                            className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-300 rounded-lg sm:max-w-[200px]"
                            title={`Awaiting acceptance from ${lastEvent?.actor?.name || 'User'} (${lastEvent?.actor?.role || 'Unknown'})`}
                          >
                            <span className="shrink-0">⏳</span>
                            <span className="truncate">Awaiting: {lastEvent?.actor?.name || "KVIC CFC"}</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => openTransferModal(batch)}
                            className="w-full sm:w-auto justify-center px-3.5 py-2.5 sm:py-1.5 text-xs font-extrabold text-white bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg shadow-xs hover:shadow transition-all inline-flex items-center gap-1.5 active:scale-[0.98] cursor-pointer"
                            title="Initiate 2-Step KVIC Custody Transfer to Certified Processing Plant"
                          >
                            <span>Initiate Transfer</span>
                            <span>📤</span>
                          </button>
                        )
                      ) : null}

                      {/* Bulk Drum Tag Modal Trigger (Physical Can / Drum Gate Pass) */}
                      <button
                        onClick={() => setDrumTagModal({ open: true, batch })}
                        className="flex-1 sm:flex-none justify-center px-3 py-2 sm:py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                        title="Open KVIC Bulk Transit Drum Tag & Gate Pass QR"
                      >
                        <Tag size={12} className="text-amber-700" />
                        <span>Drum Tag</span>
                      </button>

                      {/* Stakeholder Audit Link */}
                      <Link
                        href={`/verify/${batch.batchId || batch.id}`}
                        target="_blank"
                        className="flex-1 sm:flex-none justify-center px-3 py-2 sm:py-1.5 text-xs font-semibold text-purple-900 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                        title="View technical blockchain audit ledger"
                      >
                        <span>Audit Ledger</span>
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs text-gray-600 mt-3">
                    <div>
                      <span className="text-gray-400">Honey Flora:</span>
                      <p className="font-semibold text-gray-800 mt-0.5 break-words">
                        {batch.honeyType || "Mixed Flora"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">Harvest Quantity:</span>
                      <p className="font-semibold text-gray-800 mt-0.5">
                        {batch.quantityKg || batch.quantity} KG
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">Source Hive:</span>
                      <p className="font-semibold text-gray-800 mt-0.5 truncate" title={batch.hive?.hiveCode || batch.hiveCode || "Deleted Hive"}>
                        {batch.hive?.hiveCode || batch.hiveCode || "Deleted Hive"}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-400">Trust Score:</span>
                      <p
                        className={`font-bold mt-0.5 ${
                          (batch.trustScore ?? 0) >= 90
                            ? "text-emerald-700"
                            : (batch.trustScore ?? 0) >= 60
                            ? "text-amber-700"
                            : "text-rose-600"
                        }`}
                      >
                        {batch.trustScore != null ? `${batch.trustScore}/100` : "Calculating..."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between gap-2 text-[11px] text-gray-400">
                    <span className="font-mono truncate max-w-[170px] sm:max-w-[280px]" title={batch.blockchainTx || batch.transactionHash || "Pending..."}>
                      Tx: {batch.blockchainTx || batch.transactionHash || "Pending..."}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">
                      Harvested:{" "}
                      {new Date(
                        batch.createdAt || batch.harvestDate || Date.now()
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── "Send the Honey" Modal ── */}
      {transferModal.open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 overflow-y-auto p-3 sm:p-4 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget && !transferring) {
              setTransferModal({ open: false, batch: null });
              setTransferSuccess(null);
              setTransferError(null);
              setTransferStep("IDLE");
            }
          }}
        >
          <div ref={transferModalRef} className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-amber-100/80 my-auto max-h-[94vh] flex flex-col">
            {/* Header */}
            <div className="p-4 px-5 sm:px-6 border-b border-gray-100 flex items-center justify-between shrink-0">
              <h2 className="text-base font-bold text-gray-900">Send this batch</h2>
              <button
                onClick={() => {
                  setTransferModal({ open: false, batch: null });
                  setTransferSuccess(null);
                  setTransferError(null);
                  setTransferStep("IDLE");
                }}
                disabled={transferring}
                className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              {transferSuccess ? (
                /* ── SUCCESS STATE ── */
                <div className="text-center py-2 space-y-5 animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
                    ✓
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Honey is on its way!</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {transferSuccess.quantityKg} KG {transferSuccess.honeyType}
                    </p>
                  </div>

                  {/* Destination Summary Card */}
                  <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 text-center space-y-1">
                    <div className="text-[11px] text-gray-400 uppercase tracking-wider font-semibold">Destination</div>
                    <div className="text-sm font-bold text-gray-900 flex items-center justify-center gap-1.5">
                      <span>🏭</span>
                      <span>{transferSuccess.facilityName}</span>
                    </div>
                    <div className="inline-block mt-1 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      Next step: {transferSuccess.nextStage}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      onClick={() => {
                        setTransferModal({ open: false, batch: null });
                        setTransferSuccess(null);
                        setTransferStep("IDLE");
                        loadBatches();
                      }}
                      className="w-full py-2.5 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-colors shadow-xs cursor-pointer"
                    >
                      Done
                    </button>
                    <Link
                      href={`/verify/${transferSuccess.batchId}`}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-1 text-[11px] text-purple-700 hover:text-purple-900 font-medium"
                    >
                      <span>View audit ledger</span>
                      <ExternalLink size={11} />
                    </Link>
                  </div>
                </div>
              ) : transferring ? (
                /* ── "CRAZY" SUPPLY-CHAIN MOTION DURING SENDING ── */
                <div className="text-center py-6 space-y-6 animate-in fade-in duration-200">
                  {/* Motion Track */}
                  <div className="flex items-center justify-between px-2 relative">
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-2xl shadow-xs animate-pulse">
                      🍯
                    </div>

                    {/* Smooth glowing transit trail with animated honey droplet */}
                    <div className="flex-1 mx-3 relative h-2 bg-amber-100 rounded-full overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 opacity-40" />
                      <div className="w-7 h-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 animate-honey-glide shadow-sm" />
                    </div>

                    <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl">
                      🏭
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-bold text-gray-900">{transferStepMessage || "Sending honey…"}</p>
                    <p className="text-xs text-gray-500">
                      To {selectedFacility?.name || "Processing Facility"}
                    </p>
                  </div>
                </div>
              ) : transferError ? (
                /* ── ERROR STATE ── */
                <div className="text-center py-4 space-y-4 animate-in fade-in duration-150">
                  <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-xl">
                    ✕
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900">Couldn&apos;t send this batch</h3>
                    <p className="text-xs text-red-600 mt-1 px-2">{transferError}</p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTransferError(null);
                        setTransferStep("IDLE");
                      }}
                      className="flex-1 py-2 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Try Again
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTransferModal({ open: false, batch: null });
                        setTransferError(null);
                        setTransferStep("IDLE");
                      }}
                      className="flex-1 py-2 text-xs font-semibold text-gray-500 hover:bg-gray-50 border border-gray-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                /* ── MAIN "SEND THE HONEY" JOURNEY ── */
                <div className="space-y-4">
                  {/* 1. What am I sending? */}
                  <div className="text-center p-4 bg-amber-50/60 border border-amber-200/70 rounded-2xl">
                    <span className="text-3xl font-extrabold text-amber-950 block">
                      🍯 {transferModal.batch?.quantityKg || transferModal.batch?.quantity} KG
                    </span>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {transferModal.batch?.honeyType || "Pure Honey"}
                    </p>
                    <span className="text-[11px] font-mono text-gray-500 mt-0.5 inline-block">
                      {transferModal.batch?.batchId}
                    </span>
                  </div>

                  {/* Flow Connector Arrow */}
                  <div className="flex flex-col items-center justify-center text-center">
                    <span className="text-gray-400 text-base leading-none">↓</span>
                    <span className="mt-1 text-[11px] font-bold text-amber-900 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-200">
                      Ready for {eligibilityData?.workflow?.nextStageLabel || "Processing"}
                    </span>
                  </div>

                  {/* 2. Where is it going? */}
                  <div>
                    {eligibilityLoading ? (
                      <div className="p-4 rounded-2xl border border-gray-100 bg-gray-50 text-center">
                        <div className="animate-spin h-4 w-4 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-1.5" />
                        <p className="text-xs text-gray-400">Finding eligible facility…</p>
                      </div>
                    ) : !eligibilityData?.facilities || eligibilityData.facilities.length === 0 ? (
                      <div className="p-4 rounded-2xl border border-dashed border-amber-200 bg-amber-50/40 text-center">
                        <p className="text-xs font-semibold text-gray-800">
                          No eligible processing facility is available right now.
                        </p>
                        <p className="text-[11px] text-gray-500 mt-1">
                          {eligibilityData?.workflow?.blockReason || "Please check back once a facility is active."}
                        </p>
                      </div>
                    ) : eligibilityData.facilities.length === 1 ? (
                      /* Single Eligible Facility - Clean Auto Selected Card */
                      <div className="p-3.5 rounded-2xl border-2 border-amber-400 bg-amber-50/70 flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl shrink-0">🏭</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="text-xs font-bold text-gray-900 truncate">
                                {eligibilityData.facilities[0].name}
                              </p>
                              {eligibilityData.facilities[0].walletAddress ? (
                                <span className="text-[10px] text-emerald-700 bg-emerald-100/70 px-1.5 py-0.5 rounded font-mono">
                                  {eligibilityData.facilities[0].walletAddress.slice(0, 6)}...{eligibilityData.facilities[0].walletAddress.slice(-4)}
                                </span>
                              ) : (
                                <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded font-medium">
                                  Wallet Unlinked
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-gray-500 truncate">
                              {eligibilityData.facilities[0].certificationStatus || "Authorized facility"} • {eligibilityData.facilities[0].location}
                            </p>
                          </div>
                        </div>
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs shrink-0 font-bold">
                          ✓
                        </span>
                      </div>
                    ) : (
                      /* Multiple Eligible Facilities - Radio Cards */
                      <div className="space-y-2">
                        <div className="flex items-center justify-between px-0.5">
                          <p className="text-[11px] font-semibold text-gray-700">
                            Select Processing Facility ({eligibilityData.facilities.length} available)
                          </p>
                          <span className="text-[10px] text-amber-800 bg-amber-100/80 font-semibold px-2 py-0.5 rounded-full border border-amber-200">
                            KVIC Network
                          </span>
                        </div>
                        <div className="space-y-2 max-h-52 overflow-y-auto pr-0.5">
                          {eligibilityData.facilities.map((fac: any) => {
                            const isSelected = selectedFacility?.id === fac.id;
                            const hasWallet = Boolean(fac.walletAddress);
                            return (
                              <div
                                key={fac.id}
                                onClick={() => setSelectedFacility(fac)}
                                className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${isSelected
                                  ? "border-amber-500 bg-amber-50/80 shadow-xs ring-1 ring-amber-400"
                                  : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                                  }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="text-xl shrink-0">🏭</span>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <p className="text-xs font-bold text-gray-900 truncate">
                                        {fac.name}
                                      </p>
                                      {hasWallet ? (
                                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-mono">
                                          {fac.walletAddress.slice(0, 6)}...{fac.walletAddress.slice(-4)}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-medium">
                                          Unlinked Wallet
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-gray-500 truncate">
                                      {fac.certificationStatus || "Authorized facility"} • {fac.location}
                                    </p>
                                  </div>
                                </div>
                                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? "border-amber-600 bg-amber-600" : "border-gray-300"
                                  }`}>
                                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected Facility Unlinked Wallet Warning */}
                  {selectedFacility && !selectedFacility.walletAddress && (
                    <div className="p-2.5 bg-amber-50/90 border border-amber-300/80 rounded-xl text-center text-xs text-amber-900 space-y-1">
                      <div className="font-semibold flex items-center justify-center gap-1.5">
                        <span>⚠️</span>
                        <span>{selectedFacility.name} has not linked MetaMask</span>
                      </div>
                      <p className="text-[11px] text-amber-800">
                        An active Ethereum wallet address is mandatory for on-chain custody handover. Please choose another facility or link this wallet in the Dev Control Center.
                      </p>
                    </div>
                  )}

                  {/* 3. What happens next? */}
                  <p className="text-[11px] text-gray-500 text-center">
                    This batch will move to the processing stage.
                  </p>

                  {/* Ineligible Blocked Note */}
                  {eligibilityData && !eligibilityData.workflow?.isTransferable && (
                    <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl text-center text-xs text-amber-900">
                      {eligibilityData.workflow.blockReason || "This batch cannot be transferred right now."}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-2 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTransferModal({ open: false, batch: null });
                        setTransferError(null);
                      }}
                      className="flex-1 py-2.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={!wallet.isConnected ? () => wallet.connect() : handleTransfer}
                      disabled={
                        transferring ||
                        eligibilityLoading ||
                        !selectedFacility ||
                        !selectedFacility.walletAddress ||
                        (eligibilityData && !eligibilityData.workflow?.isTransferable)
                      }
                      className="flex-1 py-2.5 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-xl shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {!wallet.isConnected ? (
                        <>
                          <MetaMaskIcon className="w-3.5 h-3.5" />
                          <span>Connect Wallet</span>
                        </>
                      ) : !selectedFacility?.walletAddress ? (
                        <span>Wallet Required</span>
                      ) : (
                        <span>Send Honey 🍯</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Drum Tag & Transit Gate Pass Modal ── */}
      {drumTagModal.open && drumTagModal.batch && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 overflow-y-auto p-3 sm:p-4 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDrumTagModal({ open: false, batch: null });
            }
          }}
        >
          <div ref={drumTagModalRef} className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto max-h-[94vh] flex flex-col">
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏷️</span>
                <div>
                  <h2 className="text-base font-bold text-gray-900">KVIC Bulk Transit Drum Tag</h2>
                  <p className="text-[11px] text-gray-500">
                    Official Raw Honey Gate Pass • Digital Chain of Custody
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDrumTagModal({ open: false, batch: null })}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Tag Body */}
            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
              <div className="border-2 border-dashed border-amber-300 bg-amber-50/40 rounded-2xl p-4 sm:p-5 text-center space-y-3">
                <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-800">
                  <span>🏛️ KVIC HONEY MISSION</span>
                  <span>•</span>
                  <span>RAW BATCH DRUM</span>
                </div>

                {/* QR Code */}
                <div className="inline-block p-3 bg-white rounded-xl shadow-xs border border-amber-200">
                  <QRCodeSVG
                    value={
                      typeof window !== "undefined"
                        ? `${window.location.origin}/trace/${drumTagModal.batch.batchId || drumTagModal.batch.id}`
                        : `${process.env.NEXT_PUBLIC_APP_URL || "https://honey-chain-team-vanguard15.vercel.app"}/trace/${drumTagModal.batch.batchId || drumTagModal.batch.id}`
                    }
                    size={160}
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23d97706'><path d='M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z'/><path d='M12 6a3 3 0 0 1 3 3c0 2-3 5-3 5s-3-3-3-5a3 3 0 0 1 3-3z' fill='%23ffffff'/></svg>",
                      height: 28,
                      width: 28,
                      excavate: true,
                    }}
                  />
                </div>

                {/* Trace Batch Direct Action */}
                <div className="flex justify-center print:hidden">
                  <Link
                    href={`/trace/${drumTagModal.batch.batchId || drumTagModal.batch.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs hover:shadow hover:scale-105 cursor-pointer"
                  >
                    <span>Trace Batch</span>
                    <ExternalLink size={12} />
                  </Link>
                </div>

                <div>
                  <div className="font-mono text-sm font-black text-gray-900">
                    {drumTagModal.batch.batchId || drumTagModal.batch.id}
                  </div>
                  <div className="inline-flex items-center gap-1.5 mt-1 bg-amber-100/90 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold">
                    <span>SEAL:</span>
                    <span>
                      {`KVIC-DRUM-${(drumTagModal.batch.batchId || "").replace(/[^0-9]/g, "").slice(-6) || "998201"}`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-amber-200 text-xs">
                  <div>
                    <span className="text-gray-500 text-[10px] block">Net Biomass</span>
                    <span className="font-bold text-gray-900">
                      {drumTagModal.batch.quantityKg || drumTagModal.batch.quantity} KG (Raw)
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">Honey Flora</span>
                    <span className="font-bold text-gray-900 truncate block">
                      {drumTagModal.batch.honeyType || "Mixed Flora"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">Source Hive</span>
                    <span className="font-bold text-gray-900 truncate block" title={drumTagModal.batch.hive?.hiveCode || drumTagModal.batch.hiveCode || "Apiary Hive"}>
                      {drumTagModal.batch.hive?.hiveCode || drumTagModal.batch.hiveCode || "Apiary Hive"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[10px] block">Stage</span>
                    <span className="font-bold text-emerald-700">Raw Harvest</span>
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-gray-500 text-center leading-relaxed">
                Affix this tag to raw honey cans/drums. The KVIC collection driver or CFC receiving operator scans this QR during custody handshake.
              </p>
            </div>

            {/* Footer */}
            <div className="p-3.5 sm:p-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-end gap-2 shrink-0">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") window.print();
                  }}
                  className="flex-1 sm:flex-none justify-center px-3.5 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Printer size={13} />
                  <span>Print Tag</span>
                </button>
                <button
                  onClick={() => setDrumTagModal({ open: false, batch: null })}
                  className="flex-1 sm:flex-none justify-center px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-2xs cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
