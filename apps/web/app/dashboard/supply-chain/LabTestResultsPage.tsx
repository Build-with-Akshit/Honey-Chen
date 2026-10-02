"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  Search,
  RefreshCw,
  ShieldCheck,
  Scale,
} from "lucide-react";
import { getPinataGatewayUrl } from "@/lib/pinata";

interface LabTestResultsPageProps {
  batches: any[];
  user: any;
  onRefresh: () => void;
}

export function LabTestResultsPage({ batches, user, onRefresh }: LabTestResultsPageProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"ALL" | "PASS" | "FAIL">("ALL");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Collect all real tests conducted by this lab or present on batches
  const testedList = useMemo(() => {
    const list: { batch: any; test: any }[] = [];
    batches.forEach((batch) => {
      if (batch.qualityTests && batch.qualityTests.length > 0) {
        batch.qualityTests.forEach((test: any) => {
          list.push({ batch, test });
        });
      } else if (
        batch.status === "QUALITY_TESTED" ||
        batch.status === "TESTED" ||
        batch.events?.some((e: any) => e.stage === "QUALITY_TESTED")
      ) {
        const qualityEvent = batch.events?.find((e: any) => e.stage === "QUALITY_TESTED");
        const isFailed = Boolean(
          qualityEvent?.notes?.toLowerCase().includes("failed") ||
          qualityEvent?.location?.toLowerCase().includes("failed")
        );
        const cidFromNote = qualityEvent?.notes?.match(/Report CID:\s*([a-zA-Z0-9_-]+)/i)?.[1];
        list.push({
          batch,
          test: {
            id: `evt-${batch.id}`,
            result: isFailed ? "FAIL" : "PASS",
            testedAt: qualityEvent?.timestamp || batch.updatedAt,
            txHash: qualityEvent?.txHash || batch.blockchainTx,
            reportHash: batch.qualityCertificate || cidFromNote || qualityEvent?.reportHash || null,
            reportUrl: getPinataGatewayUrl(batch.qualityCertificate || cidFromNote || qualityEvent?.reportHash),
            moisture: batch.moisture ? Number(batch.moisture) : null,
            hfmContent: null,
            sucrose: null,
            fructose: null,
          },
        });
      }
    });
    return list;
  }, [batches]);

  // Filter and search
  const filteredTests = useMemo(() => {
    return testedList.filter(({ batch, test }) => {
      const normalizedResult = test.result?.toUpperCase?.().startsWith("PASS") ? "PASS" : test.result?.toUpperCase?.().startsWith("FAIL") ? "FAIL" : test.result;
      if (activeFilter === "PASS" && normalizedResult !== "PASS") return false;
      if (activeFilter === "FAIL" && normalizedResult !== "FAIL") return false;

      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      const batchId = (batch.batchId || "").toLowerCase();
      const honeyType = (batch.honeyType || "").toLowerCase();
      const location = (batch.location || "").toLowerCase();
      const result = (test.result || "").toLowerCase();
      return (
        batchId.includes(q) ||
        honeyType.includes(q) ||
        location.includes(q) ||
        result.includes(q)
      );
    });
  }, [testedList, activeFilter, searchTerm]);

  // Real database metrics
  const totalCount = testedList.length;
  const passedCount = testedList.filter((item) => item.test.result?.toUpperCase?.().startsWith("PASS")).length;
  const failedCount = testedList.filter((item) => item.test.result?.toUpperCase?.().startsWith("FAIL")).length;
  const totalVolume = testedList.reduce(
    (acc, curr) => acc + (parseFloat(curr.batch.quantity) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-purple-700" strokeWidth={1.8} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Test Results
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500">
            Laboratory chemical parameters, FSSAI compliance metrics & IPFS test reports.
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw size={13} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Stats Row (Matching Theme) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Total Tests
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
              <FlaskConical size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-purple-950">{totalCount}</p>
          <p className="text-[11px] text-gray-500 mt-1">Laboratory tests recorded</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Compliance Rate
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-800">
            {totalCount > 0 ? `${Math.round((passedCount / totalCount) * 100)}%` : "100%"}
          </p>
          <p className="text-[11px] text-gray-500 mt-1">{passedCount} Passed • {failedCount} Flagged</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Tested Volume
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Scale size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-blue-900">{totalVolume.toFixed(1)} KG</p>
          <p className="text-[11px] text-gray-500 mt-1">Raw batch weight tested</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Ledger Security
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <ShieldCheck size={18} strokeWidth={2} />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-800">100% On-Chain</p>
          <p className="text-[11px] text-gray-500 mt-1">Cryptographic IPFS hash anchored</p>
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
            placeholder="Search by Batch ID, Flora, or Location..."
            className="w-full pl-9 pr-4 py-2 text-xs font-medium text-gray-900 placeholder:text-gray-400 bg-gray-50/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setActiveFilter("ALL")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeFilter === "ALL"
                ? "bg-purple-700 text-white shadow-2xs"
                : "text-gray-600 hover:bg-purple-50 hover:text-purple-900"
            }`}
          >
            All ({totalCount})
          </button>
          <button
            onClick={() => setActiveFilter("PASS")}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeFilter === "PASS"
                ? "bg-emerald-700 text-white shadow-2xs"
                : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-900"
            }`}
          >
            Passed ({passedCount})
          </button>
          {failedCount > 0 && (
            <button
              onClick={() => setActiveFilter("FAIL")}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                activeFilter === "FAIL"
                  ? "bg-red-600 text-white shadow-2xs"
                : "text-gray-600 hover:bg-red-50 hover:text-red-900"
              }`}
            >
              Flagged ({failedCount})
            </button>
          )}
        </div>
      </div>

      {/* Test Results Cards List */}
      <div className="space-y-4">
        {filteredTests.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200/80 shadow-xs">
            <FlaskConical className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-gray-700">No test results found</h3>
            <p className="text-xs text-gray-400 mt-1">
              {searchTerm
                ? `No results matching "${searchTerm}".`
                : "Complete pending tests to view analytical parameter reports."}
            </p>
          </div>
        ) : (
          filteredTests.map(({ batch, test }, idx) => {
            const isPassed = test.result?.toUpperCase?.().startsWith("PASS");
            const reportUrl =
              test.reportUrl ||
              getPinataGatewayUrl(test.reportHash);
            const batchId = batch.batchId || `HC-${batch.id}`;
            const qualityEvent = batch.events?.find(
              (e: any) => e.stage === "QUALITY_TESTED"
            );
            const txHash = test.txHash || qualityEvent?.txHash || batch.blockchainTx;

            return (
              <div
                key={`${batch.id}-${test.id || idx}`}
                className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-xs hover:shadow-md transition-all space-y-4"
              >
                {/* Top Row: Batch ID, Badges & Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Batch ID */}
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-xs font-mono font-bold text-gray-900">
                      <span>{batchId}</span>
                      <button
                        onClick={() => handleCopy(batchId, `batch-${batchId}`)}
                        className="text-gray-400 hover:text-gray-700 transition-colors ml-0.5 cursor-pointer"
                        title="Copy Batch ID"
                      >
                        {copiedId === `batch-${batchId}` ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>

                    {/* Result Badge */}
                    {isPassed ? (
                      <span className="px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg inline-flex items-center gap-1.5 shadow-2xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>CBRTI Test Passed</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 text-xs font-semibold text-red-800 bg-red-50 border border-red-300 rounded-lg inline-flex items-center gap-1.5 shadow-2xs">
                        <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                        <span>CBRTI Test Failed</span>
                      </span>
                    )}

                    {/* On-Chain Verified Pill */}
                    {txHash && (
                      <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span>On-Chain Verified</span>
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-auto flex-wrap">
                    {reportUrl && (
                      <a
                        href={reportUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors shadow-2xs inline-flex items-center gap-1.5"
                        title="View IPFS Lab Report PDF"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-600" />
                        <span>View Lab Report</span>
                        <ExternalLink size={11} className="text-purple-400" />
                      </a>
                    )}
                    <Link
                      href={`/verify/${encodeURIComponent(batchId)}`}
                      target="_blank"
                      className="px-3 py-1.5 text-xs font-semibold text-purple-900 bg-purple-50 border border-purple-300 rounded-lg hover:bg-purple-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                      title="View uncollapsed cryptographic audit ledger"
                    >
                      <span>Audit Ledger</span>
                      <ExternalLink size={12} />
                    </Link>
                    <Link
                      href={`/trace/${encodeURIComponent(batchId)}`}
                      target="_blank"
                      className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
                      title="View full blockchain trace & audit report"
                    >
                      <span>Public Trace</span>
                      <ExternalLink size={12} />
                    </Link>
                  </div>
                </div>

                {/* Middle Row: Batch & Lab Testing Meta */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-600">
                  <div>
                    <span className="text-gray-400 block text-[11px]">Honey Flora:</span>
                    <p className="font-semibold text-gray-800 mt-0.5">
                      {batch.honeyType || "Mixed Flora"}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[11px]">Tested Sample:</span>
                    <p className="font-semibold text-gray-800 mt-0.5">
                      100 ml <span className="text-gray-400 font-normal">({batch.quantity} KG batch)</span>
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[11px]">Testing Lab:</span>
                    <p className="font-semibold text-gray-800 mt-0.5 truncate" title={user.name || "CBRTI Pune"}>
                      {user.name || "Central Bee Research (CBRTI)"}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[11px]">Tested On:</span>
                    <p className="font-semibold text-gray-800 mt-0.5">
                      {test.testedAt ? new Date(test.testedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      }) : "Recorded"}
                    </p>
                  </div>
                </div>

                {/* Chemical & Quality Parameters Grid (Real Data from Test Submission) */}
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
                      <FlaskConical size={13} className="text-purple-600" />
                      Scientific Parameters Analysis
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      Evaluated to FSSAI Limits
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {/* Moisture */}
                    <div className="bg-white rounded-lg p-2.5 border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-gray-400 block font-medium">Moisture (%)</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {test.moisture !== null && test.moisture !== undefined ? `${test.moisture}%` : "—"}
                      </p>
                      <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded inline-block mt-1">
                        Limit: &lt; 20%
                      </span>
                    </div>

                    {/* HFM / Adulteration */}
                    <div className="bg-white rounded-lg p-2.5 border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-gray-400 block font-medium">HFM / Adulteration (%)</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {test.hfmContent !== null && test.hfmContent !== undefined ? `${test.hfmContent}%` : "—"}
                      </p>
                      <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded inline-block mt-1">
                        Purity Check
                      </span>
                    </div>

                    {/* Sucrose */}
                    <div className="bg-white rounded-lg p-2.5 border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-gray-400 block font-medium">Sucrose (%)</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {test.sucrose !== null && test.sucrose !== undefined ? `${test.sucrose}%` : "—"}
                      </p>
                      <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded inline-block mt-1">
                        Limit: &lt; 5%
                      </span>
                    </div>

                    {/* Fructose */}
                    <div className="bg-white rounded-lg p-2.5 border border-slate-200/70 shadow-2xs">
                      <span className="text-[10px] text-gray-400 block font-medium">Fructose (%)</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {test.fructose !== null && test.fructose !== undefined ? `${test.fructose}%` : "—"}
                      </p>
                      <span className="text-[10px] font-medium text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded inline-block mt-1">
                        Hexose Sugar
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer: Tx Hash & IPFS CID */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-400 pt-1">
                  {txHash ? (
                    <div className="flex items-center gap-1.5">
                      <span>Tx:</span>
                      <span className="font-mono text-gray-600 truncate max-w-[200px] sm:max-w-[320px]">
                        {txHash}
                      </span>
                      <button
                        onClick={() => handleCopy(txHash, `tx-${txHash}`)}
                        className="text-gray-400 hover:text-gray-600 cursor-pointer"
                        title="Copy Tx Hash"
                      >
                        {copiedId === `tx-${txHash}` ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  ) : <div />}

                  {test.reportHash && (
                    <div className="flex items-center gap-1.5">
                      <span>IPFS CID:</span>
                      <span className="font-mono text-gray-600 truncate max-w-[150px] sm:max-w-[240px]">
                        {test.reportHash}
                      </span>
                      <button
                        onClick={() => handleCopy(test.reportHash, `cid-${test.reportHash}`)}
                        className="text-gray-400 hover:text-gray-600 cursor-pointer"
                        title="Copy IPFS CID"
                      >
                        {copiedId === `cid-${test.reportHash}` ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
