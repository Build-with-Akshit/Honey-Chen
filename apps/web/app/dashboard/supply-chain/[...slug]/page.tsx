"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect, useRef } from "react";
import { honeyApi } from "@/lib/api";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { LabTestingPage } from "../LabTestingPage";
import { LabTestResultsPage } from "../LabTestResultsPage";
import BeeLoader from "@/components/ui/BeeLoader";
import { getPinataGatewayUrl } from "@/lib/pinata";
import { createTraceToken } from "@/lib/trace-token";
import {
  Copy,
  Check,
  Layers,
  Inbox,
  Package,
  PackageOpen,
  PackageSearch,
  Scale,
  ClipboardCheck,
  ShieldCheck,
  RefreshCw,
  Search,
  Factory,
  FileText,
  Award,
  Warehouse,
  Truck,
  Boxes,
  Store,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Send,
  ChevronDown,
  ChevronUp,
  Info,
  QrCode,
  ArrowRight,
  Printer,
  Lock,
} from "lucide-react";

// ── Batch Status Helpers ──
export function getDisplayStatus(batch: any, user: any) {
  if (batch.status === "PROCESSING") {
    const lastEvent = batch.events?.[batch.events.length - 1];
    if (lastEvent?.actor?.role === "LAB" || user?.role === "LAB") {
      return "TESTING";
    }
  }
  if (batch.status === "TESTED") return "QUALITY_TESTED";
  return batch.status;
}

export function statusBadge(status: string) {
  const map: Record<string, string> = {
    HARVESTED: "bg-amber-100 text-amber-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    TESTING: "bg-pink-100 text-pink-800",
    QUALITY_TESTED: "bg-purple-100 text-purple-800",
    DISTRIBUTED: "bg-indigo-100 text-indigo-800",
    RETAIL: "bg-emerald-100 text-emerald-800",
    COMPLETED: "bg-green-100 text-green-800",
  };
  return map[status] || "bg-gray-100 text-gray-800";
}

export function statusIcon(status: string) {
  const map: Record<string, string> = {
    HARVESTED: "🍯",
    PROCESSING: "🏭",
    TESTING: "🔬",
    QUALITY_TESTED: "🧪",
    DISTRIBUTED: "🚚",
    RETAIL: "🏪",
    COMPLETED: "✅",
  };
  return map[status] || "📦";
}

