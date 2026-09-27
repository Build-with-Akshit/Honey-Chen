"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  FileCheck,
  ShieldCheck,
  ExternalLink,
  Layers,
  Cpu,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Wallet,
  Hash,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function AdminBlockchainAuditPage() {
  const { language } = useLanguage();
  const isHindi = language === "hi";

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchBlockchainData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/blockchain", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load blockchain audit data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockchainData();
  }, []);

  const network = data?.network;
  const transactions = data?.transactions || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold text-[var(--text-primary)]">
          {isHindi ? "ब्लॉकचेन ऑडिट लेजर एवं स्मार्ट अनुबंध" : "Blockchain Audit Ledger & Smart Contract"}
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
          {isHindi
            ? "एथेरियम सेपोलिया टेस्टनेट पर तैनात स्मार्ट अनुबंध, ऑन-चेन बैच रिकॉर्ड एवं क्रिप्टोग्राफिक लेन-देन"
            : "Immutable on-chain provenance records, Merkle tree packaging roots, and transaction receipts on Ethereum Sepolia"}
        </p>
      </div>

      {/* Network & Contract Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Network Status</span>
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Connected
            </span>
          </div>
          <p className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
            {network?.name || "Ethereum Sepolia"}
          </p>
          <p className="text-xs text-gray-500 font-mono">
            Chain ID: {network?.chainId || 11155111} · {network?.currencySymbol || "ETH"}
          </p>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Smart Contract</span>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              HoneyChain.sol v1
            </span>
          </div>
          <p className="text-xs font-mono font-bold text-gray-900 truncate">
            {network?.contractAddress || "0xad1c7532bA300b59B5E83778Debd9fD7720B7Ecb"}
          </p>
          <a
            href={`https://sepolia.etherscan.io/address/${network?.contractAddress}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-900 font-semibold"
          >
            <ExternalLink size={12} />
            View Verified Contract on Etherscan
          </a>
        </Card>

        <Card className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">On-Chain Anchors</span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Audited
            </span>
          </div>
          {loading ? (
            <span className="inline-block w-28 h-7 rounded skeleton my-0.5" />
          ) : (
            <p className="text-xl font-bold text-gray-900 font-[family-name:var(--font-outfit)]">
              {`${transactions.length} Verified Txs`}
            </p>
          )}
          <p className="text-xs text-gray-500">
            Batches, Merkle roots, and lab reports sealed on-chain
          </p>
        </Card>
      </div>

      {/* Verified On-Chain Transactions Table */}
      <Card className="!p-0 overflow-hidden">
        <div className="p-4 border-b border-[var(--border-default)] flex items-center justify-between">
          <h2 className="font-semibold text-sm flex items-center gap-2 text-[var(--text-primary)]">
            <FileCheck size={16} className="text-amber-600" />
            Mined On-Chain Audit Transactions
          </h2>
          <span className="text-xs text-gray-400 font-mono">Sepolia Testnet Explorer</span>
        </div>

        <div className="divide-y divide-[var(--border-default)] max-h-[560px] overflow-y-auto">
          {loading ? (
            <div className="divide-y divide-[var(--border-default)]">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="w-32 h-4 rounded skeleton" />
                    <div className="w-20 h-4 rounded skeleton" />
                  </div>
                  <div className="w-64 h-3 rounded skeleton" />
                </div>
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-10 text-center text-xs text-gray-500">No blockchain transactions recorded yet.</div>
          ) : (
            transactions.map((tx: any, idx: number) => (
              <div key={idx} className="p-4 hover:bg-[var(--bg-muted)] transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0 border border-blue-200">
                      TX
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">{tx.batchId}</span>
                        <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                          {tx.type}
                        </span>
                        {tx.quantity !== "-" && (
                          <span className="text-xs font-semibold text-gray-600">{tx.quantity}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Actor: <strong className="text-gray-700">{tx.actor}</strong>
                      </p>
                      <a
                        href={tx.etherscanUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-blue-600 hover:text-blue-800"
                      >
                        <Hash size={11} />
                        {tx.txHash.slice(0, 14)}...{tx.txHash.slice(-10)}
                        <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      ✓ Mined & Confirmed
                    </span>
                    <span className="block text-[10px] text-gray-400 font-mono mt-1">
                      {tx.timestamp ? new Date(tx.timestamp).toLocaleString("en-IN") : ""}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
