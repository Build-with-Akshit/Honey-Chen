"use client";

import React, { useState } from "react";
import {
  GitBranch,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Boxes,
  Cpu,
  Fingerprint,
  Sparkles,
  Info,
  Copy,
  Check,
  FlaskConical,
  Truck,
  Flower2,
  Package,
} from "lucide-react";

export interface LineageItem {
  id: number;
  nodeType: string;
  dataHash: string;
  metadata?: any;
  bottleSerial?: string | null;
  jarSerial?: string | null;
  createdAt: string | Date;
  childCount?: number;
}

export interface MerkleVerificationInfo {
  leafHash?: string | null;
  proof?: string[] | null;
  onChainRoot?: string | null;
  offChainVerified?: boolean;
  onChainVerified?: boolean;
}

export interface BranchingLineageTreeProps {
  batchId: string;
  lineageNodes?: LineageItem[] | null;
  bottleSerial?: string | null;
  activeBottleSerial?: string | null;
  activeJarSerial?: string | null;
  merkleInfo?: MerkleVerificationInfo | null;
  packagingInfo?: {
    totalUnits?: number;
    unitWeightGrams?: number;
    merkleRoot?: string;
    isPackaged?: boolean;
    packagingTimestamp?: number;
  } | null;
  isHi?: boolean;
  contractAddress?: string;
  txHash?: string;
}

