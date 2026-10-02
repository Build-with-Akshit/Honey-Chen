import { useState, useEffect, useRef } from "react";
import { FlaskConical } from "lucide-react";


function getSampleSize(batch: any): string {
  if (!batch) return "100 ml";
  const testEvent = batch.events?.find((e: any) => e.stage === "TEST_REQUESTED");
  const match = testEvent?.notes?.match(/(\d+\s*(?:ml|g|kg|l))/i);
  return match ? match[0] : "100 ml";
}

export function LabTestingPage({ batches, user, onRefresh }: { batches: any[]; user: any; onRefresh: () => void }) {
  const [testModal, setTestModal] = useState<{ open: boolean; batch: any }>({ open: false, batch: null });
  const [file, setFile] = useState<File | null>(null);
  const [passed, setPassed] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState<"IDLE" | "IPFS" | "METAMASK" | "MINING" | "SAVING">("IDLE");
  const [moisture, setMoisture] = useState<string>("");
  const [sucrose, setSucrose] = useState<string>("");
  const [fructose, setFructose] = useState<string>("");
  const [glucose, setGlucose] = useState<string>("");
  const [hfmContent, setHfmContent] = useState<string>("");

  const testModalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (testModal.open) {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      const timer = setTimeout(() => {
        if (testModalRef.current) {
          testModalRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 80);

      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      return () => {
        clearTimeout(timer);
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [testModal.open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && testModal.open) {
        setTestModal({ open: false, batch: null });
        setFile(null);
        setMoisture("");
        setSucrose("");
        setFructose("");
        setGlucose("");
        setHfmContent("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [testModal.open]);

  const pendingBatches = batches.filter((b) => {
    const lastEvent = b.events?.[b.events.length - 1];
    if (!lastEvent) return false;
    
    // Check if the Lab is the assigned tester
    const isAssigned = lastEvent.stage === "TEST_REQUESTED" && lastEvent.actorId === user.id;
    // Ensure it hasn't been tested yet
    const notTested = !b.qualityTests || b.qualityTests.length === 0;

    return isAssigned && notTested;
  });

  const handleTestSubmit = async () => {
    if (!testModal.batch || !file) return alert("Please select a PDF report to upload");

    setUploading(true);
    setUploadStage("IPFS");
    try {
      // 1. Upload to Pinata / IPFS
      const formData = new FormData();
      formData.append("file", file);
      formData.append("batchId", testModal.batch.batchId);

      const uploadRes = await fetch("/api/quality/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to upload to IPFS");
      }
      const uploadData = await uploadRes.json();
      const ipfsHash = uploadData.ipfsHash;

      // 2. Submit to Blockchain
      setUploadStage("METAMASK");
      const { getContractWithSigner } = await import("@/lib/blockchain");
      const contract = await getContractWithSigner();
      
      const { ethers } = await import("ethers");
      const reportHashBytes32 = ethers.keccak256(ethers.toUtf8Bytes(ipfsHash));

      const tx = await contract.submitQualityTest(testModal.batch.batchId, reportHashBytes32, passed);
      
      setUploadStage("MINING");
      await tx.wait();

      // 3. Update Database
      setUploadStage("SAVING");
      await fetch(`/api/batches/${testModal.batch.batchId}/quality`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ipfsHash,
          txHash: tx.hash,
          passed,
          reportUrl: uploadData.url,
          moisture: moisture ? parseFloat(moisture) : null,
          sucrose: sucrose ? parseFloat(sucrose) : null,
          fructose: fructose ? parseFloat(fructose) : null,
          glucose: glucose ? parseFloat(glucose) : null,
          hfmContent: hfmContent ? parseFloat(hfmContent) : null,
        }),
      });

      setTestModal({ open: false, batch: null });
      setFile(null);
      setMoisture("");
      setSucrose("");
      setFructose("");
      setGlucose("");
      setHfmContent("");
      onRefresh();

    } catch (err: any) {
      console.error(err);
      alert("Test submission failed: " + (err.reason || err.message));
    } finally {
      setUploading(false);
      setUploadStage("IDLE");
    }
  };

  return (
    <div className="space-y-6">
      <div className="mb-2">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
            <FlaskConical className="w-5 h-5 text-purple-700" strokeWidth={1.8} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Lab Quality Testing
          </h1>
        </div>
        <p className="text-sm text-gray-500">Upload IPFS Lab Reports and certify batches.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
         <div className="divide-y divide-gray-100">
          {pendingBatches.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm">No batches awaiting testing.</div>
          ) : (
            pendingBatches.map((batch: any) => (
               <div key={batch.id} className="p-5 flex justify-between items-center">
                 <div>
                   <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-xs font-mono font-bold text-gray-900">{batch.batchId}</span>
                   <p className="text-xs text-gray-500 mt-0.5">
                     Flora: {batch.honeyType || "Mixed Flora"} | Sample Size: <span className="font-semibold text-purple-700">{getSampleSize(batch)}</span> | Batch Qty: {batch.quantity} KG
                   </p>
                 </div>
                 <button 
                   onClick={() => setTestModal({ open: true, batch })}
                   className="px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold"
                 >
                   Upload Lab Report
                 </button>
               </div>
            ))
          )}
         </div>
      </div>

      {testModal.open && (
        <div
          className="fixed inset-0 bg-black/50 z-50 overflow-y-auto p-4 flex items-center justify-center animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget && !uploading) {
              setTestModal({ open: false, batch: null });
              setFile(null);
            }
          }}
        >
          <div ref={testModalRef} className="bg-white rounded-2xl p-6 w-full max-w-md my-auto max-h-[94vh] flex flex-col overflow-y-auto animate-in zoom-in-95 duration-150">
            <h2 className="text-lg font-bold mb-1">Submit CBRTI Lab Test for {testModal.batch?.batchId}</h2>
            <p className="text-xs text-gray-500 mb-3">Central Bee Research & Training Institute (CBRTI Pune) • Evaluated to FSSAI Limits</p>

            <div className="flex items-center justify-between bg-purple-50/70 border border-purple-200/60 rounded-xl px-3 py-2 mb-4 text-xs">
              <span className="text-gray-600">Flora: <strong className="text-gray-800">{testModal.batch?.honeyType || "Mixed Flora"}</strong></span>
              <span className="text-purple-800 font-semibold">Sample Size: {getSampleSize(testModal.batch)}</span>
              <span className="text-gray-500">Batch Qty: <strong className="text-gray-700">{testModal.batch?.quantity} KG</strong></span>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Result</label>
                <select 
                  className="w-full border rounded p-2 text-sm"
                  value={passed ? "PASS" : "FAIL"}
                  onChange={e => setPassed(e.target.value === "PASS")}
                >
                  <option value="PASS">✅ CBRTI TEST PASSED (FSSAI Compliant)</option>
                  <option value="FAIL">❌ CBRTI TEST FAILED (Flagged)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Moisture (%)</label>
                  <input type="number" step="0.1" value={moisture} onChange={e => setMoisture(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="< 20%" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">HMF (mg/kg)</label>
                  <input type="number" step="0.1" value={hfmContent} onChange={e => setHfmContent(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="< 80" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Sucrose (%)</label>
                  <input type="number" step="0.1" value={sucrose} onChange={e => setSucrose(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="< 5%" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Fructose (%)</label>
                  <input type="number" step="0.1" value={fructose} onChange={e => setFructose(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="e.g. 38.5" />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold mb-1">Glucose (%)</label>
                  <input type="number" step="0.1" value={glucose} onChange={e => setGlucose(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="e.g. 31.2" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-semibold mb-1">Upload PDF Report (IPFS)</label>
                <input 
                  type="file" 
                  accept="application/pdf,image/*" 
                  onChange={e => setFile(e.target.files?.[0] || null)}
                  className="w-full text-sm border p-2 rounded"
                />
              </div>

              {uploadStage === "METAMASK" && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs flex items-center gap-2 animate-pulse mt-3">
                  <span className="text-base">🦊</span>
                  <div>
                    <strong className="block font-bold">MetaMask Action Required</strong>
                    <span>Please click on the MetaMask extension in your browser to approve the transaction.</span>
                  </div>
                </div>
              )}

              {uploadStage === "MINING" && (
                <div className="p-3 bg-purple-50 border border-purple-300 rounded-xl text-purple-900 text-xs flex items-center gap-2 animate-pulse mt-3">
                  <span className="text-base">⛓️</span>
                  <div>
                    <strong className="block font-bold">Mining on Sepolia</strong>
                    <span>Waiting for block confirmation on Ethereum Sepolia...</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (uploading) return;
                    setTestModal({ open: false, batch: null });
                    setFile(null);
                    setMoisture("");
                    setSucrose("");
                    setFructose("");
                    setGlucose("");
                    setHfmContent("");
                  }}
                  disabled={uploading}
                  className="flex-1 p-2 bg-gray-200 hover:bg-gray-300 rounded-xl font-semibold text-xs transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleTestSubmit}
                  disabled={uploading || !file}
                  className="flex-1 p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs disabled:opacity-50 transition-all cursor-pointer shadow-xs"
                >
                  {uploadStage === "IPFS" && "1/3 Uploading to IPFS..."}
                  {uploadStage === "METAMASK" && "2/3 Awaiting MetaMask..."}
                  {uploadStage === "MINING" && "3/3 Mining on Blockchain..."}
                  {uploadStage === "SAVING" && "Finalizing..."}
                  {uploadStage === "IDLE" && "Submit to Blockchain"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