// ── Dedicated Request Lab Test Modal (Strictly Accredited Testing Laboratories) ──
function RequestLabTestModal({
  batch,
  user,
  isOpen,
  onClose,
  onDone,
}: {
  batch: any;
  user: any;
  isOpen: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [labs, setLabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLab, setSelectedLab] = useState<any | null>(null);
  const [testNotes, setTestNotes] = useState("");
  const [sampleVolume] = useState("100 ml");
  const [showTestingParams, setShowTestingParams] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const fetchLabs = async () => {
      setLoading(true);
      try {
        const { honeyApi } = await import("@/lib/api");
        // Strictly query accredited laboratory accounts only (Real DB)
        const data = await honeyApi.getUsers({ role: "LAB" });
        setLabs(data || []);
        if (data && data.length > 0) {
          setSelectedLab(data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch testing labs:", err);
        setLabs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchLabs();
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !batch) return null;

  const handleSendSample = async () => {
    if (!selectedLab) {
      alert("Please select an accredited testing laboratory.");
      return;
    }

    setBusy(true);
    try {
      const { honeyApi } = await import("@/lib/api");
      const targetId = batch.batchId || String(batch.id);

      await honeyApi.transferBatch(targetId, {
        recipientWallet: selectedLab.walletAddress.toLowerCase(),
        action: "REQUEST_TEST",
        location: `${selectedLab.name || "NABL Testing Lab"} — Testing Station`,
        notes: testNotes.trim()
          ? `${testNotes.trim()} (${sampleVolume} aliquot)`
          : `KVIC Honey Mission Quality Analysis Sample (${sampleVolume} aliquot) sent to ${selectedLab.name}`,
      });

      onClose();
      onDone();
      setTimeout(() => {
        alert(`Honey sample sent to ${selectedLab.name}. The lab will conduct quality analysis and record verified results on-chain.`);
      }, 100);
    } catch (err: any) {
      console.error(err);
      alert("Failed to send sample: " + (err.message || err.error || "Unknown error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-purple-100/60 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-purple-100/80 bg-gradient-to-r from-purple-50/80 via-white to-amber-50/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-sm shadow-purple-500/20 shrink-0">
                <FlaskConical className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-gray-900 tracking-tight">Request Quality Lab Test</h2>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Send honey sample of <span className="font-mono font-bold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200/60">{batch.batchId || batch.id}</span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer text-xs"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 text-left">
          {/* Batch Context Micro-Stats Strip */}
          <div className="grid grid-cols-3 divide-x divide-purple-100/80 bg-gradient-to-r from-purple-50/40 via-amber-50/30 to-purple-50/40 border border-purple-100/80 rounded-xl p-2.5 text-center shadow-2xs">
            <div className="px-1.5">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Flora</span>
              <span className="text-xs font-bold text-gray-800 truncate block mt-0.5">{batch.honeyFlora || "Raw Honey"}</span>
            </div>
            <div className="px-1.5">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">Intake Qty</span>
              <span className="text-xs font-bold text-gray-800 block mt-0.5">{batch.quantityKg || batch.quantity || "—"} KG</span>
            </div>
            <div className="px-1.5">
              <span className="text-[10px] font-semibold text-purple-600 uppercase tracking-wider block">Sample Size</span>
              <span className="text-xs font-bold text-purple-700 font-mono block mt-0.5">{sampleVolume}</span>
            </div>
          </div>

          {/* Laboratory Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1.5">Select Testing Lab</label>
            {loading ? (
              <div className="p-4 text-center">
                <div className="animate-spin h-4 w-4 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-1.5" />
                <p className="text-xs text-gray-400">Loading registered testing labs...</p>
              </div>
            ) : labs.length === 0 ? (
              <div className="p-4 text-center border border-dashed border-gray-200 rounded-xl bg-gray-50">
                <p className="text-xs font-semibold text-gray-600">No testing laboratories found in system.</p>
                <p className="text-[11px] text-gray-400 mt-0.5">Please ensure a LAB account is registered with a wallet address.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                {labs.map((lab) => (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => setSelectedLab(lab)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left cursor-pointer ${selectedLab?.id === lab.id
                        ? "border-purple-600 bg-purple-50/70 shadow-xs ring-2 ring-purple-600/10"
                        : "border-gray-200/80 hover:border-purple-200 hover:bg-purple-50/20"
                      }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${selectedLab?.id === lab.id
                        ? "bg-purple-600 text-white shadow-xs"
                        : "bg-purple-100 text-purple-700"
                      }`}>
                      <FlaskConical className="w-4.5 h-4.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-gray-900 truncate">{lab.name}</p>
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                          NABL LAB
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-gray-400 truncate mt-0.5">
                        {lab.walletAddress?.slice(0, 8)}...{lab.walletAddress?.slice(-6)}
                      </p>
                    </div>
                    {selectedLab?.id === lab.id && (
                      <div className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Testing Instructions / Notes (Expanded textarea for best UI balance) */}
          <div>
            <label className="block text-xs font-bold text-gray-800 mb-1.5">
              Testing Instructions / Notes <span className="font-normal text-gray-400">(Optional)</span>
            </label>
            <textarea
              rows={3}
              value={testNotes}
              onChange={(e) => setTestNotes(e.target.value)}
              placeholder="e.g., Pre-bottling composite sample test for raw mustard honey moisture and purity analysis..."
              className="w-full px-3.5 py-2.5 bg-gray-50/80 hover:bg-gray-50 focus:bg-white border border-gray-200 focus:border-purple-500 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all resize-none shadow-2xs leading-relaxed"
            />
          </div>

          {/* Quality Parameters Accordion Toggle (Clean Inline Toggle) */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => setShowTestingParams(!showTestingParams)}
              className="inline-flex items-center gap-1.5 text-xs text-amber-800 hover:text-amber-950 font-medium transition-colors cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Standard KVIC Honey Quality Checks (4 Tests)</span>
              {showTestingParams ? (
                <ChevronUp className="w-3.5 h-3.5 text-amber-700" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
              )}
            </button>
            {showTestingParams && (
              <div className="mt-2 p-2.5 bg-amber-50/70 border border-amber-200/70 rounded-xl text-[11px] text-gray-700 grid grid-cols-2 gap-2 animate-in fade-in duration-150">
                <span className="flex items-center gap-1.5 font-medium text-gray-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> Moisture Content (&lt;17%)
                </span>
                <span className="flex items-center gap-1.5 font-medium text-gray-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> HMF (&lt;40 mg/kg)
                </span>
                <span className="flex items-center gap-1.5 font-medium text-gray-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> C4 Sugar &amp; Adulterants
                </span>
                <span className="flex items-center gap-1.5 font-medium text-gray-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" /> Pollen &amp; Floral Origin
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 text-xs font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-all active:scale-[0.98] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSendSample}
              disabled={busy || !selectedLab}
              className="flex-1 py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-700 hover:to-indigo-700 rounded-xl shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {busy ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Sending Sample...</span>
                </>
              ) : (
                <>
                  <span>Send Sample to Lab</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Transfer Button Component (Custody Ownership Transfer) ──
function TransferButton({ batch, user, onDone, label }: { batch: any; user: any; onDone: () => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && modalOpen) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen]);

  const openModal = async () => {
    setModalOpen(true);
    setSelectedUser(null);
    setUsersLoading(true);
    try {
      const { honeyApi } = await import("@/lib/api");
      // 🏛️ KVIC Supply Chain Protocol: strictly restrict target actors based on current role
      let roleFilter: { role?: string; roles?: string } | undefined = undefined;
      if (user?.role === "PROCESSOR") {
        roleFilter = { role: "DISTRIBUTOR" }; // Processors can ONLY transfer custody to DISTRIBUTOR
      } else if (user?.role === "DISTRIBUTOR") {
        roleFilter = { roles: "WHOLESALER,RETAILER" };
      } else if (user?.role === "WHOLESALER") {
        roleFilter = { role: "RETAILER" };
      }
      const data = await honeyApi.getUsers(roleFilter);
      setUsers(data || []);
      if (data && data.length > 0) {
        setSelectedUser(data[0]);
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const getTargetStageInfo = (recipientRole?: string) => {
    if (recipientRole === "RETAILER") {
      return { blockchainStageInt: 6, dbStage: "RETAIL", label: "🏪 Retail Distribution", stageNum: "6" };
    }
    if (recipientRole === "PROCESSOR") {
      return { blockchainStageInt: 2, dbStage: "PROCESSING", label: "🏭 Factory Processing", stageNum: "2" };
    }
    // Default for DISTRIBUTOR or WHOLESALER
    return { blockchainStageInt: 5, dbStage: "DISTRIBUTED", label: "🚚 Bulk Distribution", stageNum: "5" };
  };

  const handleTransfer = async () => {
    if (!selectedUser) return;

    const stageInfo = getTargetStageInfo(selectedUser.role);

    setBusy(true);
    try {
      const { getContractWithSigner } = await import("@/lib/blockchain");
      const contract = await getContractWithSigner();

      const exists = await contract.doesBatchExist(batch.batchId);
      if (!exists) {
        alert("❌ This batch is not registered on the blockchain! (It was either created before Web3 integration, or the creator lacked the necessary role).\n\nPlease Create a New Batch.");
        setBusy(false);
        return;
      }

      alert("Please approve the INITIATE TRANSFER transaction in MetaMask.");
      // Pass lowercased address to bypass strict ethers.js checksum validation for dummy DB data
      const recipientAddress = selectedUser.walletAddress.toLowerCase();
      const tx = await contract.initiateTransfer(batch.batchId, recipientAddress, stageInfo.blockchainStageInt);
      await tx.wait();

      const { honeyApi } = await import("@/lib/api");
      await honeyApi.transferBatch(batch.batchId, {
        recipientWallet: recipientAddress,
        txHash: tx.hash,
        stage: stageInfo.dbStage,
        action: "INITIATE",
        location: `Transferred on-chain to ${selectedUser.name}`,
        notes: `Transfer initiated to ${selectedUser.name} (${selectedUser.role}) under KVIC Stage ${stageInfo.stageNum}`,
      });

      setModalOpen(false);
      onDone();
      setTimeout(() => {
        alert(`⏳ Transfer initiated to ${selectedUser.name}. Waiting for their acceptance.`);
      }, 100);
    } catch (err: any) {
      console.error(err);
      alert("Transfer failed: " + (err.reason || err.message));
    } finally {
      setBusy(false);
    }
  };

  const roleIcon = (role: string) => {
    const map: Record<string, string> = {
      PROCESSOR: "🏭", LAB: "🧪", DISTRIBUTOR: "🚚", WHOLESALER: "🛒", RETAILER: "🏪", BEEKEEPER: "🐝", ADMIN: "👑",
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

  const stageInfo = getTargetStageInfo(selectedUser?.role);

  return (
    <>
      <button
        onClick={openModal}
        disabled={busy}
        className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors shadow-2xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
      >
        {busy ? "Processing..." : (label || "Initiate Transfer 📤")}
      </button>

      {modalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">📤 Custody Transfer Batch</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Select recipient for <span className="font-mono font-bold text-amber-700">{batch.batchId}</span>
                  </p>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Select Buyer / Next Custodian</label>
                {usersLoading ? (
                  <div className="p-6 text-center">
                    <div className="animate-spin h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-2" />
                    <p className="text-xs text-gray-400">Loading registered users...</p>
                  </div>
                ) : users.length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-gray-200 rounded-xl">
                    <p className="text-sm text-gray-500">No authorized recipients found for this custody stage.</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                    {users.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => setSelectedUser(u)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left cursor-pointer ${selectedUser?.id === u.id
                          ? "border-amber-400 bg-amber-50 shadow-sm"
                          : "border-gray-100 hover:border-amber-200 hover:bg-amber-50/30"
                          }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-lg shrink-0">
                          {roleIcon(u.role)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{u.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${roleColor(u.role)}`}>
                              {u.role}
                            </span>
                            <span className="text-[10px] font-mono text-gray-400 truncate">
                              {u.walletAddress?.slice(0, 6)}...{u.walletAddress?.slice(-4)}
                            </span>
                          </div>
                        </div>
                        {selectedUser?.id === u.id && <span className="text-amber-500 text-lg">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Next Custody Stage (KVIC Protocol)</label>
                <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>{stageInfo.label}</span>
                    <span className="text-xs font-normal text-gray-500">
                      ({selectedUser ? `To ${selectedUser.name}` : "Select recipient above"})
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                    Stage {stageInfo.stageNum}
                  </span>
                </div>
              </div>

              {selectedUser && (
                <div className="p-3 bg-green-50 border border-green-100 rounded-xl">
                  <p className="text-xs text-green-800 font-semibold">
                    Transferring custody to: {selectedUser.name} ({selectedUser.role})
                  </p>
                  <p className="text-[10px] text-green-600 font-mono mt-0.5 truncate">Wallet: {selectedUser.walletAddress}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-3 px-4 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTransfer}
                  disabled={busy || !selectedUser}
                  className="flex-1 py-3 px-4 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                >
                  {busy ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Processing on Blockchain...</span>
                    </>
                  ) : (
                    <>
                      <span>Initiate Transfer</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── Accept/Reject Buttons ──
function AcceptRejectButtons({ batch, user, onDone }: { batch: any; user: any; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [actionType, setActionType] = useState<"ACCEPT" | "REJECT" | null>(null);

  const handleAction = async (action: "ACCEPT" | "REJECT") => {
    setBusy(true);
    setActionType(action);
    try {
      const { getContractWithSigner } = await import("@/lib/blockchain");
      const { ethers } = await import("ethers");

      // Verify wallet address
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const connectedWallet = await signer.getAddress();

      if (user?.walletAddress && connectedWallet.toLowerCase() !== user.walletAddress.toLowerCase()) {
        alert(`❌ Wallet Mismatch!\n\nYou are logged in as ${user.name}, but MetaMask is connected to a different wallet.\n\nPlease switch MetaMask to: ${user.walletAddress}`);
        setBusy(false);
        setActionType(null);
        return;
      }

      const contract = await getContractWithSigner();

      if (action === "ACCEPT") {
        alert("Please approve the ACCEPT TRANSFER transaction in MetaMask.");
        const tx = await contract.acceptTransfer(batch.batchId);
        await tx.wait();

        const onChainBatch = await contract.getBatch(batch.batchId);
        const stages = ["Created", "Harvested", "PROCESSING", "QUALITY_TESTED", "DISTRIBUTED", "RETAIL"];
        const stageName = stages[Number(onChainBatch[6])];

        await honeyApi.transferBatch(batch.batchId, {
          txHash: tx.hash,
          stage: stageName,
          action: "ACCEPT",
        });
        alert("✅ Transfer Accepted!");
      } else {
        alert("Please approve the REJECT TRANSFER transaction in MetaMask.");
        const tx = await contract.rejectTransfer(batch.batchId);
        await tx.wait();
        await honeyApi.transferBatch(batch.batchId, { txHash: tx.hash, action: "REJECT" });
        alert("❌ Transfer Rejected.");
      }
      onDone();
    } catch (err: any) {
      console.error(err);
      alert(`Failed to ${action.toLowerCase()}: ` + (err.reason || err.message));
    } finally {
      setBusy(false);
      setActionType(null);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => handleAction("ACCEPT")}
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] rounded-lg shadow-xs transition-all disabled:opacity-50 cursor-pointer"
        title="Accept raw honey transfer into facility ledger"
      >
        {busy && actionType === "ACCEPT" ? (
          <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <span>✓</span>
        )}
        <span>{busy && actionType === "ACCEPT" ? "Accepting..." : "Accept Intake"}</span>
      </button>
      <button
        onClick={() => {
          if (confirm(`Are you sure you want to reject incoming batch ${batch.batchId}?`)) {
            handleAction("REJECT");
          }
        }}
        disabled={busy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:scale-[0.98] rounded-lg transition-all disabled:opacity-50 cursor-pointer"
        title="Reject this batch"
      >
        {busy && actionType === "REJECT" ? (
          <span className="h-3 w-3 border-2 border-rose-600 border-t-transparent rounded-full animate-spin" />
        ) : (
          <span>✕</span>
        )}
        <span>{busy && actionType === "REJECT" ? "Rejecting..." : "Reject"}</span>
      </button>
    </div>
  );
}

// ── Bottling & Jar Packaging Modal for Processors ──
function BottlingStudioModal({
  batch,
  onClose,
  user,
  onDone,
}: {
  batch: any;
  onClose: () => void;
  user?: any;
  onDone?: () => void;
}) {
  const [jarSize, setJarSize] = useState("0.5");
  const [anchoring, setAnchoring] = useState(false);
  // Determine if packaging was already completed by checking if serialized bottle units
  // exist in the database — a data-driven check rather than hardcoded status strings.
  const isAlreadyPacked = Array.isArray(batch?.bottleUnits) && batch.bottleUnits.length > 0;
  const [anchorTx, setAnchorTx] = useState<string | null>(isAlreadyPacked ? (batch?.blockchainTx || null) : null);
  const [merkleRoot, setMerkleRoot] = useState<string | null>(isAlreadyPacked ? (batch?.merkleRoot || null) : null);
  const [anchorError, setAnchorError] = useState<string | null>(null);

  const bottlingModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    const timer = setTimeout(() => {
      if (bottlingModalRef.current) {
        bottlingModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const qty = Number(batch.quantity || batch.quantityKg || 0);
  const sizeNum = Number(jarSize);
  // Physical yield: whole bottles that can be filled without violating conservation of mass
  const calculatedCount = Math.floor(qty / sizeNum);
  const packedWeightKg = Number((calculatedCount * sizeNum).toFixed(2));
  const remainderKg = Number(Math.max(0, qty - packedWeightKg).toFixed(2));

  // Derive deterministic serialized units for the calculated physical yield
  const displayBottles = Array.from({ length: calculatedCount }, (_, i) => {
    const serial = String(i + 1).padStart(4, "0");
    const existingUnit = batch.bottleUnits?.find((u: any) => u.serial === serial);
    const traceToken = existingUnit?.traceToken || createTraceToken(batch.batchId, serial);
    return {
      serial,
      secret: "",
      traceToken,
    };
  });
  const displayJars = displayBottles;

  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  const handleAnchorMerkleTree = async () => {
    if (calculatedCount === 0) return;
    setAnchoring(true);
    setAnchorError(null);
    try {
      if (typeof window === "undefined" || !(window as any).ethereum) {
        throw new Error("MetaMask is required to anchor the packaging Merkle tree on Sepolia.");
      }

      const { ethers, BrowserProvider } = await import("ethers");
      const { getContractWithSigner, invalidateOnChainBatchCache } = await import("@/lib/blockchain");
      const { buildBottleMerkleTree } = await import("@/lib/merkle");

      // Verify connected MetaMask account matches the logged in processor
      const browserProvider = new BrowserProvider((window as any).ethereum);
      const signer = await browserProvider.getSigner();
      const connectedWallet = await signer.getAddress();

      if (user?.walletAddress && connectedWallet.toLowerCase() !== user.walletAddress.toLowerCase()) {
        throw new Error(
          `Wallet Mismatch!\n\nYou are logged in as ${user.name || "Processor"} (${user.walletAddress}), but MetaMask is connected to ${connectedWallet}.\n\nPlease switch accounts in MetaMask to your registered processor address.`
        );
      }

      const unitWeightGrams = Math.round(sizeNum * 1000);
      const bottleItems = displayBottles.map((j: any) => ({
        serial: j.serial,
        weightGrams: unitWeightGrams,
      }));

      const metadataHash = batch.metadataHash || ethers.keccak256(ethers.toUtf8Bytes(batch.batchId));
      const tree = buildBottleMerkleTree(metadataHash, bottleItems);
      setMerkleRoot(tree.root);

      const packagingDataHash = ethers.keccak256(
        ethers.toUtf8Bytes(`KVIC-Packaging-${batch.batchId}-${bottleItems.length}-${unitWeightGrams}`)
      );

      // Connect to HoneyChain smart contract with Processor's MetaMask Signer
      const contract = await getContractWithSigner();

      // Live user-signed MetaMask transaction on Sepolia
      const tx = await contract.recordPackaging(
        batch.batchId,
        bottleItems.length,
        unitWeightGrams,
        tree.root,
        packagingDataHash
      );

      // Wait for block confirmation on Sepolia
      const receipt = await tx.wait(1);
      if (!receipt || receipt.status !== 1) {
        throw new Error("Blockchain transaction was reverted on Sepolia.");
      }

      // Synchronize confirmed on-chain packaging with Supabase & build lineage graph
      const res = await fetch(`/api/batches/${batch.id || batch.batchId}/package`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jarSize,
          bottleSize: jarSize,
          totalUnits: bottleItems.length,
          unitWeightGrams,
          merkleRoot: tree.root,
          bottles: displayBottles,
          jars: displayBottles,
          clientTxHash: tx.hash,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update packaging in database");
      }

      invalidateOnChainBatchCache(batch.batchId);
      setAnchorTx(tx.hash);
      if (batch) {
        batch.bottleUnits = displayBottles;
        batch.jarUnits = displayBottles;
        batch.status = "PACKED";
        batch.blockchainTx = tx.hash;
      }

      // Invalidate any cached audit views to guarantee instant freshness
      if (typeof window !== "undefined") {
        try {
          sessionStorage.removeItem(`honeychain_audit_${batch.batchId}_batch`);
          sessionStorage.removeItem("honeychain_supply_batches");
        } catch {}
      }

      // Refresh parent batch list
      if (onDone) {
        onDone();
      }

      // Auto-close modal after brief success display so user lands back on refreshed list
      setTimeout(() => {
        onClose();
      }, 2500);
    } catch (err: any) {
      console.error("Packaging anchor failed:", err);
      let msg = err?.reason || err?.message || "Failed to anchor Merkle tree";
      if (err?.code === "ACTION_REJECTED" || err?.message?.includes("user rejected") || err?.message?.includes("rejected action")) {
        msg = "Transaction rejected by user in MetaMask.";
      }
      setAnchorError(msg);
    } finally {
      setAnchoring(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 overflow-y-auto p-3 sm:p-4 flex items-center justify-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !anchoring) {
          onClose();
        }
      }}
    >
      <div ref={bottlingModalRef} className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full my-auto max-h-[94vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">🏭</span>
              <h2 className="text-lg font-bold text-gray-900">KVIC Honey Bottling & Packaging Studio</h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                Processor Facility
              </span>
            </div>
            <p className="text-xs text-gray-500">
              Batch: <span className="font-mono font-bold text-amber-800">{batch.batchId}</span> • Raw Intake: <span className="font-bold text-gray-800">{qty} KG</span> • Flora: <span className="font-semibold text-gray-800">{batch.honeyType || "Multiflora"}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-white rounded-full transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Status / Transaction Notification */}
        {anchorTx && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3 px-6 text-xs text-emerald-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>✅</span>
              <span>
                <strong>Merkle Root Anchored on Blockchain!</strong> Tx:{" "}
                <span className="font-mono">{anchorTx.slice(0, 10)}...{anchorTx.slice(-8)}</span>
                {merkleRoot && <> • Root: <span className="font-mono">{merkleRoot.slice(0, 10)}...</span></>}
              </span>
            </div>
            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
              Hard Ceiling Locked
            </span>
          </div>
        )}

        {anchorError && (
          <div className="bg-red-50 border-b border-red-200 p-3 px-6 text-xs text-red-800 flex items-center justify-between">
            <span>⚠️ {anchorError}</span>
            <button onClick={() => setAnchorError(null)} className="text-red-500 font-bold hover:underline">Dismiss</button>
          </div>
        )}

        {/* Controls: Bottle Size Selector, Merkle Anchor & Print Actions */}
        <div className="p-5 bg-gray-50/70 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-gray-700">Retail Bottle Size:</span>
            {isAlreadyPacked ? (
              <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 flex items-center gap-1.5 shadow-2xs">
                <Lock size={12} className="text-amber-700" />
                <span>Locked Specification: {Number(jarSize) * 1000}g Retail Bottle</span>
              </span>
            ) : (
              <div className="flex gap-2">
                {[
                  { label: "250g (0.25 KG)", val: "0.25" },
                  { label: "500g (0.50 KG)", val: "0.5" },
                  { label: "1000g (1.00 KG)", val: "1.0" },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setJarSize(opt.val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${jarSize === opt.val
                      ? "bg-amber-600 text-white shadow-xs"
                      : "bg-white border border-gray-200 text-gray-700 hover:border-amber-300"
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs flex-wrap">
            <div className="bg-white px-3 py-1.5 rounded-xl border border-gray-200 flex items-center gap-2">
              <span className="text-gray-500">Total Yield: </span>
              <span className="font-extrabold text-amber-900">{calculatedCount} Bottles ({packedWeightKg} KG)</span>
              {remainderKg > 0 && (
                <span className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded border border-stone-200" title="Leftover honey staying in facility bulk storage">
                  +{remainderKg} KG Vat Remainder
                </span>
              )}
            </div>

            {!isAlreadyPacked && (
              <button
                type="button"
                onClick={handleAnchorMerkleTree}
                disabled={anchoring || calculatedCount === 0 || !!anchorTx}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{anchoring ? "⏳" : anchorTx ? "✅" : "⛓️"}</span>
                <span>{anchoring ? "Signing in MetaMask..." : anchorTx ? "Anchored on Blockchain" : "Anchor Merkle Tree"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              disabled={calculatedCount === 0}
              className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>🖨️</span>
              <span>Print Bottle Sticker Sheet</span>
            </button>
          </div>
        </div>

        {/* Grid of All Serialized Consumer Bottles with Cryptographic QR Passports */}
        {calculatedCount === 0 ? (
          <div className="flex-1 p-12 text-center flex flex-col items-center justify-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl">
              ⚖️
            </div>
            <h3 className="text-sm font-bold text-stone-800">Insufficient Volume for this Jar Size</h3>
            <p className="text-xs text-stone-500 max-w-sm">
              Batch quantity ({qty} KG) is smaller than the chosen {Number(jarSize) * 1000}g bottle size. Please select a smaller bottle size (e.g. 250g or 500g).
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {displayJars.map((jar: any, idx: number) => {
              const token = jar.traceToken || createTraceToken(batch.batchId, jar.serial);
              const jarUrl = `${origin}/trace/bottle/${token}`;
              return (
                <div
                  key={jar.serial || idx}
                  className="p-4 rounded-2xl border border-amber-200/80 bg-white hover:border-amber-400 transition-all flex flex-col items-center text-center space-y-2.5 shadow-xs"
                >
                  <div className="flex items-center justify-between w-full text-[11px] font-bold border-b border-gray-100 pb-1.5">
                    <span className="text-amber-900">Bottle #{jar.serial}</span>
                    <span className="font-mono text-gray-500">{Number(jarSize) * 1000}g</span>
                  </div>

                  <div className="p-2 bg-white rounded-xl shadow-2xs border border-gray-100">
                    <QRCodeSVG value={jarUrl} size={110} level="M" />
                  </div>

                  <div className="w-full bg-amber-50 rounded-xl p-2 text-center border border-amber-200/70">
                    <span className="text-[9px] uppercase font-bold text-amber-800 block">
                      Serialized Unit Passport
                    </span>
                    <span className="font-mono font-bold text-xs text-amber-950 tracking-wider">
                      {batch.batchId}-B{jar.serial}
                    </span>
                  </div>

                  <p className="text-[10px] text-gray-400 font-mono truncate w-full">
                    Scan opens direct provenance
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Batch Table / Cards ──
export function BatchTable({
  batches,
  user,
  filterFn,
  emptyMessage,
  showActions = true,
  onRefresh,
}: {
  batches: any[];
  user: any;
  filterFn?: (b: any) => boolean;
  emptyMessage: string;
  showActions?: boolean;
  onRefresh: () => void;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [bottlingBatch, setBottlingBatch] = useState<any | null>(null);
  const [labTestBatch, setLabTestBatch] = useState<any | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const filtered = filterFn ? batches.filter(filterFn) : batches;

  const handleCopy = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFilterBatch = async (batch: any) => {
    const targetId = batch.batchId || String(batch.id);
    setProcessingId(targetId);
    try {
      const res = await fetch(`/api/batches/${targetId}/transfer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "PROCESS",
          stage: "FILTERED",
          location: "KVIC Processing Facility — Cold Micro-Filtration & Settling Unit",
          notes: "Cold micro-filtration (<45°C) & settling completed. Moisture content verified <17% under KVIC Honey Mission protocol.",
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to record filtration");
      }

      alert(`✅ Cold micro-filtration & gravity settling recorded for batch ${targetId}!`);
      onRefresh();
    } catch (err: any) {
      alert("Error: " + (err.message || "Failed to record processing"));
    } finally {
      setProcessingId(null);
    }
  };

  if (filtered.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-200/80 flex items-center justify-center mx-auto mb-3 text-amber-700 shadow-xs">
          <PackageSearch className="w-6 h-6 text-amber-700" strokeWidth={1.8} />
        </div>
        <h4 className="text-sm font-bold text-gray-900 mb-1">No Batches Found</h4>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100/80">
      {filtered.map((batch: any) => {
        const events = batch.events || [];
        const lastEvent = events[events.length - 1];
        const isPendingForMe = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === user.id;
        const isPendingForOther = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId !== user.id;
        const batchQty = batch.quantityKg || (batch.quantity ? batch.quantity.toString() : "0");

        // 1. Lab Test Passed check
        const isLabPassed =
          batch.status === "QUALITY_TESTED" ||
          batch.status === "TESTED" ||
          (batch.qualityTests &&
            batch.qualityTests.length > 0 &&
            batch.qualityTests.some(
              (t: any) =>
                (t.result || "").toUpperCase() === "PASS" ||
                (t.result || "").toUpperCase() === "PASSED"
            ));

        // Check if sample lab test was requested and awaiting lab response
        const isTestRequested =
          !isLabPassed &&
          (batch.status === "TESTING" ||
            batch.status === "TEST_REQUESTED" ||
            batch.events?.some(
              (e: any) =>
                e.stage === "TEST_REQUESTED" ||
                e.stage === "TESTING" ||
                e.stage === "LAB_SAMPLE"
            ) ||
            batch.lineageNodes?.some((n: any) => n.nodeType === "LAB_SAMPLE"));

        // 2. Factory Processing Complete check (Cold Micro-Filtration & Settling)
        const isProcessingCompleted =
          batch.events?.some(
            (e: any) =>
              e.stage === "FILTERED" ||
              e.stage === "PROCESSED" ||
              (e.notes && e.notes.toLowerCase().includes("filtration"))
          ) ||
          batch.lineageNodes?.some((n: any) => n.nodeType === "FILTERED") ||
          batch.status === "QUALITY_TESTED" ||
          batch.status === "TESTED";

        // 3. Bottling Studio eligible ONLY when: intake accepted, lab test passed, and processing completed!
        const isAlreadyPackaged =
          batch.status === "PACKED" ||
          batch.status === "PACKAGED" ||
          batch.isPackaged === true ||
          (Array.isArray(batch.bottleUnits) && batch.bottleUnits.length > 0);
        const isBottlingEligible = !isPendingForMe && isLabPassed && isProcessingCompleted && !isAlreadyPackaged;

        return (
          <div
            key={batch.id || batch.batchId}
            className="p-5 hover:bg-amber-50/30 transition-colors"
          >
            {/* Header: ID, On-Chain Pill & Status Badge placed at the very right corner */}
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap min-w-0">
                {/* Batch ID with Copy (Retained as requested) */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-xs font-mono font-bold text-gray-900 shrink-0">
                  <span>{batch.batchId || batch.id}</span>
                  <button
                    onClick={(e) => handleCopy(batch.batchId || String(batch.id), e)}
                    className="text-gray-400 hover:text-gray-700 transition-colors ml-0.5 cursor-pointer"
                    title="Copy Batch ID"
                  >
                    {copiedId === (batch.batchId || String(batch.id)) ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>

                {/* Lab Certified Pill - Placed between Batch ID and On-Chain Verified */}
                {isLabPassed && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium shrink-0"
                    title="Sample quality test passed and certified by accredited laboratory"
                  >
                    <Check className="w-3 h-3 text-emerald-600 stroke-[2.5]" />
                    <span>Lab Certified</span>
                  </span>
                )}

                {/* On-Chain Verified Pill */}
                {batch.blockchainTx && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>On-Chain Verified</span>
                  </span>
                )}
              </div>

              {/* Status Badge placed at the very right corner */}
              <span className="badge badge-verified text-[10px] shrink-0 font-bold uppercase tracking-wider">
                {getDisplayStatus(batch, user)}
              </span>
            </div>

            {/* Action Toolbar: Accept Intake -> Reject -> Verify QR */}
            {showActions && (
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                {/* 1. Accept Intake & Reject (when pending transfer for me) */}
                {isPendingForMe && (
                  <AcceptRejectButtons batch={batch} user={user} onDone={onRefresh} />
                )}

                {/* 2. Awaiting Someone Else's Acceptance */}
                {isPendingForOther && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-300 rounded-lg max-w-[200px]"
                    title={`Awaiting acceptance from ${lastEvent?.actor?.name || "User"} (${lastEvent?.actor?.role || "Unknown"})`}
                  >
                    <span className="shrink-0 text-[10px]">⏳</span>
                    <span className="truncate">
                      Awaiting: {lastEvent?.actor?.name || "Recipient"}
                    </span>
                  </span>
                )}

                {/* 3. In-Facility Processing Actions (Processor after acceptance) */}
                {!isPendingForMe &&
                  !isPendingForOther &&
                  isOwner(batch, user.id) &&
                  user.role === "PROCESSOR" && (
                    <>
                      {/* Cold Micro-Filtration Action (if not yet recorded) */}
                      {!isProcessingCompleted && (
                        <button
                          onClick={() => handleFilterBatch(batch)}
                          disabled={processingId === (batch.batchId || String(batch.id))}
                          className="px-3 py-1.5 text-xs font-semibold text-cyan-800 bg-cyan-50 border border-cyan-300 rounded-lg hover:bg-cyan-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                          title="Record KVIC Cold Micro-Filtration (<45°C) & Gravity Settling"
                        >
                          <span>🌀</span>
                          <span>
                            {processingId === (batch.batchId || String(batch.id))
                              ? "Filtering..."
                              : "Cold Filtration"}
                          </span>
                        </button>
                      )}

                      {/* Lab Test Action (when test not yet passed) */}
                      {!isLabPassed && (
                        isTestRequested ? (
                          <span
                            className="px-2.5 py-1 text-xs font-semibold text-purple-800 bg-purple-50 border border-purple-300 rounded-lg inline-flex items-center gap-1.5 shadow-2xs"
                            title="Sample sent to laboratory — awaiting test report & blockchain anchoring"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-pulse" />
                            <span>Sample Under Testing</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setLabTestBatch(batch)}
                            className="px-3 py-1.5 text-xs font-semibold text-purple-900 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors shadow-2xs inline-flex items-center gap-1.5 cursor-pointer"
                            title="Send honey sample to accredited lab for KVIC quality testing"
                          >
                            <FlaskConical className="w-3.5 h-3.5 text-purple-700" />
                            <span>Send Sample to Lab</span>
                          </button>
                        )
                      )}

                      {/* Bottling Studio: ONLY when sample lab test passed AND factory processing complete! */}
                      {isBottlingEligible && (
                        <button
                          type="button"
                          onClick={() => setBottlingBatch(batch)}
                          className="px-3 py-1.5 text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors shadow-2xs inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
                          title="Open KVIC Honey Bottling & Packaging Studio"
                        >
                          <span>🍯</span>
                          <span>Bottling Studio</span>
                        </button>
                      )}

                      {/* If already packaged, link to Packaged Inventory */}
                      {isAlreadyPackaged && (
                        <Link
                          href="/dashboard/supply-chain/packaged"
                          className="px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors shadow-2xs inline-flex items-center gap-1.5"
                          title="Manage individual bottles in Packaged Inventory & Dispatch"
                        >
                          <span>📦</span>
                          <span>Packaged Stock ➔</span>
                        </Link>
                      )}
                    </>
                  )}

                {/* Transfer button for other roles */}
                {!isPendingForMe &&
                  !isPendingForOther &&
                  isOwner(batch, user.id) &&
                  user.role !== "PROCESSOR" &&
                  user.role !== "RETAILER" &&
                  batch.status !== "COMPLETED" && (
                    <TransferButton batch={batch} user={user} onDone={onRefresh} />
                  )}

                {/* 1. Certificate (if lab test report exists) */}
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
                    className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full transition-colors shadow-2xs inline-flex items-center gap-1.5"
                    title="View Lab Report on IPFS"
                  >
                    <FileText className="w-3.5 h-3.5 text-purple-600" />
                    <span>View Lab Report</span>
                    <ExternalLink size={11} className="text-purple-500" />
                  </a>
                )}

                {/* Stakeholder Audit Link */}
                <Link
                  href={`/verify/${encodeURIComponent(batch.batchId || batch.id)}`}
                  target="_blank"
                  className="px-3 py-1.5 text-xs font-semibold text-purple-900 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                  title="View uncollapsed cryptographic audit ledger"
                >
                  <span>Audit Ledger</span>
                  <ExternalLink size={12} />
                </Link>
              </div>
            )}

            {/* Honey Spec Grid (Open, clean 4-column layout matching Beekeeper) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-gray-600 mt-3">
              <div>
                <span className="text-gray-400">Honey Flora:</span>
                <p className="font-semibold text-gray-800 mt-0.5">
                  {batch.honeyType || "Mixed Flora"}
                </p>
              </div>

              <div>
                <span className="text-gray-400">Intake Volume:</span>
                <p className="font-semibold text-gray-800 mt-0.5">
                  {batchQty} KG
                </p>
              </div>

              <div>
                <span className="text-gray-400">Source Apiary &amp; Hive:</span>
                <p
                  className="font-semibold text-gray-800 mt-0.5 truncate"
                  title={
                    batch.beekeeper?.name
                      ? `${batch.beekeeper.name} • ${batch.hive?.hiveCode || "Hive"}`
                      : batch.hive?.hiveCode || batch.hiveCode || "Apiary Hive"
                  }
                >
                  {batch.beekeeper?.name
                    ? `${batch.beekeeper.name} • ${batch.hive?.hiveCode || "Hive"}`
                    : batch.hive?.hiveCode || batch.hiveCode || "Apiary Hive"}
                </p>
              </div>

              <div>
                <span className="text-gray-400">Geographic Origin:</span>
                <p
                  className="font-semibold text-gray-800 mt-0.5 truncate"
                  title={batch.location || "Origin Location"}
                >
                  {batch.location || "Origin Location"}
                </p>
              </div>
            </div>

            {/* Footer: Tx Hash & Harvest Date (Matching Beekeeper) */}
            <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-mono">
              <span className="truncate max-w-[280px]">
                Tx:{" "}
                {batch.blockchainTx || batch.transactionHash
                  ? `${(batch.blockchainTx || batch.transactionHash).slice(0, 18)}...${(batch.blockchainTx || batch.transactionHash).slice(-8)}`
                  : "Pending..."}
              </span>
              <span className="font-sans">
                Harvested:{" "}
                {new Date(batch.createdAt || batch.harvestDate || Date.now()).toLocaleDateString(
                  "en-IN",
                  {
                    year: "numeric",
                    month: "numeric",
                    day: "numeric",
                  }
                )}
              </span>
            </div>
          </div>
        );
      })}

      {labTestBatch && (
        <RequestLabTestModal
          batch={labTestBatch}
          user={user}
          isOpen={!!labTestBatch}
          onClose={() => setLabTestBatch(null)}
          onDone={onRefresh}
        />
      )}

      {bottlingBatch && (
        <BottlingStudioModal
          batch={bottlingBatch}
          user={user}
          onClose={() => setBottlingBatch(null)}
          onDone={onRefresh}
        />
      )}
    </div>
  );
}

// ── Processed Batches with QR Generator ──
function ProcessedBatchesPage({ batches, user, onRefresh }: { batches: any[]; user: any; onRefresh: () => void }) {
  // Sirf wo batches jo Lab Test Pass ho chuke hain LEKIN abhi tak pack nahi hue!
  const readyToBottle = batches.filter((b) => {
    const isLabPassed =
      b.status === "TESTED" ||
      b.status === "QUALITY_TESTED" ||
      (Array.isArray(b.qualityTests) && b.qualityTests.some((t: any) => t.result === "PASS" || t.passed === true));

    const isPackaged =
      b.status === "PACKED" ||
      b.status === "PACKAGED" ||
      b.isPackaged === true ||
      (Array.isArray(b.bottleUnits) && b.bottleUnits.length > 0) ||
      b.packagingInfo != null;

    return isLabPassed && !isPackaged && !isPendingForUser(b, user.id) && isOwner(b, user.id);
  });

  const [selectedBatchId, setSelectedBatchId] = useState<string>(readyToBottle[0]?.batchId || "");
  const [bottlingModalBatch, setBottlingModalBatch] = useState<any | null>(null);

  useEffect(() => {
    if ((!selectedBatchId || !readyToBottle.some((b) => b.batchId === selectedBatchId)) && readyToBottle.length > 0) {
      setSelectedBatchId(readyToBottle[0].batchId);
    }
  }, [readyToBottle, selectedBatchId]);

  return (
    <div className="space-y-6">
      <div className="card bg-white p-6 border border-amber-200 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">🏷️</span>
          <h2 className="text-lg font-bold text-gray-800">Batch Bottling & Packaging Studio</h2>
        </div>
        <p className="text-gray-500 text-xs mb-4">
          Select a quality-tested bulk batch from your facility to package into retail honey bottles (250g, 500g, 1kg), preview serialized QR codes, and print serialized bottle label sheets.
        </p>

        {readyToBottle.length === 0 ? (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50/40 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold shrink-0">
                ✓
              </span>
              <p className="text-xs sm:text-sm font-medium text-emerald-950">
                All quality-tested batches have been packaged into retail bottles.
              </p>
            </div>
            <Link
              href="/dashboard/supply-chain/packaged"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs shrink-0 cursor-pointer"
            >
              <span>View finished stock in Packaged Inventory</span>
              <span className="text-sm">➔</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="w-full bg-amber-50/40 border border-amber-200 text-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer appearance-none pr-10"
              >
                {readyToBottle.map((b) => (
                  <option key={b.id || b.batchId} value={b.batchId}>
                    {b.batchId} — {b.honeyType || "Honey"} ({b.quantityKg || (b.quantity ? b.quantity.toString() : "0")} KG) • {b.location || "Origin"}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-amber-800">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const target = readyToBottle.find((b) => b.batchId === selectedBatchId);
                  if (target) setBottlingModalBatch(target);
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <span>🍯</span>
                <span>Bottling Studio</span>
              </button>
              <button
                onClick={() => {
                  if (selectedBatchId) window.open(`/verify/${encodeURIComponent(selectedBatchId)}`, "_blank");
                }}
                className="bg-purple-900 hover:bg-purple-950 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="View on Uncollapsed Cryptographic Audit Ledger"
              >
                <span>🛡️</span>
                <span>Audit Ledger</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700 text-sm">🍯 Batches Ready for Bottling & Packaging</h3>
          <span className="text-xs text-gray-400">
            {readyToBottle.length} {readyToBottle.length === 1 ? "batch" : "batches"}
          </span>
        </div>
        {readyToBottle.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto text-xl border border-emerald-200">
              📦
            </div>
            <h4 className="text-sm font-bold text-gray-900">All Quality-Tested Batches Packaged</h4>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              All quality-tested bulk honey batches have been packaged into retail bottles. Finished stock with individual serialized bottles is managed under Packaged Inventory.
            </p>
            <Link
              href="/dashboard/supply-chain/packaged"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
            >
              <span>View finished stock in Packaged Inventory ➔</span>
            </Link>
          </div>
        ) : (
          <BatchTable
            batches={readyToBottle}
            user={user}
            emptyMessage="No batches waiting for bottling."
            onRefresh={onRefresh}
          />
        )}
      </div>

      {bottlingModalBatch && (
        <BottlingStudioModal
          batch={bottlingModalBatch}
          user={user}
          onClose={() => setBottlingModalBatch(null)}
          onDone={onRefresh}
        />
      )}
    </div>
  );
}

// ── Serialized QR Code Reprint Modal for Packaged Finished Bottles ──
function ReprintQRModal({
  batch,
  bottles,
  onClose,
}: {
  batch: any;
  bottles: any[];
  onClose: () => void;
}) {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";

  // Handle printing sticker sheet for all selected bottles
  const handlePrintAllStickers = () => {
    if (typeof window === "undefined" || !bottles.length) return;

    let iframe = document.getElementById("reprint-qr-print-frame") as HTMLIFrameElement | null;
    if (iframe) {
      document.body.removeChild(iframe);
    }
    iframe = document.createElement("iframe");
    iframe.id = "reprint-qr-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    const cardsHtml = bottles
      .map((b: any, idx: number) => {
        const serial = String(b.serial || idx + 1).padStart(4, "0");
        const traceToken = b.traceToken || createTraceToken(batch.batchId, serial);
        const qrTarget = document.getElementById(`reprint-modal-qr-${serial}`);
        const qrSvg = qrTarget ? qrTarget.innerHTML : "";

        return `
          <div class="sticker-card">
            <div class="header">
              <span class="brand">HONEYCHAIN™</span>
              <span class="badge">KVIC VERIFIED</span>
            </div>
            <div class="title">${batch.honeyType || "Wild Multiflora Honey"}</div>
            <div class="qr-box">
              ${qrSvg}
            </div>
            <div class="passport">
              <strong>${batch.batchId}-B${serial}</strong>
            </div>
            <div class="token">${traceToken.slice(0, 24)}...</div>
            <div class="footer">
              <span>Scan for Consumer Provenance</span>
              <span class="check">✓ Sepolia Anchored</span>
            </div>
          </div>
        `;
      })
      .join("");

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>HoneyChain QR Stickers - Batch ${batch.batchId}</title>
          <style>
            @page {
              size: auto;
              margin: 8mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              margin: 0;
              padding: 10px;
              background: #fff;
              color: #111827;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
            }
            @media print {
              .grid {
                grid-template-columns: repeat(2, 1fr);
                page-break-inside: avoid;
              }
            }
            .sticker-card {
              border: 1.5px dashed #d97706;
              border-radius: 12px;
              padding: 12px 14px;
              background: #fffdf5;
              text-align: center;
              box-sizing: border-box;
              break-inside: avoid;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 4px;
            }
            .brand {
              font-size: 11px;
              font-weight: 900;
              color: #b45309;
              letter-spacing: 0.5px;
            }
            .badge {
              font-size: 8px;
              font-weight: 800;
              background: #d1fae5;
              color: #065f46;
              border: 1px solid #a7f3d0;
              padding: 1px 6px;
              border-radius: 10px;
            }
            .title {
              font-size: 10px;
              font-weight: 700;
              color: #78350f;
              margin-bottom: 6px;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            .qr-box {
              background: #fff;
              padding: 6px;
              border-radius: 8px;
              display: inline-block;
              border: 1px solid #fde68a;
              margin-bottom: 6px;
            }
            .qr-box svg {
              display: block;
              width: 110px;
              height: 110px;
              margin: 0 auto;
            }
            .passport {
              font-family: monospace;
              font-size: 11px;
              font-weight: 800;
              color: #451a03;
              margin-bottom: 2px;
            }
            .token {
              font-family: monospace;
              font-size: 7.5px;
              color: #92400e;
              background: #fef3c7;
              padding: 2px 4px;
              border-radius: 4px;
              margin-bottom: 6px;
              word-break: break-all;
            }
            .footer {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 8px;
              color: #78350f;
              border-top: 1px solid #fef3c7;
              padding-top: 4px;
              font-weight: 600;
            }
            .check {
              color: #059669;
              font-weight: 800;
            }
          </style>
        </head>
        <body>
          <div class="grid">
            ${cardsHtml}
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe?.contentWindow?.focus();
      iframe?.contentWindow?.print();
    }, 250);
  };

  // Handle printing single bottle sticker
  const handlePrintSingle = (b: any, idx: number) => {
    if (typeof window === "undefined") return;
    const serial = String(b.serial || idx + 1).padStart(4, "0");
    const traceToken = b.traceToken || createTraceToken(batch.batchId, serial);
    const qrTarget = document.getElementById(`reprint-modal-qr-${serial}`);
    const qrSvg = qrTarget ? qrTarget.innerHTML : "";

    let iframe = document.getElementById("reprint-single-print-frame") as HTMLIFrameElement | null;
    if (iframe) {
      document.body.removeChild(iframe);
    }
    iframe = document.createElement("iframe");
    iframe.id = "reprint-single-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bottle #${serial} QR Seal</title>
          <style>
            @page { size: auto; margin: 4mm; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              margin: 0; padding: 12px;
              display: flex; flex-direction: column; align-items: center; justify-content: center;
              background: #fff; color: #1c1917;
            }
            .label-card {
              border: 2px dashed #b45309; border-radius: 14px; padding: 14px 16px;
              max-width: 250px; width: 100%; text-align: center; background: #fffbeb;
            }
            .brand-name { font-size: 13px; font-weight: 900; color: #78350f; letter-spacing: 0.5px; text-transform: uppercase; margin-bottom: 2px; }
            .sub-title { font-size: 9px; font-weight: 700; color: #92400e; margin-bottom: 8px; }
            .qr-wrapper { background: #fff; padding: 8px; border-radius: 10px; display: inline-block; border: 1px solid #fde68a; margin-bottom: 8px; }
            .qr-wrapper svg { display: block; width: 150px; height: 150px; }
            .meta-row { font-size: 10px; font-weight: 800; color: #451a03; margin-bottom: 4px; }
            .token-box { font-family: monospace; font-size: 8px; font-weight: 700; color: #78350f; background: #fef3c7; padding: 3px 6px; border-radius: 4px; word-break: break-all; margin-bottom: 6px; }
            .cert-badge { font-size: 9px; font-weight: 800; color: #065f46; background: #d1fae5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 12px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="label-card">
            <div class="brand-name">HoneyChain™ Authenticity Seal</div>
            <div class="sub-title">KVIC National Beekeeping Registry</div>
            <div class="qr-wrapper">${qrSvg}</div>
            <div class="meta-row">Batch: ${batch.batchId} • Bottle #${serial}</div>
            <div class="token-box">${traceToken}</div>
            <div class="cert-badge">✓ 100% Certified Pure Honey</div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe?.contentWindow?.focus();
      iframe?.contentWindow?.print();
    }, 250);
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 overflow-y-auto p-3 sm:p-4 flex items-center justify-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full my-auto max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150 border border-gray-100">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-amber-100 bg-gradient-to-r from-amber-50 via-orange-50/50 to-amber-50/30 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xl">🖨️</span>
              <h2 className="text-base sm:text-lg font-bold text-gray-900">
                Reprint Serialized QR Bottle Labels
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-2xs">
                <span>✓</span>
                <span>Sepolia Merkle Anchored</span>
              </span>
            </div>
            <p className="text-xs text-gray-600">
              Batch: <span className="font-mono font-bold text-amber-900">{batch.batchId}</span> • Flora: <span className="font-semibold text-gray-800">{batch.honeyType || "Multiflora"}</span> • <span className="font-bold text-amber-800">{bottles.length}</span> bottle seal(s) ready to print
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintAllStickers}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              title="Print all selected bottle labels on sticker sheet"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Sticker Sheet ({bottles.length})</span>
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-white rounded-full transition-colors cursor-pointer border border-transparent hover:border-gray-200"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Blockchain Cryptographic Assurance Notice */}
        <div className="bg-purple-50/70 border-b border-purple-100 px-6 py-2.5 text-xs text-purple-950 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-purple-700 shrink-0" />
            <span className="text-[11px]">
              <strong>Cryptographic Integrity Locked:</strong> Merkle Root <span className="font-mono font-bold text-purple-900">{batch.merkleRoot ? `${batch.merkleRoot.slice(0, 14)}...${batch.merkleRoot.slice(-10)}` : "Verified On-Chain"}</span>
            </span>
          </div>
          <span className="text-[10px] font-bold text-purple-800 bg-purple-100/80 px-2 py-0.5 rounded-md border border-purple-200">
            Hard Ceiling Enforced
          </span>
        </div>

        {/* Selected Bottles QR Grid */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-stone-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {bottles.map((b: any, idx: number) => {
              const serial = String(b.serial || idx + 1).padStart(4, "0");
              const token = b.traceToken || createTraceToken(batch.batchId, serial);
              const qrUrl = `${origin}/trace/bottle/${token}`;

              return (
                <div
                  key={b.id || serial}
                  className="p-4 rounded-2xl border border-amber-200/90 bg-white hover:border-amber-400 transition-all flex flex-col items-center text-center space-y-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between w-full text-[11px] font-bold border-b border-gray-100 pb-1.5">
                    <span className="text-amber-950 font-mono text-xs">Bottle #{serial}</span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      ✓ Minted
                    </span>
                  </div>

                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      id={`reprint-modal-qr-${serial}`}
                      className="p-2.5 bg-white rounded-xl shadow-2xs border border-gray-100"
                    >
                      <QRCodeSVG value={qrUrl} size={115} level="M" />
                    </div>

                    <a
                      href={`/trace/bottle/${encodeURIComponent(token)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer"
                      title="View Consumer Passport"
                    >
                      <span>View Passport</span>
                      <ExternalLink size={10} className="text-amber-700" />
                    </a>
                  </div>

                  <div className="w-full bg-amber-50/80 rounded-xl p-2 text-center border border-amber-200/80 space-y-0.5">
                    <span className="text-[9px] uppercase font-bold text-amber-800 block tracking-wide">
                      Serialized Unit Passport
                    </span>
                    <span className="font-mono font-bold text-xs text-amber-950 block">
                      {batch.batchId}-B{serial}
                    </span>
                    <span className="font-mono text-[9px] text-amber-700 block truncate">
                      {token}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePrintSingle(b, idx)}
                    className="w-full py-1.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 active:scale-[0.98] text-amber-950 font-bold text-xs transition-all flex items-center justify-center gap-1.5 border border-amber-300 cursor-pointer"
                    title="Print single QR label"
                  >
                    <Printer className="w-3 h-3 text-amber-800" />
                    <span>Print Label</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Packaged Finished Goods & Dispatch Page for Processors ──
function PackagedInventoryPage({
  batches,
  user,
  onRefresh,
}: {
  batches: any[];
  user: any;
  onRefresh: () => void;
}) {
  const [reprintModalData, setReprintModalData] = useState<{ batch: any; bottles: any[] } | null>(null);
  const [activeTab, setActiveTab] = useState<"in_facility" | "dispatched" | "all">("in_facility");

  // Bottle-level inventory and live custody data from /api/bottles/inventory
  const [bottleInventory, setBottleInventory] = useState<any[]>([]);
  const [recipients, setRecipients] = useState<any[]>([]);
  const [loadingInventory, setLoadingInventory] = useState<boolean>(true);

  // Selected bottles for multi-unit or single transfer
  const [selectedBottleIds, setSelectedBottleIds] = useState<number[]>([]);

  // Transfer Modal State
  const [transferModalOpen, setTransferModalOpen] = useState<boolean>(false);
  const [bottlesToTransfer, setBottlesToTransfer] = useState<any[]>([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState<number | null>(null);
  const [transferType, setTransferType] = useState<"CUSTODY" | "SALE">("CUSTODY");
  const [transferNotes, setTransferNotes] = useState<string>("");
  const [isTransferring, setIsTransferring] = useState<boolean>(false);
  const [transferStep, setTransferStep] = useState<"SELECT" | "CONFIRM">("SELECT");

  // Single Bottle QR Preview Modal
  const [qrModalBottle, setQrModalBottle] = useState<any | null>(null);

  // Print single bottle authenticity QR seal
  const handlePrintSingleBottle = () => {
    if (typeof window === "undefined" || !qrModalBottle) return;
    const qrContainer = document.getElementById("single-bottle-qr-target");
    const qrSvgHtml = qrContainer ? qrContainer.innerHTML : "";
    const traceToken = qrModalBottle.traceToken || qrModalBottle.id;
    const batchId = qrModalBottle.batchId || "HC-BATCH";
    const serial = qrModalBottle.serial || 1;

    let iframe = document.getElementById("bottle-qr-print-frame") as HTMLIFrameElement | null;
    if (iframe) {
      document.body.removeChild(iframe);
    }
    iframe = document.createElement("iframe");
    iframe.id = "bottle-qr-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bottle #${serial} QR Seal</title>
          <style>
            @page {
              size: auto;
              margin: 4mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
              margin: 0;
              padding: 12px;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              background: #ffffff;
              color: #1c1917;
            }
            .label-card {
              border: 2px dashed #b45309;
              border-radius: 14px;
              padding: 14px 16px;
              max-width: 250px;
              width: 100%;
              text-align: center;
              background: #fffbeb;
              box-sizing: border-box;
            }
            .brand-name {
              font-size: 13px;
              font-weight: 900;
              color: #78350f;
              letter-spacing: 0.5px;
              text-transform: uppercase;
              margin-bottom: 2px;
            }
            .sub-title {
              font-size: 9px;
              font-weight: 700;
              color: #92400e;
              margin-bottom: 8px;
            }
            .qr-wrapper {
              background: #ffffff;
              padding: 8px;
              border-radius: 10px;
              display: inline-block;
              border: 1px solid #fde68a;
              margin-bottom: 8px;
            }
            .qr-wrapper svg {
              display: block;
              width: 150px;
              height: 150px;
            }
            .meta-row {
              font-size: 10px;
              font-weight: 800;
              color: #451a03;
              margin-bottom: 4px;
            }
            .token-box {
              font-family: monospace;
              font-size: 8px;
              font-weight: 700;
              color: #78350f;
              background: #fef3c7;
              padding: 3px 6px;
              border-radius: 4px;
              word-break: break-all;
              margin-bottom: 6px;
            }
            .cert-badge {
              font-size: 9px;
              font-weight: 800;
              color: #065f46;
              background: #d1fae5;
              border: 1px solid #a7f3d0;
              padding: 2px 8px;
              border-radius: 12px;
              display: inline-block;
            }
          </style>
        </head>
        <body>
          <div class="label-card">
            <div class="brand-name">HoneyChain™ Authenticity Seal</div>
            <div class="sub-title">KVIC National Beekeeping Registry</div>
            <div class="qr-wrapper">
              ${qrSvgHtml}
            </div>
            <div class="meta-row">
              Batch: ${batchId} • Bottle #${serial}
            </div>
            <div class="token-box">
              ${traceToken}
            </div>
            <div class="cert-badge">
              ✓ 100% Certified Pure Honey
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe?.contentWindow?.focus();
      iframe?.contentWindow?.print();
    }, 250);
  };

  // Fetch live bottle inventory from database
  const loadBottleInventory = async () => {
    try {
      setLoadingInventory(true);
      const res = await fetch("/api/bottles/inventory", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setBottleInventory(data.bottlesInCustody || []);
        const loadedRecipients = data.recipients || [];
        setRecipients(loadedRecipients);
        if (loadedRecipients.length > 0) {
          setSelectedRecipientId((prev) => {
            const exists = loadedRecipients.some((r: any) => r.id === prev);
            return exists && prev ? prev : loadedRecipients[0].id;
          });
        }
      }
    } catch (err) {
      console.error("Failed to load bottle inventory:", err);
    } finally {
      setLoadingInventory(false);
    }
  };

  useEffect(() => {
    loadBottleInventory();
  }, []);

  // In-facility packaged batches owned by this processor, ready for dispatch
  const readyBatches = batches.filter((b) =>
    (b.status === "PACKED" || b.status === "PACKAGED" || (Array.isArray(b.bottleUnits) && b.bottleUnits.length > 0)) &&
    isOwner(b, user.id) &&
    !isPendingForUser(b, user.id)
  );

  // Batches dispatched (transferred) to distributors or beyond
  const dispatchedBatches = batches.filter((b) => {
    const events = b.events || [];
    const hasDispatchedEvent = events.some((e: any) => e.actorId === user.id && (e.stage === "PENDING_TRANSFER" || e.stage === "DISTRIBUTED"));
    return (
      (hasDispatchedEvent && (!isOwner(b, user.id) || b.status === "DISTRIBUTED" || b.status === "RETAIL" || b.status === "COMPLETED")) ||
      (isPendingForUser(b, user.id) === false && events.length >= 2 && events[events.length - 1].stage === "PENDING_TRANSFER" && events[events.length - 2].actorId === user.id)
    );
  });

  const displayedBatches =
    activeTab === "in_facility"
      ? readyBatches
      : activeTab === "dispatched"
      ? dispatchedBatches
      : [...readyBatches, ...dispatchedBatches];

  const totalBottlesInStock = readyBatches.reduce((acc, b) => acc + (b.bottleUnits?.length || 0), 0);
  const totalVolumeInStockKg = readyBatches.reduce((acc, b) => acc + Number(b.quantityKg || b.quantity || 0), 0);

  // Helper to toggle bottle selection
  const toggleBottleSelection = (bottleId: number) => {
    setSelectedBottleIds((prev) =>
      prev.includes(bottleId) ? prev.filter((id) => id !== bottleId) : [...prev, bottleId]
    );
  };

  // Helper to select all in-facility bottles for a specific batch
  const toggleSelectBatchBottles = (batchBottles: any[]) => {
    const availableIds = batchBottles
      .filter((b) => !b.currentOwnerId || b.currentOwnerId === user.id)
      .map((b) => b.id);
    const allSelected = availableIds.every((id) => selectedBottleIds.includes(id));

    if (allSelected) {
      setSelectedBottleIds((prev) => prev.filter((id) => !availableIds.includes(id)));
    } else {
      setSelectedBottleIds((prev) => Array.from(new Set([...prev, ...availableIds])));
    }
  };

  // Open transfer modal for specific bottles
  const openTransferModalForBottles = (targetBottles: any[]) => {
    setBottlesToTransfer(targetBottles);
    setTransferStep("SELECT");
    setTransferNotes("");
    if (recipients.length > 0) {
      const exists = recipients.some((r) => r.id === selectedRecipientId);
      if (!exists || !selectedRecipientId) {
        setSelectedRecipientId(recipients[0].id);
      }
    }
    setTransferModalOpen(true);
  };

  // Execute Bottle Transfer
  const handleExecuteTransfer = async () => {
    if (!selectedRecipientId || bottlesToTransfer.length === 0) return;

    const recipient = recipients.find((r) => r.id === selectedRecipientId);
    if (!recipient) return;

    setIsTransferring(true);
    let onChainTxHash: string | null = null;

    try {
      // 1. If MetaMask is connected and recipient has wallet, attempt on-chain transfer
      if (typeof window !== "undefined" && (window as any).ethereum && recipient.walletAddress) {
        try {
          const { getContractWithSigner } = await import("@/lib/blockchain");
          const contract = await getContractWithSigner();

          const batchIds = bottlesToTransfer.map((b) => b.batch?.batchId || b.batchId);
          const serials = bottlesToTransfer.map((b) => b.serial);
          const dataHash = "0x" + "0".repeat(64); // Transfer manifest hash

          const tx = await contract.transferBottles(
            batchIds,
            serials,
            recipient.walletAddress.toLowerCase(),
            dataHash
          );
          await tx.wait();
          onChainTxHash = tx.hash;
        } catch (bcErr: any) {
          console.warn("[BottleTransfer] On-chain notice:", bcErr?.message || bcErr);
        }
      }

      // 2. Call backend transfer API
      const res = await fetch("/api/bottles/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bottleIds: bottlesToTransfer.map((b) => b.id),
          toUserId: selectedRecipientId,
          notes: transferNotes || `Custody transferred to ${recipient.name} (${transferType})`,
          txHash: onChainTxHash,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to transfer bottles.");
      }

      const result = await res.json();
      alert(`✅ ${result.message || `Transferred ${bottlesToTransfer.length} bottle(s) to ${recipient.name} successfully!`}`);

      // Clear selections & reload
      setSelectedBottleIds((prev) => prev.filter((id) => !bottlesToTransfer.map((b) => b.id).includes(id)));
      setTransferModalOpen(false);
      await loadBottleInventory();
      onRefresh();
    } catch (err: any) {
      console.error("Transfer error:", err);
      alert(`❌ Transfer failed: ${err.message}`);
    } finally {
      setIsTransferring(false);
    }
  };

  const selectedRecipient = recipients.find((r) => r.id === selectedRecipientId);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card bg-white p-6 border border-emerald-200/80 shadow-xs rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">📦</span>
              <h2 className="text-lg font-bold text-gray-900">Packaged Finished Goods & Dispatch</h2>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Facility Finished Stock
              </span>
            </div>
            <p className="text-gray-500 text-xs">
              Retail honey bottles serialized with anti-counterfeit QR seals and anchored on the Sepolia blockchain. Manage stock, print stickers, and initiate flexible bottle-wise custody transfer to certified distributors.
            </p>
          </div>
          <button
            onClick={() => {
              loadBottleInventory();
              onRefresh();
            }}
            className="self-start sm:self-auto px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold rounded-xl border border-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-gray-100">
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">Ready in Facility</span>
            <span className="text-lg font-extrabold text-emerald-950 font-mono mt-0.5 block">{readyBatches.length} Batches</span>
          </div>
          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block">Total Bottled Units</span>
            <span className="text-lg font-extrabold text-amber-950 font-mono mt-0.5 block">{totalBottlesInStock} Bottles</span>
          </div>
          <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">Packaged Weight</span>
            <span className="text-lg font-extrabold text-blue-950 font-mono mt-0.5 block">{totalVolumeInStockKg.toFixed(1)} KG</span>
          </div>
          <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">Merkle Tree Security</span>
            <span className="text-lg font-extrabold text-purple-950 font-mono mt-0.5 block">100% Sepolia</span>
          </div>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 border-b border-gray-200/80 pb-2">
        <button
          onClick={() => setActiveTab("in_facility")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "in_facility"
              ? "bg-emerald-600 text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          Ready for Dispatch ({readyBatches.length})
        </button>
        <button
          onClick={() => setActiveTab("dispatched")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "dispatched"
              ? "bg-blue-600 text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          Dispatched to Distributors ({dispatchedBatches.length})
        </button>
        <button
          onClick={() => setActiveTab("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "all"
              ? "bg-gray-800 text-white shadow-xs"
              : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
          }`}
        >
          All Packaged ({readyBatches.length + dispatchedBatches.length})
        </button>
      </div>

      {/* Batches List */}
      {displayedBatches.length === 0 ? (
        <div className="card bg-white p-12 text-center border border-gray-200/80 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3 text-xl border border-emerald-200">
            📦
          </div>
          <h4 className="text-sm font-bold text-gray-900 mb-1">
            {activeTab === "in_facility"
              ? "No Packaged Batches in Facility"
              : activeTab === "dispatched"
              ? "No Dispatched Batches Yet"
              : "No Packaged Batches Found"}
          </h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
            {activeTab === "in_facility"
              ? "Batches will appear here once you package them into serialized bottles using the Bottling Studio."
              : "Once you dispatch packaged batches to distributors, their tracking status will appear here."}
          </p>
          {activeTab === "in_facility" && (
            <Link
              href="/dashboard/supply-chain/processed"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
            >
              <span>🍯</span>
              <span>Go to Bottling Studio</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {displayedBatches.map((batch) => {
            // Find live bottles from bottleInventory state, falling back to batch.bottleUnits
            const bottles =
              batch.bottleUnits && batch.bottleUnits.length > 0
                ? batch.bottleUnits.map((bu: any) => {
                    const live = bottleInventory.find((b) => b.id === bu.id);
                    const merged = live ? { ...bu, ...live } : bu;
                    const traceToken = merged.traceToken || createTraceToken(batch.batchId, merged.serial);
                    return { ...merged, traceToken };
                  })
                : [];

            const totalUnits = bottles.length;
            const inFacilityBottles = bottles.filter((b: any) => !b.currentOwnerId || b.currentOwnerId === user.id);
            const dispatchedBottles = bottles.filter((b: any) => b.currentOwnerId && b.currentOwnerId !== user.id);

            const batchSelectedIds = bottles.filter((b: any) => selectedBottleIds.includes(b.id)).map((b: any) => b.id);
            const allBatchSelected = inFacilityBottles.length > 0 && inFacilityBottles.every((b: any) => selectedBottleIds.includes(b.id));

            const firstBottle = bottles[0];
            const sampleTraceToken = firstBottle?.traceToken || (firstBottle?.serial ? createTraceToken(batch.batchId, firstBottle.serial) : batch.traceToken);

            return (
              <div
                key={batch.id || batch.batchId}
                className="bg-white rounded-2xl border border-emerald-200/90 shadow-sm hover:border-emerald-300 transition-all p-5 sm:p-6 space-y-4"
              >
                {/* Batch Top Info */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-gray-100">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-extrabold text-sm text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-lg border border-gray-200">
                        {batch.batchId}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {batch.honeyType || "Wild Himalayan Multifloral"}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Finished Goods (In Stock)</span>
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
                      <span>Origin:</span>
                      <span className="font-semibold text-gray-700">{batch.location || batch.originLocation || "Ramnagar Forest Apiary Cluster, Nainital"}</span>
                      <span>•</span>
                      <span>Harvest:</span>
                      <span className="font-semibold text-gray-700">{batch.harvestDate ? new Date(batch.harvestDate).toLocaleDateString() : "—"}</span>
                    </p>
                  </div>

                  {/* Distribution Metrics */}
                  <div className="flex items-center gap-3 text-xs flex-wrap">
                    <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                      <span className="text-[10px] font-semibold text-emerald-700 block uppercase">Bottle Yield</span>
                      <span className="font-bold text-emerald-950">
                        {totalUnits} Serialized Bottles
                      </span>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                      <span className="text-[10px] font-semibold text-amber-700 block uppercase">Distribution</span>
                      <span className="font-bold text-amber-950">
                        {inFacilityBottles.length}/{totalUnits} In Facility
                        {dispatchedBottles.length > 0 && ` • ${dispatchedBottles.length} Dispatched`}
                      </span>
                    </div>

                    {batch.merkleRoot && (
                      <div className="bg-purple-50 border border-purple-200 px-3 py-1.5 rounded-xl" title={batch.merkleRoot}>
                        <span className="text-[10px] font-semibold text-purple-700 block uppercase">Merkle Root</span>
                        <span className="font-mono font-bold text-purple-900 text-xs">
                          {batch.merkleRoot.slice(0, 8)}...{batch.merkleRoot.slice(-6)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── BOTTLE INVENTORY UNIT TABLE / GRID (INDIVIDUAL UNIT TRACKING) ── */}
                <div className="bg-stone-50/70 rounded-2xl border border-gray-200/80 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-200/60">
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-gray-800 select-none">
                        <input
                          type="checkbox"
                          checked={allBatchSelected}
                          onChange={() => toggleSelectBatchBottles(bottles)}
                          disabled={inFacilityBottles.length === 0}
                          className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-gray-300 cursor-pointer disabled:opacity-50"
                        />
                        <span>Select Bottles</span>
                      </label>
                      <span className="text-[11px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                        Selected: {batchSelectedIds.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {batchSelectedIds.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const selectedUnits = bottles.filter((b: any) => batchSelectedIds.includes(b.id));
                              setReprintModalData({ batch, bottles: selectedUnits });
                            }}
                            className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                            title="Reprint QR seals for selected bottles"
                          >
                            <Printer className="w-3.5 h-3.5 text-amber-700" />
                            <span>Reprint QR ({batchSelectedIds.length})</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const selectedUnits = bottles.filter((b: any) => batchSelectedIds.includes(b.id));
                              openTransferModalForBottles(selectedUnits);
                            }}
                            className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Transfer Selected ({batchSelectedIds.length})</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Bottle Units Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                    {bottles.map((b: any) => {
                      const isSelected = selectedBottleIds.includes(b.id);
                      const isInFacility = !b.currentOwnerId || b.currentOwnerId === user.id;
                      const ownerName = b.currentOwner?.name || (isInFacility ? "Facility" : "Distributor");

                      return (
                        <div
                          key={b.id || b.serial}
                          className={`p-3 rounded-xl border transition-all text-xs space-y-2 select-none ${
                            isSelected
                              ? "bg-amber-50/90 border-amber-400 shadow-2xs"
                              : isInFacility
                              ? "bg-white border-gray-200 hover:border-amber-300"
                              : "bg-gray-100/70 border-gray-200 opacity-80"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-900">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleBottleSelection(b.id)}
                                disabled={!isInFacility}
                                className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-amber-500 border-gray-300 cursor-pointer disabled:opacity-40"
                              />
                              <span className="font-mono text-sm text-stone-900">#{b.serial}</span>
                            </label>

                            <span
                              className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                                isInFacility
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}
                            >
                              {isInFacility ? "In Facility" : "Dispatched"}
                            </span>
                          </div>

                          <div className="text-[10px] text-gray-500 space-y-0.5">
                            <div className="flex items-center justify-between">
                              <span>Status:</span>
                              <span className="font-semibold text-emerald-700">✓ {b.status || "MINTED"}</span>
                            </div>
                            <div className="flex items-center justify-between truncate">
                              <span>Custodian:</span>
                              <span className="font-semibold text-gray-700 truncate max-w-[100px]">{ownerName}</span>
                            </div>
                          </div>

                          {/* Quick Actions for this bottle */}
                          <div className="pt-1.5 flex items-center justify-between gap-1 border-t border-gray-100 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setQrModalBottle({ ...b, batchId: batch.batchId, traceToken: b.traceToken })}
                              className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
                              title="View individual bottle QR seal"
                            >
                              <QrCode className="w-3 h-3 text-amber-600" />
                              <span>QR Seal</span>
                            </button>

                            {isInFacility && (
                              <button
                                type="button"
                                onClick={() => openTransferModalForBottles([{ ...b, batch }])}
                                className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold transition-all flex items-center gap-1 cursor-pointer"
                                title="Transfer this unit"
                              >
                                <Truck className="w-3 h-3 text-amber-700" />
                                <span>Transfer</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Batch Footer Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = batchSelectedIds.length > 0
                          ? bottles.filter((b: any) => batchSelectedIds.includes(b.id))
                          : bottles;
                        setReprintModalData({ batch, bottles: target });
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      title="Reprint serialized QR stickers for selected bottles"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-700" />
                      <span>
                        {batchSelectedIds.length > 0
                          ? `Reprint Selected QR (${batchSelectedIds.length})`
                          : `Reprint QR Labels (${bottles.length})`}
                      </span>
                    </button>

                    {inFacilityBottles.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const target = batchSelectedIds.length > 0
                            ? bottles.filter((b: any) => batchSelectedIds.includes(b.id))
                            : inFacilityBottles;
                          openTransferModalForBottles(target);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Transfer Bottles ({batchSelectedIds.length > 0 ? batchSelectedIds.length : inFacilityBottles.length})</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/verify/${encodeURIComponent(batch.batchId)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full transition-colors shadow-2xs inline-flex items-center gap-1.5"
                      title="View uncollapsed cryptographic audit ledger"
                    >
                      <span>Audit Ledger</span>
                      <ExternalLink size={11} className="text-purple-500" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── TRANSFER BOTTLES MODAL (FLUID BOTTLE-WISE CUSTODY TRANSFER) ── */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-gray-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-amber-600" />
                  <span>Transfer Bottles</span>
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Flexible individual bottle custody movement on Sepolia blockchain
                </p>
              </div>
              <button
                onClick={() => setTransferModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {transferStep === "SELECT" ? (
              <div className="space-y-4">
                {/* Recipient Selection */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-gray-700 block">
                      Recipient (Distributor / Wholesaler / Retailer)
                    </label>
                    {recipients.length > 0 && (
                      <span className="text-[11px] text-emerald-700 font-semibold">
                        {recipients.length} certified downstream partners
                      </span>
                    )}
                  </div>
                  <select
                    value={selectedRecipientId || (recipients[0]?.id ?? "")}
                    onChange={(e) => setSelectedRecipientId(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-semibold focus:outline-none focus:border-amber-500 bg-white"
                  >
                    {recipients.length === 0 ? (
                      <option value="" disabled>
                        No authorized recipients found (Distributor / Wholesaler / Retailer)
                      </option>
                    ) : (
                      recipients.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} — {r.role} ({r.walletAddress ? `${r.walletAddress.slice(0, 6)}...${r.walletAddress.slice(-4)}` : r.email})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                {/* Selected Units Preview */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-700">Select Units</span>
                    <span className="font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                      {bottlesToTransfer.length} bottles selected
                    </span>
                  </div>
                  <div className="max-h-32 overflow-y-auto p-2.5 bg-gray-50 rounded-xl border border-gray-200 flex flex-wrap gap-1.5">
                    {bottlesToTransfer.map((b) => (
                      <span
                        key={b.id || b.serial}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-gray-200 font-mono text-[11px] font-bold text-gray-800 shadow-2xs"
                      >
                        <span>✓ #{b.serial}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Transfer Dispatch Info */}
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-amber-950 block">Dispatch &amp; Custody Movement</span>
                    <span className="text-[11px] text-amber-800">
                      Transferring selected retail bottles to certified distributor in 1 blockchain transaction
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-200/80 text-amber-950 font-bold text-[10px] shrink-0 font-mono">
                    1 Txn (Bulk)
                  </span>
                </div>

                {/* Blockchain Info */}
                <div className="p-3 bg-stone-50 rounded-xl border border-gray-200 text-xs space-y-1">
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Blockchain Network:</span>
                    <span className="font-mono font-bold text-gray-900">Sepolia</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>Estimated Gas:</span>
                    <span className="font-mono text-emerald-700 font-semibold">1 Transaction (Bulk Batched)</span>
                  </div>
                </div>

                {/* Notes Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-700 block">Transfer Notes (Optional)</label>
                  <input
                    type="text"
                    value={transferNotes}
                    onChange={(e) => setTransferNotes(e.target.value)}
                    placeholder="e.g. Dispatched via refrigerated delivery van #DL-4C-9021"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransferStep("CONFIRM")}
                    disabled={!selectedRecipientId}
                    className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <span>Review Transfer</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              /* Step 2: Confirm & Sign */
              <div className="space-y-4">
                <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                    <span className="text-amber-800 font-bold uppercase tracking-wider text-[10px]">
                      Transfer Summary
                    </span>
                    <span className="font-bold text-amber-950 font-mono">
                      {bottlesToTransfer.length} Bottles
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div>
                      <span className="text-gray-500 text-[10px] block">From (Current Custodian):</span>
                      <span className="font-bold text-gray-900 block">{user.name} ({user.role || "Processor"})</span>
                    </div>

                    <div>
                      <span className="text-gray-500 text-[10px] block">To (New Custodian):</span>
                      <span className="font-bold text-emerald-800 block">
                        {selectedRecipient?.name} ({selectedRecipient?.role})
                      </span>
                      {selectedRecipient?.walletAddress && (
                        <span className="text-[10px] font-mono text-gray-500 block">
                          Wallet: {selectedRecipient.walletAddress}
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-gray-500 text-[10px] block">Batch Provenance:</span>
                      <span className="font-bold text-gray-700 block">Original batch remains intact on-chain</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTransferStep("SELECT")}
                    disabled={isTransferring}
                    className="px-4 py-2 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteTransfer}
                    disabled={isTransferring}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {isTransferring ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Signing & Recording on Sepolia...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm & Sign Transfer</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SINGLE BOTTLE QR PREVIEW MODAL ── */}
      {qrModalBottle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl border border-gray-100">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <span className="font-bold text-xs text-gray-900">
                Bottle #{qrModalBottle.serial} QR Seal
              </span>
              <button
                onClick={() => setQrModalBottle(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <div
                id="single-bottle-qr-target"
                className="p-4 bg-white rounded-2xl shadow-inner border border-gray-100 inline-block mx-auto"
              >
                <QRCodeSVG
                  value={`${typeof window !== "undefined" ? window.location.origin : ""}/trace/bottle/${qrModalBottle.traceToken || qrModalBottle.id}`}
                  size={160}
                  level="M"
                />
              </div>

              {/* Direct Provenance Passport Access Button */}
              <a
                href={`/trace/bottle/${encodeURIComponent(qrModalBottle.traceToken || qrModalBottle.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 active:scale-95 border border-amber-300 text-amber-900 text-xs font-semibold transition-all shadow-2xs hover:shadow-xs group cursor-pointer"
                title="Open live consumer provenance passport in a new tab"
              >
                <span>Open Consumer Passport</span>
                <ExternalLink size={12} className="text-amber-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
              <span className="text-[10px] text-amber-800 font-bold uppercase block">
                Cryptographic Trace Token
              </span>
              <span className="font-mono text-xs font-bold text-amber-950 block truncate">
                {qrModalBottle.traceToken || "Generated at Packaging"}
              </span>
            </div>

            <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 text-center space-y-1">
              <span className="text-[11px] font-bold text-amber-900 flex items-center justify-center gap-1">
                <ShieldCheck size={12} className="text-amber-700" />
                <span>Consumer Provenance Verification</span>
              </span>
              <p className="text-[10px] text-amber-800/80 leading-relaxed">
                Scan this tamper-evident QR seal with a smartphone camera or click above to inspect the live consumer provenance passport.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handlePrintSingleBottle}
                className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                title="Print bottle QR sticker seal"
              >
                <Printer size={14} />
                <span>Print QR Seal</span>
              </button>
              <button
                type="button"
                onClick={() => setQrModalBottle(null)}
                className="py-2 px-4 rounded-xl border border-gray-300 font-bold text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Serialized QR Code Reprint Modal for Selected Bottles */}
      {reprintModalData && (
        <ReprintQRModal
          batch={reprintModalData.batch}
          bottles={reprintModalData.bottles}
          onClose={() => setReprintModalData(null)}
        />
      )}
    </div>
  );
}

// ── Retail Inventory / POS Page ──
function RetailInventoryPage({ batches, user, onRefresh }: { batches: any[]; user: any; onRefresh: () => void }) {
  const storeBatches = batches.filter((b) => isOwner(b, user.id) && !isPendingForUser(b, user.id));
  const [selectedBatchId, setSelectedBatchId] = useState<string>(storeBatches[0]?.batchId || "");
  const [buyerName, setBuyerName] = useState<string>("");
  const [billNumber, setBillNumber] = useState<string>("");
  const [storeLocation, setStoreLocation] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  useEffect(() => {
    if ((!selectedBatchId || !storeBatches.some((b) => b.batchId === selectedBatchId)) && storeBatches.length > 0) {
      setSelectedBatchId(storeBatches[0].batchId);
    }
  }, [storeBatches, selectedBatchId]);

  return (
    <div className="space-y-6">
      <div className="card bg-white p-6 border border-green-200 shadow-sm">
        <h2 className="text-lg font-bold text-gray-800 mb-1">🏪 Retail Point of Sale &amp; Consumer Billing</h2>
        <p className="text-gray-500 text-xs mb-4">
          Record the final consumer purchase. This action records the customer invoice and permanently locks the batch on the blockchain ledger.
        </p>

        {storeBatches.length === 0 ? (
          <div className="p-4 bg-green-50/60 border border-green-200 rounded-xl text-center">
            <p className="text-xs text-green-800 font-medium">
              No inventory ready for final sale. Batches transferred to your store will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">🍯 Select Honey Batch from Stock</label>
              <div className="relative">
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(e.target.value)}
                  className="w-full bg-green-50/30 border border-green-200 text-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-green-400 appearance-none pr-10"
                >
                  {storeBatches.map((b) => (
                    <option key={b.id || b.batchId} value={b.batchId}>
                      {b.batchId} — {b.honeyType || "Honey"} ({b.quantity} KG)
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-green-800">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-gray-700 mb-1">👤 Buyer / Customer Name</label>
                <input
                  type="text"
                  placeholder="e.g. Mrs. Sunita Sharma"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400 min-w-0"
                />
              </div>

              <div className="min-w-0">
                <label className="block text-xs font-semibold text-gray-700 mb-1">🧾 Consumer Bill / Invoice Number</label>
                <input
                  type="text"
                  placeholder="e.g. INV-2026-98765"
                  value={billNumber}
                  onChange={(e) => setBillNumber(e.target.value)}
                  className="border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400 min-w-0"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">📍 Store / Counter Location (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Khadi India Emporium, CP, New Delhi"
                value={storeLocation}
                onChange={(e) => setStoreLocation(e.target.value)}
                className="border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400"
              />
            </div>

            <button
              disabled={busy}
              onClick={async () => {
                if (!selectedBatchId || !billNumber) return alert("Please select a batch and enter bill number");

                setBusy(true);
                try {
                  const { getContractWithSigner } = await import("@/lib/blockchain");
                  const { ethers } = await import("ethers");
                  const contract = await getContractWithSigner();

                  const exists = await contract.doesBatchExist(selectedBatchId);
                  if (!exists) {
                    alert(`❌ Batch "${selectedBatchId}" not found on blockchain!`);
                    setBusy(false);
                    return;
                  }

                  const batch = await contract.getBatch(selectedBatchId);
                  const signerAddress = await (
                    await new ethers.BrowserProvider((window as any).ethereum)
                  )
                    .getSigner()
                    .then((s: any) => s.getAddress());

                  const currentOwner = batch[5];
                  const status = batch[6];

                  if (Number(status) === 6) {
                    alert(`⚠️ Batch "${selectedBatchId}" is ALREADY Completed/Locked!`);
                    setBusy(false);
                    return;
                  }

                  if (currentOwner.toLowerCase() !== signerAddress.toLowerCase()) {
                    alert(`❌ You are not the current owner of this batch on the blockchain.\nPlease accept the pending transfer first!`);
                    setBusy(false);
                    return;
                  }

                  if (Number(status) !== 5) { // 5 is Retail
                    alert(`❌ Batch is not in the correct 'Retail' stage on the blockchain.\nIt is currently in stage ${Number(status)}.\n(This happened due to the old dropdown bug). Please create a new batch to test this flow.`);
                    setBusy(false);
                    return;
                  }

                  const billHash = ethers.id(billNumber);
                  alert("Please approve the final sale transaction in MetaMask to lock the batch.");
                  const tx = await contract.completeRetailSale(selectedBatchId, billHash);
                  await tx.wait();

                  // Sync status with backend database
                  try {
                    await fetch(`/api/batches/${selectedBatchId}/complete`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        billHash,
                        billNumber,
                        buyerName: buyerName.trim() || "Retail Consumer",
                        location: storeLocation.trim() || user.name || "Khadi India Store",
                        txHash: tx.hash,
                      }),
                    });
                  } catch (e) {
                    console.error("Failed to sync completion to backend database", e);
                  }

                  alert("🎉 Consumer sale finalized on Blockchain. Batch is now permanently locked.");
                  setBillNumber("");
                  setBuyerName("");
                  setStoreLocation("");
                  onRefresh();
                } catch (err: any) {
                  console.error(err);
                  if (err.message?.includes("AccessControlUnauthorizedAccount")) {
                    alert("❌ Your MetaMask wallet does not have the 'Retailer' role on the smart contract.");
                  } else if (err.message?.includes("InvalidTransition")) {
                    alert("❌ Batch cannot be locked because it was transferred with the wrong stage (e.g. Processing instead of Retail).");
                  } else {
                    alert("Failed to finalize: " + (err.reason || err.message));
                  }
                } finally {
                  setBusy(false);
                }
              }}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-6 rounded-xl w-full text-sm transition-colors shadow-sm disabled:opacity-50"
            >
              {busy ? "Finalizing on Blockchain..." : "🔒 Finalize Sale on Blockchain"}
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-700 text-sm">📦 Current Store Inventory</h3>
        </div>
        <BatchTable
          batches={batches}
          user={user}
          emptyMessage="No inventory yet. Batches will appear here when they are transferred to your store."
          onRefresh={onRefresh}
        />
      </div>
    </div>
  );
}

// ── Generic Filtered List Page ──
function FilteredListPage({
  title,
  icon,
  description,
  batches,
  user,
  filterFn,
  emptyMessage,
  showActions = true,
  onRefresh,
}: {
  title: string;
  icon: React.ReactNode;
  description: string;
  batches: any[];
  user: any;
  filterFn?: (b: any) => boolean;
  emptyMessage: string;
  showActions?: boolean;
  onRefresh: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "PENDING" | "HIGH_VOLUME">("ALL");

  const baseBatches = filterFn ? batches.filter(filterFn) : batches;

  // Search & Category Filter
  const filtered = baseBatches.filter((b) => {
    const q = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !q ||
      b.batchId?.toLowerCase().includes(q) ||
      b.honeyType?.toLowerCase().includes(q) ||
      b.location?.toLowerCase().includes(q) ||
      b.beekeeper?.name?.toLowerCase().includes(q) ||
      b.hive?.hiveCode?.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeFilter === "PENDING") {
      const events = b.events || [];
      return events[events.length - 1]?.stage === "PENDING_TRANSFER";
    }

    if (activeFilter === "HIGH_VOLUME") {
      const qNum = Number(b.quantityKg || (b.quantity ? b.quantity.toString() : 0));
      return qNum >= 5;
    }

    return true;
  });

  const totalVolume = baseBatches.reduce((acc, b) => acc + Number(b.quantityKg || (b.quantity ? b.quantity.toString() : 0) || 0), 0);
  const pendingActionsCount = baseBatches.filter((b) => {
    const events = b.events || [];
    return events[events.length - 1]?.stage === "PENDING_TRANSFER";
  }).length;


  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              {icon}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h1>
            {user.role === "PROCESSOR" && (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                Facility Unit #1
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">{description}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onRefresh}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl shadow-2xs transition-colors cursor-pointer"
            title="Refresh from Blockchain Ledger"
          >
            <RefreshCw size={13} className="text-gray-500" strokeWidth={2} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Batches</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Package size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{baseBatches.length}</p>
          <p className="text-[11px] text-gray-500 mt-1">Batches registered in custody</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Volume</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Scale size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-blue-900">{totalVolume.toFixed(1)} KG</p>
          <p className="text-[11px] text-gray-500 mt-1">Raw weight across inventory</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Pending Sign-offs</span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${pendingActionsCount > 0 ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-500"}`}>
              <ClipboardCheck size={18} strokeWidth={2} />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-bold text-amber-700">{pendingActionsCount}</p>
            {pendingActionsCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 animate-pulse">
                Action Required
              </span>
            )}
          </div>
          <p className="text-[11px] text-gray-500 mt-1">Awaiting custody confirmation</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Ledger Security</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-800">100% On-Chain</p>
          <p className="text-[11px] text-gray-500 mt-1">Sepolia smart contract verified</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-xs">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
            <Search size={14} strokeWidth={2} />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Batch ID, Flora, Hive Code, Beekeeper, or Location..."
            className="w-full pl-9 pr-4 py-2 text-xs font-medium text-gray-900 placeholder:text-gray-400 bg-gray-50/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "ALL"
              ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-600/30"
              : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"
              }`}
          >
            All ({baseBatches.length})
          </button>
          <button
            onClick={() => setActiveFilter("PENDING")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "PENDING"
              ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-2xs border border-amber-700/30"
              : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"
              }`}
          >
            Pending Actions ({pendingActionsCount})
          </button>
          <button
            onClick={() => setActiveFilter("HIGH_VOLUME")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "HIGH_VOLUME"
              ? "bg-gradient-to-r from-amber-500 to-yellow-600 text-white shadow-2xs border border-amber-600/30"
              : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"
              }`}
          >
            High Volume (&ge;5 KG)
          </button>
        </div>
      </div>

      {/* Main List Container */}
      <div className="bg-white rounded-2xl shadow-xs border border-gray-200/90 overflow-hidden">
        <BatchTable
          batches={filtered}
          user={user}
          emptyMessage={
            searchTerm
              ? `No batches matching "${searchTerm}". Try another search term.`
              : emptyMessage
          }
          showActions={showActions}
          onRefresh={onRefresh}
        />
      </div>


    </div>
  );
}

// ── MAIN PAGE ──
function isPendingForUser(b: any, userId: string | number) {
  const lastEvent = b.events?.[b.events.length - 1];
  return lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === userId;
}

export function isOwner(batch: any, userId: string | number) {
  const events = batch.events || [];
  if (events.length === 0) return batch.beekeeperId === userId;

  const lastEvent = events[events.length - 1];

  if (lastEvent.stage === "PENDING_TRANSFER") {
    if (events.length >= 2) {
      return events[events.length - 2].actorId === userId;
    }
    return batch.beekeeperId === userId;
  }

  // If the last event was done by a LAB, ownership belongs to the actor BEFORE the lab
  if (lastEvent.stage === "QUALITY_TESTED" || lastEvent.stage === "TEST_REQUESTED" || lastEvent.stage === "LAB_TESTING") {
    // Find the last event that wasn't a lab event
    const nonLabEvent = [...events].reverse().find(e =>
      e.stage !== "QUALITY_TESTED" && e.stage !== "TEST_REQUESTED" && e.stage !== "LAB_TESTING"
    );
    if (nonLabEvent) {
      // If the non-lab event was PENDING_TRANSFER, the owner is the actor before that
      if (nonLabEvent.stage === "PENDING_TRANSFER") {
        const preTransferIndex = events.indexOf(nonLabEvent) - 1;
        if (preTransferIndex >= 0) return events[preTransferIndex].actorId === userId;
        return batch.beekeeperId === userId;
      }
      return nonLabEvent.actorId === userId;
    }
    return batch.beekeeperId === userId;
  }

  return lastEvent.actorId === userId;
}

export default function SupplyChainDashboard() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [batches, setBatches] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("honeychain_supply_batches");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("honeychain_supply_batches");
      if (cached) return false;
    }
    return true;
  });

  const slug = pathname.split("/").pop() || "feature";

  const fetchData = async (isBackground = false) => {
    try {
      if (!isBackground && batches.length === 0) setLoading(true);
      const data = await honeyApi.getBatches();
      if (Array.isArray(data)) {
        setBatches(data);
        try {
          sessionStorage.setItem("honeychain_supply_batches", JSON.stringify(data));
        } catch {}
      }
    } catch (err) {
      console.error("Error fetching batches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData(batches.length > 0);
  }, [user]);

  const refresh = () => {
    fetchData(false);
  };

  if (!user) return null;

  if (loading) {
    return <BeeLoader fullScreen={false} message="Syncing with Blockchain Ledger..." />;
  }

  // ── PROCESSOR TABS ──
  if (user.role === "PROCESSOR") {
    if (slug === "incoming") {
      return (
        <FilteredListPage
          title="Incoming Raw Honey"
          icon={<PackageOpen className="w-5 h-5 text-amber-700" strokeWidth={1.8} />}
          description="Batches received from beekeepers awaiting processing."
          batches={batches}
          user={user}
          filterFn={(b) => isPendingForUser(b, user.id)}
          emptyMessage="No incoming raw honey batches at this time."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "processing") {
      return (
        <FilteredListPage
          title="Processing Queue"
          icon={<Factory className="w-5 h-5 text-amber-700" strokeWidth={1.8} />}
          description="Batches currently being processed in your facility."
          batches={batches}
          user={user}
          filterFn={(b) => b.status === "PROCESSING" && isOwner(b, user.id) && !isPendingForUser(b, user.id)}
          emptyMessage="No batches in the processing queue currently."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "processed") {
      return <ProcessedBatchesPage batches={batches} user={user} onRefresh={refresh} />;
    }
    if (slug === "packaged") {
      return <PackagedInventoryPage batches={batches} user={user} onRefresh={refresh} />;
    }
  }

  // ── LAB TABS ──
  if (user.role === "LAB") {
    if (slug === "pending") {
      return <LabTestingPage batches={batches} user={user} onRefresh={refresh} />;
    }
    if (slug === "results") {
      return <LabTestResultsPage batches={batches} user={user} onRefresh={refresh} />;
    }
  }

  // ── DISTRIBUTOR TABS ──
  if (user.role === "DISTRIBUTOR") {
    if (slug === "incoming") {
      return (
        <FilteredListPage
          title="Incoming Shipments"
          icon={<PackageOpen className="w-5 h-5 text-blue-700" strokeWidth={1.8} />}
          description="Batches transferred from processing plants awaiting your acceptance."
          batches={batches}
          user={user}
          filterFn={(b) => isPendingForUser(b, user.id)}
          emptyMessage="No incoming shipments at this time."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "warehouse") {
      return (
        <FilteredListPage
          title="Warehouse Stock"
          icon={<Warehouse className="w-5 h-5 text-blue-700" strokeWidth={1.8} />}
          description="Batches physically stored in your distribution center ready for dispatch."
          batches={batches}
          user={user}
          filterFn={(b) => b.status === "DISTRIBUTED" && isOwner(b, user.id) && !isPendingForUser(b, user.id)}
          emptyMessage="Warehouse is empty. Accept incoming shipments to add stock."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "transit") {
      return (
        <FilteredListPage
          title="In Transit"
          icon={<Truck className="w-5 h-5 text-indigo-700" strokeWidth={1.8} />}
          description="Shipments dispatched to retailers currently on the road awaiting their receipt."
          batches={batches}
          user={user}
          filterFn={(b) => {
            const events = b.events || [];
            if (events.length < 2) return false;
            const lastEvent = events[events.length - 1];
            const prevEvent = events[events.length - 2];
            return lastEvent.stage === "PENDING_TRANSFER" && prevEvent.actorId === user.id;
          }}
          emptyMessage="No shipments currently in transit to retailers."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "dispatch") {
      return (
        <FilteredListPage
          title="Dispatch History"
          icon={<Truck className="w-5 h-5 text-emerald-700" strokeWidth={1.8} />}
          description="Batches successfully delivered and received by retailers."
          batches={batches}
          user={user}
          filterFn={(b) =>
            (b.status === "RETAIL" || b.status === "COMPLETED") &&
            b.events?.some((e: any) => e.actorId === user.id)
          }
          emptyMessage="No completed dispatches yet."
          onRefresh={refresh}
        />
      );
    }
  }

  // ── WHOLESALER TABS ──
  if (user.role === "WHOLESALER") {
    if (slug === "purchases") {
      return (
        <FilteredListPage
          title="Incoming Purchases"
          icon={<PackageOpen className="w-5 h-5 text-amber-700" strokeWidth={1.8} />}
          description="Purchased batches awaiting receipt."
          batches={batches}
          user={user}
          filterFn={(b) => isPendingForUser(b, user.id)}
          emptyMessage="No incoming purchases yet."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "inventory") {
      return (
        <FilteredListPage
          title="Inventory"
          icon={<Warehouse className="w-5 h-5 text-amber-700" strokeWidth={1.8} />}
          description="Batches currently in your stock."
          batches={batches}
          user={user}
          filterFn={(b) => !["COMPLETED"].includes(b.status) && isOwner(b, user.id) && !isPendingForUser(b, user.id)}
          emptyMessage="Inventory is empty."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "transfers") {
      return (
        <FilteredListPage
          title="Retailer Transfers"
          icon={<Boxes className="w-5 h-5 text-amber-700" strokeWidth={1.8} />}
          description="Batches transferred to retailers."
          batches={batches}
          user={user}
          filterFn={(b) => ["RETAIL", "COMPLETED"].includes(b.status) && b.events?.some((e: any) => e.actorId === user.id)}
          emptyMessage="No transfers to retailers yet."
          onRefresh={refresh}
        />
      );
    }
  }

  // ── RETAILER TABS ──
  if (user.role === "RETAILER") {
    if (slug === "received") {
      return (
        <FilteredListPage
          title="Incoming Shipments"
          icon={<PackageOpen className="w-5 h-5 text-emerald-700" strokeWidth={1.8} />}
          description="Batches shipped to your store from distributors awaiting acceptance."
          batches={batches}
          user={user}
          filterFn={(b) => isPendingForUser(b, user.id)}
          emptyMessage="No incoming shipments awaiting receipt."
          onRefresh={refresh}
        />
      );
    }
    if (slug === "inventory") {
      return <RetailInventoryPage batches={batches} user={user} onRefresh={refresh} />;
    }
    if (slug === "sold") {
      return (
        <FilteredListPage
          title="Products Sold"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-700" strokeWidth={1.8} />}
          description="Batches that have been finalized and sold to consumers. These are permanently locked on the blockchain."
          batches={batches}
          user={user}
          filterFn={(b) => b.status === "COMPLETED" && isOwner(b, user.id)}
          emptyMessage="No products finalized as sold yet."
          showActions={false}
          onRefresh={refresh}
        />
      );
    }
  }

  // ── Fallback for any unmapped slug (404 Not Found) ──
  return (
    <div className="bg-white rounded-2xl p-12 text-center border border-gray-200/80 shadow-xs max-w-md mx-auto my-12">
      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
        <Package className="w-6 h-6" />
      </div>
      <h2 className="text-base font-bold text-gray-900 mb-1">Section Not Found</h2>
      <p className="text-xs text-gray-500 mb-6">
        The requested supply chain section does not exist or has been removed.
      </p>
      <Link
        href="/dashboard/supply-chain"
        className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
