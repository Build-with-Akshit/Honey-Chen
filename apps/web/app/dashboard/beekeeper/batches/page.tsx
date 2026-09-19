"use client";

import { useState, useEffect } from "react";
import { honeyApi } from "@/lib/api";
import Link from "next/link";

import { useAuth } from "@/hooks/useAuth";
import { ExternalLink, Printer, QrCode, Tag, X, Copy, Check } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getDisplayStatus } from "@/app/dashboard/supply-chain/[...slug]/page";

export default function BeekeeperBatchesPage() {
  const { user } = useAuth();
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
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [selectedStage, setSelectedStage] = useState("1");
  const [transferring, setTransferring] = useState(false);

  const loadBatches = (isBackground = false) => {
    if (!isBackground) setLoading(true);
    honeyApi
      .getBatches()
      .then((data) => {
        if (Array.isArray(data)) {
          setBatches(data);
          try {
            localStorage.setItem("honeychain_cache_batches", JSON.stringify(data));
          } catch (e) {}
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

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
    } catch (e) {}

    // 2. Fetch immediately
    loadBatches(true);

    // 3. Real-time live polling & sync
    const interval = setInterval(() => loadBatches(true), 4000);
    const handleSync = () => loadBatches(true);
    window.addEventListener("focus", handleSync);
    window.addEventListener("honeychain:data-sync", handleSync);
    document.addEventListener("visibilitychange", handleSync);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("honeychain:data-sync", handleSync);
      document.removeEventListener("visibilitychange", handleSync);
    };
  }, []);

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
    setSelectedUser(null);
    setSelectedStage("1");
    setUsersLoading(true);
    try {
      // 🏛️ KVIC Protocol: Beekeeper raw honey can ONLY be transferred to certified KVIC Processors
      const data = await honeyApi.getUsers({ role: "PROCESSOR" });
      setUsers(data || []);
    } catch (err) {
      console.error("Failed to fetch processors:", err);
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!selectedUser || !transferModal.batch) return;

    // 🏛️ KVIC Protocol: Raw honey custody transfer is strictly Stage 2 (Processing)
    const blockchainStageInt = 2; // SupplyChainStage.Processing in HoneyChain.sol
    const dbStage = "PROCESSING";

    setTransferring(true);
    try {
      const { getContractWithSigner } = await import("@/lib/blockchain");
      const contract = await getContractWithSigner();
      
      const exists = await contract.doesBatchExist(transferModal.batch.batchId);
      if (!exists) {
        alert("❌ This batch is not registered on the blockchain! \n\nPlease click the 'Sync to Ledger 🔄' button for this batch to register it before initiating a transfer.");
        setTransferring(false);
        return;
      }

      alert("Please approve the INITIATE TRANSFER transaction in MetaMask.");
      // Pass lowercased address to bypass strict ethers.js checksum validation for dummy DB data
      const recipientAddress = selectedUser.walletAddress.toLowerCase();
      const tx = await contract.initiateTransfer(
        transferModal.batch.batchId,
        recipientAddress,
        blockchainStageInt
      );
      await tx.wait();

      await honeyApi.transferBatch(transferModal.batch.batchId, {
        recipientWallet: recipientAddress,
        txHash: tx.hash,
        stage: dbStage,
        action: "INITIATE",
        location: "KVIC Common Facility Centre (CFC)",
        notes: `KVIC Custody Transfer initiated to ${selectedUser.name} (Processing Facility)`,
      });

      setTransferModal({ open: false, batch: null });
      setTimeout(() => {
        alert(`✅ KVIC Handshake initiated to ${selectedUser.name}!\n\nWaiting for the Common Facility Centre to accept receipt on their dashboard.`);
        window.location.reload();
      }, 100);
    } catch (err: any) {
      console.error(err);
      alert("Transfer failed: " + (err.reason || err.message));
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Honey Batches</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Immutable raw harvest records, KVIC custody transfers & bulk drum tags
          </p>
        </div>
        <Link href="/dashboard/beekeeper/harvest" className="btn-primary text-xs py-2 px-4 shadow-sm">
          + Create New Batch
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">
          <div className="animate-spin h-7 w-7 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-xs">Loading Batches from Ledger...</p>
        </div>
      ) : batches.length === 0 ? (
        <div className="card p-12 text-center bg-white border border-dashed border-amber-300 flex flex-col items-center justify-center">
          <span className="text-4xl mb-3">🍯</span>
          <h3 className="text-lg font-bold text-gray-800 mb-1">No Honey Batches Found</h3>
          <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
            You haven't harvested or registered any honey batches on the blockchain yet.
          </p>
          <Link href="/dashboard/beekeeper/harvest" className="btn-primary text-xs py-2 px-5 shadow-sm">
            + Create New Batch
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden bg-white">
          <div className="divide-y divide-gray-100">
            {batches.map((batch) => {
              const events = batch.events || [];
              const lastEvent = events[events.length - 1];
              const isPendingForMe = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === user?.id;
              const isPendingForOther = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId !== user?.id;

              return (
              <div key={batch.id} className="p-5 hover:bg-amber-50/30 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-amber-900">
                      {batch.batchId || batch.id}
                    </span>
                    <span className="badge badge-verified text-[10px]">{getDisplayStatus(batch, user)}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!batch.metadataHash && (
                      <button
                        onClick={() => handleSyncToBlockchain(batch)}
                        className="px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer"
                        disabled={loading}
                      >
                        {loading ? "Syncing..." : "Sync to Ledger 🔄"}
                      </button>
                    )}
                    {batch.qualityTests && batch.qualityTests.length > 0 && (
                      <a
                        href={batch.qualityTests[batch.qualityTests.length - 1].reportUrl || `https://gateway.pinata.cloud/ipfs/${batch.qualityTests[batch.qualityTests.length - 1].reportHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                      >
                        Certificate 📝
                      </a>
                    )}
                    {batch.status === "CREATED" || batch.status === "HARVESTED" ? (
                      isPendingForOther ? (
                        <span 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-300 rounded-lg max-w-[200px]" 
                          title={`Awaiting acceptance from ${lastEvent?.actor?.name || 'User'} (${lastEvent?.actor?.role || 'Unknown'})`}
                        >
                          <span className="shrink-0">⏳</span>
                          <span className="truncate">Awaiting: {lastEvent?.actor?.name || "KVIC CFC"}</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => openTransferModal(batch)}
                          className="px-3.5 py-1.5 text-xs font-extrabold text-white bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg shadow-xs hover:shadow transition-all inline-flex items-center gap-1.5 active:scale-[0.98] cursor-pointer"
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
                      className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                      title="Open KVIC Bulk Transit Drum Tag & Gate Pass QR"
                    >
                      <Tag size={12} className="text-amber-700" />
                      <span>Drum Tag</span>
                    </button>

                    {/* Cryptographic Audit Ledger */}
                    <Link
                      href={`/verify/${batch.batchId || batch.id}`}
                      target="_blank"
                      className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                      title="Open Stakeholder Cryptographic Audit Ledger"
                    >
                      <span>Audit Ledger</span>
                      <span>🔐</span>
                    </Link>

                    {/* Subtle Trace Preview Link for Evaluation / Demos */}
                    <Link
                      href={`/trace/${batch.batchId || batch.id}`}
                      target="_blank"
                      className="px-2.5 py-1.5 text-xs font-medium text-gray-500 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors inline-flex items-center gap-1"
                      title="Preview how this raw batch appears in the public trace ledger"
                    >
                      <span>Public Trace</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-gray-600 mt-3">
                  <div>
                    <span className="text-gray-400">Honey Flora:</span>
                    <p className="font-semibold text-gray-800 mt-0.5">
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
                    <p className="font-semibold text-gray-800 mt-0.5">
                      {batch.hive?.hiveCode || batch.hiveCode || "Deleted Hive"}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400">Trust Score:</span>
                    <p className="font-bold text-amber-700 mt-0.5">
                      {batch.trustScore || 95}/100
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                  <span className="font-mono truncate max-w-[280px]">
                    Tx: {batch.blockchainTx || batch.transactionHash || "Pending..."}
                  </span>
                  <span>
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

      {/* ── Transfer Modal ── */}
      {transferModal.open && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏛️</span>
                    <h2 className="text-lg font-bold text-gray-900">KVIC Custody Transfer</h2>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full">
                      SIH PS 26021
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Handshake transfer for batch{" "}
                    <span className="font-mono font-bold text-amber-800">
                      {transferModal.batch?.batchId}
                    </span>
                  </p>
                </div>
                <button
                  onClick={() => setTransferModal({ open: false, batch: null })}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* KVIC Protocol Explanatory Callout */}
              <div className="mt-3.5 p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl">
                <div className="flex items-start gap-2">
                  <span className="text-amber-600 text-sm mt-0.5">📜</span>
                  <div className="text-[11px] text-amber-900 leading-relaxed">
                    <span className="font-bold">KVIC Honey Mission Mandate:</span> Raw comb honey contains moisture (&gt;20%) and wax particles. Under national standards, raw harvest must be delivered to an authorized <strong>Common Facility Centre (CFC) / Processing Plant</strong> for cold micro-filtration (&lt;45°C) before distribution.
                  </div>
                </div>
              </div>

              {/* Visual Pipeline Step Indicator */}
              <div className="mt-3 flex items-center justify-between text-[10px] font-semibold bg-white/70 p-2 rounded-xl border border-amber-100">
                <div className="flex items-center gap-1 text-emerald-700">
                  <span>✓</span>
                  <span>1. Harvested</span>
                </div>
                <span className="text-gray-300">➔</span>
                <div className="flex items-center gap-1 text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md font-bold ring-1 ring-amber-300">
                  <span>🏭</span>
                  <span>2. KVIC Processing</span>
                </div>
                <span className="text-gray-300">➔</span>
                <div className="text-gray-400">3. Lab Test</div>
                <span className="text-gray-300">➔</span>
                <div className="text-gray-400">4. Retail</div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              {/* Recipient Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-gray-700">
                    Authorized KVIC Processing Plant (CFC)
                  </label>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    🔒 Processors Only
                  </span>
                </div>

                {usersLoading ? (
                  <div className="p-6 text-center">
                    <div className="animate-spin h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Fetching verified KVIC processors...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl">
                    <span className="text-2xl mb-1 block">🏭</span>
                    <p className="text-sm font-semibold text-gray-700">No registered KVIC Processing Plants found.</p>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                      Please ensure your local KVIC Common Facility Centre (CFC) has registered on HoneyChain and connected their MetaMask wallet.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedUser(u)}
                        className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all text-left ${
                          selectedUser?.id === u.id
                            ? "border-amber-500 bg-amber-50/80 shadow-sm"
                            : "border-gray-100 hover:border-amber-200 hover:bg-amber-50/30"
                        }`}
                      >
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-xl shrink-0 border border-amber-200/60 shadow-xs">
                          🏭
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-gray-900 truncate">{u.name}</p>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                              CERTIFIED CFC
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-medium text-gray-500">
                              KVIC Facility Node
                            </span>
                            <span className="text-[10px] font-mono text-gray-400 truncate">
                              {u.walletAddress?.slice(0, 6)}...{u.walletAddress?.slice(-4)}
                            </span>
                          </div>
                        </div>
                        {selectedUser?.id === u.id && (
                          <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
                            ✓
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Locked Mandatory Stage Display */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Transfer to Stage
                </label>
                <div className="p-3.5 bg-gradient-to-r from-amber-50/80 to-orange-50/60 border border-amber-200 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏭</span>
                    <div>
                      <p className="text-xs font-bold text-amber-950">
                        Stage 2: Processing (CFC Intake)
                      </p>
                      <p className="text-[10px] text-amber-800/80 mt-0.5">
                        Mandatory next step: Scientific cold-filtration & settling
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-800 bg-white/90 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1 shadow-xs">
                    <span>🔒</span> Locked by Protocol
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 mt-1 pl-1">
                  * Raw honey cannot bypass processing or be dispatched directly to retail shelves.
                </p>
              </div>

              {/* Selected User Confirmation Card */}
              {selectedUser && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                      <span>✓</span> Custody Handshake Target:
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      CFC Verified
                    </span>
                  </div>
                  <p className="font-bold text-emerald-800">
                    {selectedUser.name}
                  </p>
                  <p className="font-mono text-emerald-700 mt-0.5 text-[10px] truncate">
                    Wallet: {selectedUser.walletAddress}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/60 flex gap-3">
              <button
                onClick={() => setTransferModal({ open: false, batch: null })}
                className="flex-1 py-2.5 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleTransfer}
                disabled={!selectedUser || transferring}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                {transferring ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                    <span>Signing on Blockchain...</span>
                  </>
                ) : (
                  <>
                    <span>🔗</span>
                    <span>Initiate KVIC Transfer</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Bulk Drum Tag & Transit Gate Pass Modal ── */}
      {drumTagModal.open && drumTagModal.batch && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-5 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">🏷️</span>
                <div>
                  <h2 className="text-base font-bold text-gray-900">KVIC Bulk Transit Drum Tag</h2>
                  <p className="text-[11px] text-gray-500">
                    Official Raw Honey Gate Pass • SIH PS 26021
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDrumTagModal({ open: false, batch: null })}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Tag Body */}
            <div className="p-6 space-y-4">
              <div className="border-2 border-dashed border-amber-300 bg-amber-50/40 rounded-2xl p-5 text-center space-y-3">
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
                        ? `${window.location.origin}/verify/${drumTagModal.batch.batchId || drumTagModal.batch.id}`
                        : `https://honey-chan.vercel.app/verify/${drumTagModal.batch.batchId || drumTagModal.batch.id}`
                    }
                    size={130}
                    level="H"
                  />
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
                    <span className="font-bold text-gray-900">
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
            <div className="p-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-3">
              <Link
                href={`/trace/${drumTagModal.batch.batchId || drumTagModal.batch.id}`}
                target="_blank"
                className="text-xs text-amber-700 hover:text-amber-900 font-semibold inline-flex items-center gap-1"
              >
                <span>Public Trace</span>
                <ExternalLink size={12} />
              </Link>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") window.print();
                  }}
                  className="px-3.5 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <Printer size={13} />
                  <span>Print Tag</span>
                </button>
                <button
                  onClick={() => setDrumTagModal({ open: false, batch: null })}
                  className="px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-2xs cursor-pointer"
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