export default function BranchingLineageTree({
  batchId,
  lineageNodes,
  bottleSerial,
  activeBottleSerial,
  activeJarSerial,
  merkleInfo,
  packagingInfo,
  isHi = false,
  contractAddress = "0xad1c7532bA300b59B5E8377Bdebd9fD7720B7Ecb",
  txHash,
}: BranchingLineageTreeProps) {
  const [showMerkleProofDetails, setShowMerkleProofDetails] = useState(false);
  const [showArchitectureExplainer, setShowArchitectureExplainer] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const copyText = (text: string, id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedHash(id);
      setTimeout(() => setCopiedHash(null), 2000);
    }
  };

  const effectiveSerial = bottleSerial || activeBottleSerial || activeJarSerial;
  const cleanSerial = effectiveSerial ? effectiveSerial.padStart(4, "0") : null;

  // Node type styles & icons
  const getNodeConfig = (type: string) => {
    switch (type) {
      case "HARVEST":
        return {
          icon: Flower2,
          color: "text-amber-700",
          bg: "bg-amber-100",
          border: "border-amber-300",
          badgeBg: "bg-amber-500",
          label: isHi ? "1. मधुमक्खी पालन संकलन (Parent Drum)" : "1. Apiary Harvest (Parent Drum)",
          desc: isHi
            ? "कच्चा शहद अनेक बक्सों (Hives) से संकलित होकर ड्रम में सील हुआ"
            : "Raw honey harvested from apiary hives & sealed into master drum",
        };
      case "TRANSFER_INITIATED":
        return {
          icon: Truck,
          color: "text-blue-700",
          bg: "bg-blue-100",
          border: "border-blue-300",
          badgeBg: "bg-blue-500",
          label: isHi ? "2. परिवहन प्रारंभ (Drum Transit)" : "2. Drum Transfer Initiated",
          desc: isHi
            ? "किसान द्वारा प्रसंस्करण केंद्र को सीलबंद ड्रम भेजा गया"
            : "Beekeeper dispatched sealed drum with tamper tag to processor",
        };
      case "TRANSFER_ACCEPTED":
        return {
          icon: ShieldCheck,
          color: "text-indigo-700",
          bg: "bg-indigo-100",
          border: "border-indigo-300",
          badgeBg: "bg-indigo-500",
          label: isHi ? "3. प्रसंस्करण केंद्र में प्राप्ति" : "3. Transfer Accepted at Facility",
          desc: isHi
            ? "ड्रम टैग स्कैन कर मधुमक्खी पालक एवं संकलन विवरण सत्यापित किया गया"
            : "Processor accepted drum & cryptographically verified beekeeper tag",
        };
      case "FILTERED":
        return {
          icon: Cpu,
          color: "text-cyan-700",
          bg: "bg-cyan-100",
          border: "border-cyan-300",
          badgeBg: "bg-cyan-500",
          label: isHi ? "4. कोल्ड फिल्ट्रेशन एवं सेटलिंग" : "4. Cold Filtration & Settling",
          desc: isHi
            ? "शहद के परागकण एवं प्राकृतिक एंजाइम सुरक्षित रखते हुए सफाई"
            : "Gentle filtration preserving natural enzymes, pollen & raw aroma",
        };
      case "LAB_SAMPLE":
      case "LAB_REPORT":
        return {
          icon: FlaskConical,
          color: "text-emerald-700",
          bg: "bg-emerald-100",
          border: "border-emerald-300",
          badgeBg: "bg-emerald-500",
          label: isHi ? "5. NABL प्रयोगशाला गुणवत्ता प्रमाणन" : "5. NABL CBRTI Lab Quality Certification",
          desc: isHi
            ? "नमी (Moisture), ग्लूकोज-फ्रुक्टोज अनुपात एवं शुद्धता परीक्षण सफल"
            : "Purity, moisture %, NMR/C4 sugar profile verified and passed",
        };
      case "PACKAGING":
        return {
          icon: GitBranch,
          color: "text-purple-700",
          bg: "bg-purple-100",
          border: "border-purple-300",
          badgeBg: "bg-purple-600",
          label: isHi ? "6. बॉटलिंग एवं शाखा विभाजन (Branching Point)" : "6. Bottling & Merkle Branch Point",
          desc: isHi
            ? "1 मास्टर ड्रम से N स्वतंत्र खुदरा शीशियों (Bottles) में विभाजन"
            : "1 Master bulk batch branched into N serialized tamper-proof retail bottles",
        };
      case "BOTTLE":
        return {
          icon: Package,
          color: "text-amber-800",
          bg: "bg-amber-100",
          border: "border-amber-400",
          badgeBg: "bg-amber-700",
          label: isHi
            ? `7. खुदरा बोतल इकाई #${cleanSerial || "UNIT"}`
            : `7. Retail Bottle Unit #${cleanSerial || "UNIT"}`,
          desc: isHi
            ? "प्रत्येक बोतल में पूर्वजों (Harvest, Transfer, Lab) का डीएनए अंतर्निहित है"
            : "Individual serialized jar inheriting 100% of parent harvest & lab test DNA",
        };
      default:
        return {
          icon: Boxes,
          color: "text-gray-700",
          bg: "bg-gray-100",
          border: "border-gray-300",
          badgeBg: "bg-gray-500",
          label: type,
          desc: "Supply chain record on blockchain ledger",
        };
    }
  };

  const totalBottles = packagingInfo?.totalUnits || 
    (lineageNodes?.filter((n) => n.nodeType === "BOTTLE").length ?? 0);

  const unitWeight = packagingInfo?.unitWeightGrams 
    ? `${packagingInfo.unitWeightGrams / 1000} kg` 
    : "Retail Size";

  return (
    <section className="bg-white rounded-3xl border border-amber-200/90 shadow-xs p-5 mt-4 space-y-4">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-purple-100 text-purple-700">
              <GitBranch size={16} />
            </span>
            <h3 className="text-xs sm:text-sm font-bold text-gray-900">
              {isHi ? "ब्लॉकचेन शाखा वंशावली (Lineage DAG)" : "Cryptographic Lineage & Branching DAG"}
            </h3>
          </div>
          <p className="text-[11px] text-gray-500 mt-1">
            {cleanSerial ? (
              <>
                {isHi ? "बोतल क्रमांक" : "Showing ancestry for Bottle Unit"}{" "}
                <strong className="text-purple-700 font-mono">#{cleanSerial}</strong>{" "}
                {isHi ? "के पूर्वज ब्लॉक" : "(inherited from Master Batch)"}
              </>
            ) : (
              isHi
                ? "1 मास्टर हार्वेस्ट बैच से N व्यक्तिगत बोतलों का शाखाकरण"
                : "1 Master Bulk Harvest Batch branched into N serialized child units"
            )}
          </p>
        </div>

        {/* Merkle Verified Badge */}
        {merkleInfo?.offChainVerified || merkleInfo?.onChainVerified ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
            <ShieldCheck size={12} className="text-emerald-600" />
            <span>{isHi ? "मर्कल सत्यापित" : "Merkle Verified"}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-full shrink-0">
            <Boxes size={12} className="text-purple-600" />
            <span>{totalBottles > 0 ? `${totalBottles} Branches` : "Branch Ready"}</span>
          </span>
        )}
      </div>

      {/* ── Key Metrics Ribbon ── */}
      <div className="grid grid-cols-3 gap-2 p-3 bg-gradient-to-r from-amber-50/60 via-purple-50/40 to-emerald-50/60 rounded-2xl border border-amber-200/60 text-center">
        <div>
          <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider block">
            {isHi ? "शाखाएँ (Bottles)" : "Total Branches"}
          </span>
          <span className="text-xs sm:text-sm font-bold text-purple-800 font-mono">
            {totalBottles > 0 ? `${totalBottles} Units` : "1 Drum"}
          </span>
        </div>
        <div>
          <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider block">
            {isHi ? "इकाई वजन" : "Unit Weight"}
          </span>
          <span className="text-xs sm:text-sm font-bold text-amber-900 font-mono">
            {unitWeight}
          </span>
        </div>
        <div>
          <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider block">
            {isHi ? "नेटवर्क एंकर" : "Network Anchor"}
          </span>
          <span className="text-xs sm:text-sm font-bold text-emerald-800 flex items-center justify-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sepolia</span>
          </span>
        </div>
      </div>

      {/* ── DAG Lineage Flow (Vertical Timeline with branching highlight) ── */}
      <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-amber-400 via-purple-400 to-emerald-500">
        {lineageNodes && lineageNodes.length > 0 ? (
          lineageNodes.map((node, index) => {
            const cfg = getNodeConfig(node.nodeType);
            const Icon = cfg.icon;
            const isBranchPoint = node.nodeType === "PACKAGING";
            const isTargetBottle = node.nodeType === "BOTTLE";

            return (
              <div
                key={`lineage-${node.id || index}`}
                className={`relative group transition-all duration-150 p-3 rounded-2xl border ${
                  isTargetBottle
                    ? "bg-purple-50/70 border-purple-300 ring-2 ring-purple-400/30"
                    : isBranchPoint
                    ? "bg-amber-50/60 border-purple-300 shadow-xs"
                    : "bg-gray-50/50 border-gray-200"
                }`}
              >
                {/* Timeline node icon */}
                <div
                  className={`absolute -left-6 top-3 -translate-x-1/2 w-6 h-6 rounded-full ${cfg.badgeBg} text-white flex items-center justify-center shadow-xs ring-4 ring-white z-10`}
                >
                  <Icon size={12} />
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                      <span>{cfg.label}</span>
                      {isBranchPoint && (
                        <span className="text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-purple-200/80 text-purple-900">
                          {isHi ? "शाखा बिंदु" : "Fork/Branch"}
                        </span>
                      )}
                      {isTargetBottle && (
                        <span className="text-[9px] font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-emerald-200 text-emerald-900">
                          {isHi ? "सत्यापित शीशी" : "Current Bottle"}
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] text-gray-600 mt-0.5">{cfg.desc}</p>
                  </div>

                  {/* Hash copy button */}
                  {node.dataHash && (
                    <button
                      type="button"
                      onClick={() => copyText(node.dataHash, `hash-${node.id}`)}
                      className="text-[10px] text-gray-400 hover:text-amber-700 flex items-center gap-1 shrink-0 p-1 hover:bg-white rounded-lg transition-colors cursor-pointer"
                      title="Copy cryptographic hash"
                    >
                      {copiedHash === `hash-${node.id}` ? (
                        <Check size={10} className="text-emerald-600" />
                      ) : (
                        <Copy size={10} />
                      )}
                      <span className="font-mono">{node.dataHash.slice(0, 6)}...</span>
                    </button>
                  )}
                </div>

                {/* Packaging metadata highlight */}
                {isBranchPoint && node.metadata && (
                  <div className="mt-2.5 pt-2 border-t border-purple-200/70 text-[10px] grid grid-cols-2 gap-2 text-gray-600">
                    <div>
                      <span className="font-medium text-gray-500">
                        {isHi ? "कुल शीशियाँ:" : "Child Bottles:"}
                      </span>{" "}
                      <strong className="text-purple-800 font-mono">
                        {node.metadata.totalUnits || totalBottles}
                      </strong>
                    </div>
                    <div>
                      <span className="font-medium text-gray-500">
                        {isHi ? "मर्कल रूट:" : "Merkle Root:"}
                      </span>{" "}
                      <span className="font-mono text-purple-800">
                        {node.metadata.merkleRoot
                          ? `${node.metadata.merkleRoot.slice(0, 8)}...`
                          : "0x..."}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          /* Fallback when lineage tree is building */
          <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <Info size={14} className="text-amber-700 shrink-0" />
            <span>
              {isHi
                ? "मास्टर बैच पंजीकृत है। बॉटलिंग होने पर 1 ड्रम से N शीशियों का शाखाकरण सक्रिय हो जाएगा।"
                : "Batch registered. Lineage DAG branches automatically upon packaging into retail units."}
            </span>
          </div>
        )}
      </div>

      {/* ── Merkle Proof Details Accordion ── */}
      {(merkleInfo?.proof || packagingInfo?.merkleRoot) && (
        <div className="rounded-2xl border border-purple-200 bg-purple-50/40 p-3.5 space-y-2">
          <button
            type="button"
            onClick={() => setShowMerkleProofDetails((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-bold text-purple-950 cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Fingerprint size={14} className="text-purple-700" />
              <span>
                {isHi
                  ? "मर्कल क्रिप्टोग्राफ़िक प्रमाण (Merkle Proof Details)"
                  : "Merkle Proof & Cryptographic Audit Path"}
              </span>
            </span>
            {showMerkleProofDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showMerkleProofDetails && (
            <div className="pt-2 text-[11px] space-y-2 text-gray-700 border-t border-purple-200/80">
              {/* Merkle Root */}
              <div>
                <div className="flex items-center justify-between text-[10px] text-gray-500 mb-0.5">
                  <span className="font-semibold uppercase tracking-wider">
                    {isHi ? "ऑन-चेन मर्कल रूट (Sepolia Anchored)" : "On-Chain Merkle Root (Sepolia)"}
                  </span>
                  {packagingInfo?.merkleRoot && (
                    <button
                      type="button"
                      onClick={() =>
                        copyText(packagingInfo.merkleRoot!, "root-copy")
                      }
                      className="text-purple-700 hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      {copiedHash === "root-copy" ? (
                        <Check size={9} className="text-emerald-600" />
                      ) : (
                        <Copy size={9} />
                      )}
                      <span>Copy</span>
                    </button>
                  )}
                </div>
                <div className="p-2 rounded-xl bg-white border border-purple-200 font-mono text-[10px] break-all text-purple-900">
                  {packagingInfo?.merkleRoot || merkleInfo?.onChainRoot || "0x..."}
                </div>
              </div>

              {/* Leaf Hash */}
              {merkleInfo?.leafHash && (
                <div>
                  <div className="flex items-center justify-between text-[10px] text-gray-500 mb-0.5">
                    <span className="font-semibold uppercase tracking-wider">
                      {isHi
                        ? `बोतल #${cleanSerial} का लीफ हैश (Leaf Hash)`
                        : `Bottle #${cleanSerial} Leaf Hash`}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(merkleInfo.leafHash!, "leaf-copy")}
                      className="text-purple-700 hover:underline flex items-center gap-0.5 cursor-pointer"
                    >
                      {copiedHash === "leaf-copy" ? (
                        <Check size={9} className="text-emerald-600" />
                      ) : (
                        <Copy size={9} />
                      )}
                      <span>Copy</span>
                    </button>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-purple-200 font-mono text-[10px] break-all text-purple-900">
                    {merkleInfo.leafHash}
                  </div>
                </div>
              )}

              {/* Merkle Audit Path */}
              {merkleInfo?.proof && merkleInfo.proof.length > 0 && (
                <div>
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    {isHi
                      ? `ऑडिट पाथ (${merkleInfo.proof.length} सिबलिंग हैश)`
                      : `Merkle Audit Path (${merkleInfo.proof.length} sibling hashes)`}
                  </span>
                  <div className="space-y-1">
                    {merkleInfo.proof.map((p, idx) => (
                      <div
                        key={`proof-${idx}`}
                        className="p-1.5 rounded-lg bg-white border border-purple-100 font-mono text-[9px] break-all text-gray-600 flex items-center justify-between"
                      >
                        <span>
                          [{idx + 1}] {p}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(p, `proof-${idx}`)}
                          className="text-purple-600 hover:text-purple-800 ml-2 cursor-pointer"
                        >
                          <Copy size={9} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Gas efficiency note */}
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[10px] flex items-center gap-2">
                <Sparkles size={13} className="text-emerald-600 shrink-0" />
                <span>
                  {isHi
                    ? "गैस शुल्क अनुकूलन: 1 एकल Sepolia लेनदेन में सभी शीशियों को मर्कल रूट द्वारा सुरक्षित किया गया।"
                    : "Gas Optimized: All units notarized on Sepolia in a single transaction via Merkle Root commitment."}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Architecture Explainer Toggle (For Judges & Evaluators) ── */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => setShowArchitectureExplainer((prev) => !prev)}
          className="w-full text-center text-[11px] font-semibold text-amber-800 hover:text-amber-950 flex items-center justify-center gap-1 cursor-pointer"
        >
          <Info size={12} />
          <span>
            {showArchitectureExplainer
              ? isHi
                ? "आर्किटेक्चर विवरण छिपाएँ"
                : "Hide Branching Architecture Explained"
              : isHi
              ? "यह कैसे काम करता है? (1 ड्रम → N बोतलें)"
              : "How does 1 Drum → N Bottles Branching work?"}
          </span>
          {showArchitectureExplainer ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {showArchitectureExplainer && (
          <div className="mt-2 p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-950 space-y-2">
            <div className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
              <Boxes size={14} className="text-amber-700" />
              <span>KVIC Problem Statement 26021: Branching Architecture</span>
            </div>
            <p>
              {isHi ? (
                <>
                  <strong>1. पेरेंट-चाइल्ड डीएनए:</strong> जब किसान अनेक बक्सों (Hives) से 26 किग्रा शहद निकालता है, तो उसका मास्टर हैश बनता है। पैकेजिंग के समय 26 किग्रा से जितनी बोतलें बनती हैं, हर बोतल के QR में उस मूल फसल, ड्रम सील, और NABL CBRTI लैब रिपोर्ट का हैश <em>गणितीय रूप से अंतर्निहित</em> रहता है।
                </>
              ) : (
                <>
                  <strong>1. Parent-Child DNA Inheritance:</strong> When a beekeeper harvests 26kg raw honey from multiple hives, it forms a Master Batch. At packaging, whether it splits into 26 × 1kg or 104 × 250g jars, every single bottle inherits 100% of the parent harvest, drum transfer, and CBRTI lab test report DNA.
                </>
              )}
            </p>
            <p>
              {isHi ? (
                <>
                  <strong>2. शून्य अतिरिक्त गैस शुल्क (Single-Tx Anchor):</strong> ब्लॉकचेन पर 100 अलग-अलग लेन-देन करने के बजाय, हनी-चेन <em>मर्कल ट्री रूट</em> बनाता है। 1 एकल Sepolia लेनदेन में सभी 100 बोतलों को सुरक्षित रूप से एंकर कर दिया जाता है।
                </>
              ) : (
                <>
                  <strong>2. Zero Gas Waste (Merkle Tree Root):</strong> Instead of 100 separate Ethereum transactions, Honey-Chain computes a cryptographic Merkle Root. A single transaction on Sepolia anchors all child bottles simultaneously.
                </>
              )}
            </p>
            <p>
              {isHi ? (
                <>
                  <strong>3. फोटोकॉपी / डुप्लीकेट QR से पूर्ण सुरक्षा:</strong> ऑन-चेन मर्कल ट्री क्रिप्टोग्राफिक सत्यापन + जियोलोकेशन टकराव इंजन (Collision Engine) सुनिश्चित करता है कि कोई बोतल की नकल न कर सके।
                </>
              ) : (
                <>
                  <strong>3. Anti-Counterfeit Verification:</strong> Hard mathematical ceiling (cannot mint &gt; 26kg worth of QRs) + on-chain Merkle root audit proofs + geolocation collision engine catches any duplicate scans immediately.
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
