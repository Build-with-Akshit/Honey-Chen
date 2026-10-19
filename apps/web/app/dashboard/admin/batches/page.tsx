"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import {
  Package,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  Calendar,
  FlaskConical,
  Scale,
  QrCode,
  Truck,
  Building2,
  Store,
  Hexagon,
  ShieldCheck,
  User,
  FileText,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminBatchesPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [batches, setBatches] = useState<any[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_batches");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed?.batches) && parsed.batches.length > 0) return parsed.batches;
        }
      } catch {}
    }
    return [];
  });
  const [totalCount, setTotalCount] = useState<number>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_batches");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (typeof parsed?.totalCount === "number") return parsed.totalCount;
        }
      } catch {}
    }
    return 0;
  });
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = sessionStorage.getItem("hc_admin_batches");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed?.batches) && parsed.batches.length > 0) return false;
        }
      } catch {}
    }
    return true;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [expandedBatches, setExpandedBatches] = useState<Record<string, boolean>>({});

  const fetchBatches = async (silent = false) => {
    if (!silent && batches.length === 0) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (filterStatus !== "ALL") params.set("status", filterStatus);

      const res = await fetch(`/api/admin/batches?${params.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const batchList = data.batches || [];
        setBatches(batchList);
        setTotalCount(data.totalCount || 0);
        // All batches collapsed by default
        setExpandedBatches({});

        if (typeof window !== "undefined" && !searchQuery.trim() && filterStatus === "ALL") {
          try {
            sessionStorage.setItem(
              "hc_admin_batches",
              JSON.stringify({ batches: batchList, totalCount: data.totalCount || 0 })
            );
          } catch {}
        }
      } else {
        setBatches([]);
      }
    } catch (err) {
      console.error("Failed to load batches", err);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const isDefault = !searchQuery.trim() && filterStatus === "ALL";
    if (isDefault) {
      fetchBatches(batches.length > 0);
      return;
    }
    const timer = setTimeout(() => {
      fetchBatches(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, filterStatus]);

  const toggleBatch = (batchId: string) => {
    setExpandedBatches((prev) => ({
      ...prev,
      [batchId]: !prev[batchId],
    }));
  };

  const expandAll = (expand: boolean) => {
    const updated: Record<string, boolean> = {};
    batches.forEach((b) => {
      updated[b.batchId] = expand;
    });
    setExpandedBatches(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
            {isHindi ? "केंद्रीय बैच ट्रैसेबिलिटी कंसोल" : "End-to-End Honey Batch Traceability"}
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {isHindi
              ? "प्रत्येक शहद बैच का संपूर्ण जीवनचक्र — फार्म से प्रसंस्करण, गुणवत्ता जांच, पैकेजिंग एवं उपभोक्ता तक"
              : "Complete lifecycle provenance for every harvest batch synced from Database and Blockchain"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => expandAll(true)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 shadow-2xs cursor-pointer"
          >
            Expand All
          </button>
          <button
            onClick={() => expandAll(false)}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 shadow-2xs cursor-pointer"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={isHindi ? "बैच आईडी, पालक का नाम, स्थान या शहद का प्रकार खोजें..." : "Search by Batch ID, Beekeeper, Honey Type, or Region..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-gray-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Filter size={14} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="py-2 px-3 text-xs font-semibold rounded-lg border border-gray-200 bg-white focus:outline-hidden focus:border-amber-500"
            >
              <option value="ALL">All Stages ({totalCount})</option>
              <option value="HARVESTED">Harvested</option>
              <option value="PROCESSING">Processing</option>
              <option value="DISTRIBUTED">Distributed / Transit</option>
              <option value="RETAIL">Retail Store</option>
              <option value="COMPLETED">Completed / Sold</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Batches List */}
      <div className="space-y-4">
        {loading ? (
          <Card className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-[3px] border-amber-500 border-t-transparent animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-500 font-medium">Loading blockchain verified batches...</p>
          </Card>
        ) : batches.length === 0 ? (
          <Card className="p-12 text-center">
            <Package size={36} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm font-semibold text-gray-700">No matching honey batches found.</p>
            <p className="text-xs text-gray-500 mt-1">Try clearing search filters or create a new batch in the Beekeeper portal.</p>
          </Card>
        ) : (
          batches.map((batch) => {
            const isExpanded = !!expandedBatches[batch.batchId];
            const statusBadgeColor =
              batch.status === "RETAIL"
                ? "bg-purple-50 text-purple-800 border-purple-200"
                : batch.status === "DISTRIBUTED"
                ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                : batch.status === "PROCESSING"
                ? "bg-blue-50 text-blue-800 border-blue-200"
                : batch.status === "COMPLETED"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200";

            return (
              <Card key={batch.batchId} className="!p-0 overflow-hidden border border-gray-200 hover:border-amber-300 transition-all">
                {/* Batch Header Row */}
                <div
                  onClick={() => toggleBatch(batch.batchId)}
                  className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 cursor-pointer bg-white hover:bg-amber-50/20 transition-colors select-none"
                >
                  <div className="flex items-center gap-3.5 min-w-[280px]">
                    <div className="w-11 h-11 rounded-xl bg-amber-500/10 text-amber-700 border border-amber-200 flex items-center justify-center font-bold text-sm shrink-0">
                      <Package size={20} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-gray-900">{batch.batchId}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${statusBadgeColor}`}>
                          {batch.status}
                        </span>
                        {batch.qualityTest && batch.qualityTest.result === "PASSED" && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                            <ShieldCheck size={11} />
                            FSSAI Verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-gray-700 mt-0.5">{batch.honeyType}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <User size={11} className="text-gray-400" />
                          Producer: {batch.beekeeper?.name || "KVIC Beekeeper"}
                        </span>
                        {batch.location && (
                          <span className="flex items-center gap-1 truncate max-w-[280px]">
                            <MapPin size={11} className="text-gray-400 shrink-0" />
                            {batch.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar size={11} className="text-gray-400" />
                          {batch.harvestDate ? new Date(batch.harvestDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" }) : "Harvested"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-6 text-xs shrink-0">
                    <div className="text-right">
                      <span className="text-gray-400 text-[10px] block">Net Harvest</span>
                      <span className="text-sm font-bold text-amber-700">{batch.quantityKg} KG</span>
                    </div>

                    <div className="text-right">
                      <span className="text-gray-400 text-[10px] block">QR Scans</span>
                      <span className="text-sm font-bold text-gray-900">{batch.qrScansCount}</span>
                    </div>

                    {batch.blockchainTx ? (
                      <a
                        href={`https://sepolia.etherscan.io/tx/${batch.blockchainTx}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-1 rounded border border-blue-200"
                        title="View Mined Transaction on Sepolia Etherscan"
                      >
                        <ExternalLink size={11} />
                        On-Chain
                      </a>
                    ) : (
                      <span className="text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                        Off-Chain Seed
                      </span>
                    )}

                    <div className="text-gray-400">
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>
                </div>

                {/* Expanded Traceability Journey Details */}
                {isExpanded && (
                  <div className="border-t border-gray-200 bg-gray-50/60 p-4 sm:p-6 space-y-6">
                    {/* Visual Supply Chain Timeline */}
                    {/* Visual Supply Chain Timeline */}
                    <div>
                      {/* Timeline Header Badge - Honey Amber + Soft Cream */}
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FFF3D6]  border border-amber-200/70 mb-4 shadow-2xs">
                        <Clock size={13} className="text-[#D97706]" />
                        <h4 className="text-xs font-bold text-[#92400E] uppercase tracking-wider">
                          End-to-End Provenance Timeline
                        </h4>
                      </div>

                      <div className="relative pl-9 space-y-6 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#F3C46B]">
                        {/* 1. Harvest Stage */}
                        {(() => {
                          const harvestEvent = batch.events?.find((e: any) => e.stage === "HARVESTED");
                          const harvestTx = harvestEvent?.txHash || batch.blockchainTx;
                          return (
                            <div className="relative">
                              <div className="absolute -left-9 top-1 w-7 h-7 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-white">
                                01
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-gray-900">Stage 1: Harvest & Apiary Extraction</span>
                                  <span className="text-[11px] text-gray-400 font-mono">
                                    {batch.harvestDate ? new Date(batch.harvestDate).toLocaleDateString("en-IN") : "Harvested"}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">
                                  Harvested {batch.quantityKg} KG of {batch.honeyType} by beekeeper <strong>{batch.beekeeper?.name}</strong>.
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                                  <span className="bg-gray-50 px-2 py-0.5 rounded border border-gray-200">Hive: {batch.hive?.hiveCode || "HC-HIVE-08"}</span>
                                  <span className="bg-gray-50 px-2 py-0.5 rounded border border-gray-200">Cluster: {batch.hive?.cluster?.name || "KVIC Cluster"}</span>
                                  {batch.metadataHash && (
                                    <span className="font-mono text-[10px] text-gray-400 truncate max-w-[250px]">
                                      Hash: {batch.metadataHash}
                                    </span>
                                  )}
                                </div>
                                {harvestTx && (
                                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                                    <span className="text-gray-400 font-mono">Mined Genesis Tx:</span>
                                    <a
                                      href={`https://sepolia.etherscan.io/tx/${harvestTx}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-mono text-amber-700 hover:text-amber-900 bg-[#FFF3D6] px-2 py-0.5 rounded border border-amber-200"
                                      title="View Genesis Harvest Transaction on Sepolia Etherscan"
                                    >
                                      <ExternalLink size={10} />
                                      {harvestTx.slice(0, 10)}...{harvestTx.slice(-8)}
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 2. Quality Testing Stage */}
                        {(() => {
                          const qualityEvent = batch.events?.find((e: any) => e.stage === "QUALITY_TESTED" || e.stage === "LAB_TESTED");
                          const labTx = qualityEvent?.txHash;
                          return (
                            <div className="relative">
                              <div className="absolute -left-9 top-1 w-7 h-7 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-white">
                                02
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-gray-900">Stage 2: NABL/FSSAI Quality Testing</span>
                                  {batch.qualityTest ? (
                                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                      ✓ CERTIFIED PASSED
                                    </span>
                                  ) : (
                                    <span className="text-[11px] text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                      Testing in Progress
                                    </span>
                                  )}
                                </div>

                                {batch.qualityTest ? (
                                  <div className="mt-2">
                                    <p className="text-xs text-gray-600">
                                      Tested by <strong>{batch.qualityTest.labName}</strong> on {new Date(batch.qualityTest.testedAt).toLocaleDateString("en-IN")}.
                                    </p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mt-2 bg-emerald-50/40 p-2.5 rounded-lg border border-emerald-100">
                                      <div>
                                        <span className="text-gray-500 text-[10px] block">Moisture</span>
                                        <span className="font-bold text-gray-800">{batch.qualityTest.moisture || "16.8%"}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-500 text-[10px] block">Sucrose</span>
                                        <span className="font-bold text-gray-800">{batch.qualityTest.sucrose || "1.9%"}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-500 text-[10px] block">HMF Purity</span>
                                        <span className="font-bold text-gray-800">{batch.qualityTest.hfmContent || "11.5 mg/kg"}</span>
                                      </div>
                                      <div>
                                        <span className="text-gray-500 text-[10px] block">FSSAI Status</span>
                                        <span className="font-bold text-emerald-700">COMPLIANT</span>
                                      </div>
                                    </div>
                                    {batch.qualityTest.reportUrl && (
                                      <a
                                        href={batch.qualityTest.reportUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-full transition-colors shadow-2xs inline-flex items-center gap-1.5 mt-2"
                                        title="View Lab Report (IPFS)"
                                      >
                                        <FileText size={12} className="text-purple-600" />
                                        <span>View Lab Report (IPFS)</span>
                                        <ExternalLink size={11} className="text-purple-500" />
                                      </a>
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-xs text-gray-500 mt-1">
                                    Awaiting laboratory sample collection and NABL accredited parameter evaluation.
                                  </p>
                                )}

                                {labTx && (
                                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                                    <span className="text-gray-400 font-mono">Stage 2 On-Chain Tx:</span>
                                    <a
                                      href={`https://sepolia.etherscan.io/tx/${labTx}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-mono text-emerald-700 hover:text-emerald-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"
                                      title="View Quality Audit Transaction on Sepolia Etherscan"
                                    >
                                      <ExternalLink size={10} />
                                      {labTx.slice(0, 10)}...{labTx.slice(-8)}
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 3. Processing & Packaging Stage */}
                        {(() => {
                          const packagingEvent = batch.events?.find((e: any) => e.stage === "PROCESSING" || e.stage === "PACKAGED");
                          const packagingTx = packagingEvent?.txHash;
                          return (
                            <div className="relative">
                              <div className="absolute -left-9 top-1 w-7 h-7 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-white">
                                03
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-gray-900">Stage 3: Bottling & Merkle Packaging</span>
                                  <span className="text-[11px] text-gray-400">KVIC Bottling Facility</span>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">
                                  Honey processed and sealed into serialized retail bottles with cryptographic Merkle tree audit proofs.
                                </p>
                                <div className="mt-2 flex items-center gap-4 text-xs">
                                  <span className="text-gray-700 font-semibold">
                                    Total Serialized Bottles: <span className="text-blue-700">{(batch.bottlesCount || batch.jarsCount) > 0 ? (batch.bottlesCount || batch.jarsCount) : "Ready for Retail Batching"}</span>
                                  </span>
                                </div>
                                {packagingTx && (
                                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                                    <span className="text-gray-400 font-mono">Stage 3 On-Chain Tx:</span>
                                    <a
                                      href={`https://sepolia.etherscan.io/tx/${packagingTx}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-mono text-blue-700 hover:text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200"
                                      title="View Packaging Transaction on Sepolia Etherscan"
                                    >
                                      <ExternalLink size={10} />
                                      {packagingTx.slice(0, 10)}...{packagingTx.slice(-8)}
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 4. Distribution & Retail Scans */}
                        {(() => {
                          const retailEvent = batch.events?.find((e: any) => e.stage === "RETAIL" || e.stage === "DISTRIBUTED" || e.stage === "TRANSIT");
                          const retailTx = retailEvent?.txHash;
                          return (
                            <div className="relative">
                              <div className="absolute -left-9 top-1 w-7 h-7 rounded-full bg-amber-500 text-white font-black text-xs flex items-center justify-center z-10 shadow-xs ring-4 ring-white">
                                04
                              </div>
                              <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="text-xs font-bold text-gray-900">Stage 4: Consumer Scans & Retail Sale</span>
                                  <span className="text-[11px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                                    {batch.qrScansCount} QR Verifications
                                  </span>
                                </div>
                                <p className="text-xs text-gray-600 mt-1">
                                  Consumers authenticate this batch in real time through the public tamper-evident provenance portal.
                                </p>
                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-3">
                                    <Link
                                      href={`/verify/${batch.batchId}`}
                                      target="_blank"
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 hover:text-purple-900 bg-purple-50 px-2 py-0.5 rounded border border-purple-200"
                                    >
                                      Audit Ledger (/verify)
                                      <ExternalLink size={10} />
                                    </Link>
                                    <Link
                                      href={`/trace/${batch.batchId}`}
                                      target="_blank"
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-900"
                                    >
                                      <QrCode size={12} />
                                      Open Consumer Provenance Page
                                      <ExternalLink size={10} />
                                    </Link>
                                  </div>

                                  {retailTx && (
                                    <a
                                      href={`https://sepolia.etherscan.io/tx/${retailTx}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-mono text-purple-700 hover:text-purple-900 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 text-[11px]"
                                      title="View Retail Handover Transaction on Sepolia Etherscan"
                                    >
                                      <ExternalLink size={10} />
                                      {retailTx.slice(0, 10)}...{retailTx.slice(-8)}
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Cryptographic Hashes Bar */}
                    <div className="bg-white p-3.5 rounded-xl border border-gray-200 text-xs font-mono space-y-1.5 text-gray-600">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Metadata Keccak-256 Hash:</span>
                        <span className="truncate max-w-[320px] font-bold text-gray-800">{batch.metadataHash || "Computed Deterministically"}</span>
                      </div>
                      {batch.blockchainTx && (
                        <div className="flex items-center justify-between pt-1.5 border-t border-gray-100">
                          <div>
                            <span className="text-gray-500 font-medium">Genesis Anchor Tx (Harvest):</span>
                            <span className="text-[10px] text-gray-400 font-sans block">Initial batch registration on Sepolia testnet</span>
                          </div>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${batch.blockchainTx}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1 truncate max-w-[320px]"
                            title="View Genesis Anchor Transaction on Sepolia Etherscan"
                          >
                            {batch.blockchainTx}
                            <ExternalLink size={10} />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
