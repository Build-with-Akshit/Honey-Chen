(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>BeekeeperBatchesPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useAuth.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/external-link.mjs [app-client] (ecmascript) <export default as ExternalLink>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$printer$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Printer$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/printer.mjs [app-client] (ecmascript) <export default as Printer>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$tag$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Tag$3e$__ = __turbopack_context__.i("[project]/apps/web/node_modules/lucide-react/dist/esm/icons/tag.mjs [app-client] (ecmascript) <export default as Tag>");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$qrcode$2e$react$2f$lib$2f$esm$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/qrcode.react/lib/esm/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$dashboard$2f$supply$2d$chain$2f5b2e2e2e$slug$5d2f$page$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
function BeekeeperBatchesPage() {
    _s();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [batches, setBatches] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    // Transfer Modal State
    const [transferModal, setTransferModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        open: false,
        batch: null
    });
    const [drumTagModal, setDrumTagModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        open: false,
        batch: null
    });
    const [copiedSeal, setCopiedSeal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [users, setUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [usersLoading, setUsersLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [selectedUser, setSelectedUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [selectedStage, setSelectedStage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("1");
    const [transferring, setTransferring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "BeekeeperBatchesPage.useEffect": ()=>{
            // 1. Instant Cache Hydration (0ms render)
            try {
                const cached = localStorage.getItem("honeychain_cache_batches");
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        setBatches(parsed);
                        setLoading(false);
                    }
                }
            } catch (e) {}
            // 2. Stale-While-Revalidate in background
            __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].getBatches().then({
                "BeekeeperBatchesPage.useEffect": (data)=>{
                    if (Array.isArray(data)) {
                        setBatches(data);
                        try {
                            localStorage.setItem("honeychain_cache_batches", JSON.stringify(data));
                        } catch (e_0) {}
                    }
                }
            }["BeekeeperBatchesPage.useEffect"]).catch({
                "BeekeeperBatchesPage.useEffect": (err)=>console.error(err)
            }["BeekeeperBatchesPage.useEffect"]).finally({
                "BeekeeperBatchesPage.useEffect": ()=>setLoading(false)
            }["BeekeeperBatchesPage.useEffect"]);
        }
    }["BeekeeperBatchesPage.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "BeekeeperBatchesPage.useEffect": ()=>{
            const handleKeyDown = {
                "BeekeeperBatchesPage.useEffect.handleKeyDown": (e_1)=>{
                    if (e_1.key === "Escape") {
                        setTransferModal({
                            open: false,
                            batch: null
                        });
                        setDrumTagModal({
                            open: false,
                            batch: null
                        });
                    }
                }
            }["BeekeeperBatchesPage.useEffect.handleKeyDown"];
            window.addEventListener("keydown", handleKeyDown);
            return ({
                "BeekeeperBatchesPage.useEffect": ()=>window.removeEventListener("keydown", handleKeyDown)
            })["BeekeeperBatchesPage.useEffect"];
        }
    }["BeekeeperBatchesPage.useEffect"], []);
    const handleSyncToBlockchain = async (batch)=>{
        try {
            setLoading(true);
            if (("TURBOPACK compile-time value", "object") !== "undefined" && window.ethereum) {
                const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
                const { ethers } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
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
                    const tx = await contract.createBatch(batch.batchId || batch.id, metadataHash, quantityGrams, harvestTimestamp);
                    await tx.wait();
                    finalTxHash = tx.hash;
                }
                // Update backend
                await fetch(`/api/batches/sync`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        batchId: batch.batchId || batch.id,
                        txHash: finalTxHash,
                        metadataHash
                    })
                });
                alert("Batch synced successfully!");
                window.location.reload(); // Reload the list
            } else {
                alert("MetaMask not found!");
            }
        } catch (err_0) {
            console.error(err_0);
            // Only alert if they didn't manually reject the transaction
            if (err_0.code !== 'ACTION_REJECTED' && err_0.code !== 4001) {
                alert("Sync failed: " + (err_0.reason || err_0.message));
            }
        } finally{
            setLoading(false);
        }
    };
    const openTransferModal = async (batch_0)=>{
        setTransferModal({
            open: true,
            batch: batch_0
        });
        setSelectedUser(null);
        setSelectedStage("1");
        setUsersLoading(true);
        try {
            // 🏛️ KVIC Protocol: Beekeeper raw honey can ONLY be transferred to certified KVIC Processors
            const data_0 = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].getUsers({
                role: "PROCESSOR"
            });
            setUsers(data_0 || []);
        } catch (err_1) {
            console.error("Failed to fetch processors:", err_1);
            setUsers([]);
        } finally{
            setUsersLoading(false);
        }
    };
    const handleTransfer = async ()=>{
        if (!selectedUser || !transferModal.batch) return;
        // 🏛️ KVIC Protocol: Raw honey custody transfer is strictly Stage 2 (Processing)
        const blockchainStageInt = 2; // SupplyChainStage.Processing in HoneyChain.sol
        const dbStage = "PROCESSING";
        setTransferring(true);
        try {
            const { getContractWithSigner: getContractWithSigner_0 } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
            const contract_0 = await getContractWithSigner_0();
            const exists_0 = await contract_0.doesBatchExist(transferModal.batch.batchId);
            if (!exists_0) {
                alert("❌ This batch is not registered on the blockchain! \n\nPlease click the 'Sync to Ledger 🔄' button for this batch to register it before initiating a transfer.");
                setTransferring(false);
                return;
            }
            alert("Please approve the INITIATE TRANSFER transaction in MetaMask.");
            // Pass lowercased address to bypass strict ethers.js checksum validation for dummy DB data
            const recipientAddress = selectedUser.walletAddress.toLowerCase();
            const tx_0 = await contract_0.initiateTransfer(transferModal.batch.batchId, recipientAddress, blockchainStageInt);
            await tx_0.wait();
            await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].transferBatch(transferModal.batch.batchId, {
                recipientWallet: recipientAddress,
                txHash: tx_0.hash,
                stage: dbStage,
                action: "INITIATE",
                location: "KVIC Common Facility Centre (CFC)",
                notes: `KVIC Custody Transfer initiated to ${selectedUser.name} (Processing Facility)`
            });
            setTransferModal({
                open: false,
                batch: null
            });
            setTimeout(()=>{
                alert(`✅ KVIC Handshake initiated to ${selectedUser.name}!\n\nWaiting for the Common Facility Centre to accept receipt on their dashboard.`);
                window.location.reload();
            }, 100);
        } catch (err_2) {
            console.error(err_2);
            alert("Transfer failed: " + (err_2.reason || err_2.message));
        } finally{
            setTransferring(false);
        }
    };
    const roleIcon = (role)=>{
        const map = {
            PROCESSOR: "🏭",
            LAB: "🧪",
            DISTRIBUTOR: "🚚",
            WHOLESALER: "🛒",
            RETAILER: "🏪",
            BEEKEEPER: "🐝",
            ADMIN: "👑"
        };
        return map[role] || "👤";
    };
    const roleColor = (role_0)=>{
        const map_0 = {
            PROCESSOR: "bg-blue-50 text-blue-700 border-blue-200",
            LAB: "bg-purple-50 text-purple-700 border-purple-200",
            DISTRIBUTOR: "bg-indigo-50 text-indigo-700 border-indigo-200",
            WHOLESALER: "bg-teal-50 text-teal-700 border-teal-200",
            RETAILER: "bg-emerald-50 text-emerald-700 border-emerald-200"
        };
        return map_0[role_0] || "bg-gray-50 text-gray-700 border-gray-200";
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center justify-between",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-2xl font-bold text-gray-900",
                                children: "My Honey Batches"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                lineNumber: 224,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-xs text-gray-500 mt-0.5",
                                children: "Immutable raw harvest records, KVIC custody transfers & bulk drum tags"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                lineNumber: 225,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 223,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/dashboard/beekeeper/harvest",
                        className: "btn-primary text-xs py-2 px-4 shadow-sm",
                        children: "+ Create New Batch"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 229,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 222,
                columnNumber: 7
            }, this),
            loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "p-12 text-center text-gray-500",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "animate-spin h-7 w-7 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 235,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs",
                        children: "Loading Batches from Ledger..."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 236,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 234,
                columnNumber: 18
            }, this) : batches.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "card p-12 text-center bg-white border border-dashed border-amber-300 flex flex-col items-center justify-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-4xl mb-3",
                        children: "🍯"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 238,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                        className: "text-lg font-bold text-gray-800 mb-1",
                        children: "No Honey Batches Found"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 239,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-gray-500 mb-4 max-w-sm mx-auto",
                        children: "You haven't harvested or registered any honey batches on the blockchain yet."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 240,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        href: "/dashboard/beekeeper/harvest",
                        className: "btn-primary text-xs py-2 px-5 shadow-sm",
                        children: "+ Create New Batch"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                        lineNumber: 243,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 237,
                columnNumber: 41
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "card overflow-hidden bg-white",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "divide-y divide-gray-100",
                    children: batches.map((batch_1)=>{
                        const events = batch_1.events || [];
                        const lastEvent = events[events.length - 1];
                        const isPendingForMe = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === user?.id;
                        const isPendingForOther = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId !== user?.id;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-5 hover:bg-amber-50/30 transition-colors",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-wrap items-center justify-between gap-2 mb-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-3",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-mono text-sm font-bold text-amber-900",
                                                    children: batch_1.batchId || batch_1.id
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 256,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "badge badge-verified text-[10px]",
                                                    children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$dashboard$2f$supply$2d$chain$2f5b2e2e2e$slug$5d2f$page$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDisplayStatus"])(batch_1, user)
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 259,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 255,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap items-center gap-2",
                                            children: [
                                                !batch_1.metadataHash && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>handleSyncToBlockchain(batch_1),
                                                    className: "px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer",
                                                    disabled: loading,
                                                    children: loading ? "Syncing..." : "Sync to Ledger 🔄"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 263,
                                                    columnNumber: 47
                                                }, this),
                                                batch_1.qualityTests && batch_1.qualityTests.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                    href: batch_1.qualityTests[batch_1.qualityTests.length - 1].reportUrl || `https://gateway.pinata.cloud/ipfs/${batch_1.qualityTests[batch_1.qualityTests.length - 1].reportHash}`,
                                                    target: "_blank",
                                                    rel: "noreferrer",
                                                    className: "px-3 py-1 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors",
                                                    children: "Certificate 📝"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 266,
                                                    columnNumber: 81
                                                }, this),
                                                batch_1.status === "CREATED" || batch_1.status === "HARVESTED" ? isPendingForOther ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-800 bg-amber-100/90 border border-amber-300 rounded-lg max-w-[200px]",
                                                    title: `Awaiting acceptance from ${lastEvent?.actor?.name || 'User'} (${lastEvent?.actor?.role || 'Unknown'})`,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "shrink-0",
                                                            children: "⏳"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 270,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate",
                                                            children: [
                                                                "Awaiting: ",
                                                                lastEvent?.actor?.name || "KVIC CFC"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 271,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 269,
                                                    columnNumber: 107
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>openTransferModal(batch_1),
                                                    className: "px-3.5 py-1.5 text-xs font-extrabold text-white bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 rounded-lg shadow-xs hover:shadow transition-all inline-flex items-center gap-1.5 active:scale-[0.98] cursor-pointer",
                                                    title: "Initiate 2-Step KVIC Custody Transfer to Certified Processing Plant",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Initiate Transfer"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 273,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "📤"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 274,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 272,
                                                    columnNumber: 35
                                                }, this) : null,
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>setDrumTagModal({
                                                            open: true,
                                                            batch: batch_1
                                                        }),
                                                    className: "px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 rounded-lg hover:bg-amber-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs cursor-pointer",
                                                    title: "Open KVIC Bulk Transit Drum Tag & Gate Pass QR",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$tag$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Tag$3e$__["Tag"], {
                                                            size: 12,
                                                            className: "text-amber-700"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 282,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Drum Tag"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 283,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 278,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                    href: `/verify/${batch_1.batchId || batch_1.id}`,
                                                    target: "_blank",
                                                    className: "px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg hover:bg-emerald-100 transition-colors inline-flex items-center gap-1.5 shadow-2xs",
                                                    title: "Open Stakeholder Cryptographic Audit Ledger",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Audit Ledger"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 288,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "🔐"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 289,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 287,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                    href: `/trace/${batch_1.batchId || batch_1.id}`,
                                                    target: "_blank",
                                                    className: "px-2.5 py-1.5 text-xs font-medium text-gray-500 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors inline-flex items-center gap-1",
                                                    title: "Preview how this raw batch appears in the public trace ledger",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Public Trace"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 294,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__["ExternalLink"], {
                                                            size: 12
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 295,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 293,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 262,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 254,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-gray-600 mt-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-gray-400",
                                                    children: "Honey Flora:"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 302,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-semibold text-gray-800 mt-0.5",
                                                    children: batch_1.honeyType || "Mixed Flora"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 303,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 301,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-gray-400",
                                                    children: "Harvest Quantity:"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 308,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-semibold text-gray-800 mt-0.5",
                                                    children: [
                                                        batch_1.quantityKg || batch_1.quantity,
                                                        " KG"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 309,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 307,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-gray-400",
                                                    children: "Source Hive:"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 314,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-semibold text-gray-800 mt-0.5",
                                                    children: batch_1.hive?.hiveCode || batch_1.hiveCode || "Deleted Hive"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 315,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 313,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-gray-400",
                                                    children: "Trust Score:"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 320,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "font-bold text-amber-700 mt-0.5",
                                                    children: [
                                                        batch_1.trustScore || 95,
                                                        "/100"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 321,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 319,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 300,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono truncate max-w-[280px]",
                                            children: [
                                                "Tx: ",
                                                batch_1.blockchainTx || batch_1.transactionHash || "Pending..."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 328,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: [
                                                "Harvested:",
                                                " ",
                                                new Date(batch_1.createdAt || batch_1.harvestDate || Date.now()).toLocaleDateString()
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 331,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 327,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, batch_1.id, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 253,
                            columnNumber: 18
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                    lineNumber: 247,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 246,
                columnNumber: 18
            }, this),
            transferModal.open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-2",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-xl",
                                                            children: "🏛️"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 349,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                            className: "text-lg font-bold text-gray-900",
                                                            children: "KVIC Custody Transfer"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 350,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full",
                                                            children: "SIH PS 26021"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 351,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 348,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-gray-600 mt-1",
                                                    children: [
                                                        "Handshake transfer for batch",
                                                        " ",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-mono font-bold text-amber-800",
                                                            children: transferModal.batch?.batchId
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 357,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 355,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 347,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>setTransferModal({
                                                    open: false,
                                                    batch: null
                                                }),
                                            className: "w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors",
                                            children: "✕"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 362,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 346,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-3.5 p-3 bg-amber-50/90 border border-amber-200/90 rounded-xl",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-start gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-amber-600 text-sm mt-0.5",
                                                children: "📜"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 373,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "text-[11px] text-amber-900 leading-relaxed",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-bold",
                                                        children: "KVIC Honey Mission Mandate:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                        lineNumber: 375,
                                                        columnNumber: 21
                                                    }, this),
                                                    " Raw comb honey contains moisture (>20%) and wax particles. Under national standards, raw harvest must be delivered to an authorized ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                        children: "Common Facility Centre (CFC) / Processing Plant"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                        lineNumber: 375,
                                                        columnNumber: 219
                                                    }, this),
                                                    " for cold micro-filtration (<45°C) before distribution."
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 374,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                        lineNumber: 372,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 371,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "mt-3 flex items-center justify-between text-[10px] font-semibold bg-white/70 p-2 rounded-xl border border-amber-100",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-1 text-emerald-700",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "✓"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 383,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "1. Harvested"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 384,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 382,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-gray-300",
                                            children: "➔"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 386,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center gap-1 text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md font-bold ring-1 ring-amber-300",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "🏭"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 388,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "2. KVIC Processing"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 389,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 387,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-gray-300",
                                            children: "➔"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 391,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-gray-400",
                                            children: "3. Lab Test"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 392,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-gray-300",
                                            children: "➔"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 393,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "text-gray-400",
                                            children: "4. Retail"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 394,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 381,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 345,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 space-y-5",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between mb-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-bold text-gray-700",
                                                    children: "Authorized KVIC Processing Plant (CFC)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 403,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200",
                                                    children: "🔒 Processors Only"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 406,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 402,
                                            columnNumber: 17
                                        }, this),
                                        usersLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-6 text-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "animate-spin h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-2"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 412,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-gray-400",
                                                    children: "Fetching verified KVIC processors..."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 413,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 411,
                                            columnNumber: 33
                                        }, this) : users.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-6 text-center border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-2xl mb-1 block",
                                                    children: "🏭"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 415,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-sm font-semibold text-gray-700",
                                                    children: "No registered KVIC Processing Plants found."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 416,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-gray-500 mt-1 max-w-xs mx-auto",
                                                    children: "Please ensure your local KVIC Common Facility Centre (CFC) has registered on HoneyChain and connected their MetaMask wallet."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 417,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 414,
                                            columnNumber: 49
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-2 max-h-[220px] overflow-y-auto pr-1",
                                            children: users.map((u)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>setSelectedUser(u),
                                                    className: `w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all text-left ${selectedUser?.id === u.id ? "border-amber-500 bg-amber-50/80 shadow-sm" : "border-gray-100 hover:border-amber-200 hover:bg-amber-50/30"}`,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "w-11 h-11 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center text-xl shrink-0 border border-amber-200/60 shadow-xs",
                                                            children: "🏭"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 422,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex-1 min-w-0",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center gap-2",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                            className: "text-sm font-bold text-gray-900 truncate",
                                                                            children: u.name
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                            lineNumber: 427,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200",
                                                                            children: "CERTIFIED CFC"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                            lineNumber: 428,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                    lineNumber: 426,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center gap-2 mt-1",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-[10px] font-medium text-gray-500",
                                                                            children: "KVIC Facility Node"
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                            lineNumber: 433,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-[10px] font-mono text-gray-400 truncate",
                                                                            children: [
                                                                                u.walletAddress?.slice(0, 6),
                                                                                "...",
                                                                                u.walletAddress?.slice(-4)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                            lineNumber: 436,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                    lineNumber: 432,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 425,
                                                            columnNumber: 25
                                                        }, this),
                                                        selectedUser?.id === u.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold shrink-0",
                                                            children: "✓"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 441,
                                                            columnNumber: 55
                                                        }, this)
                                                    ]
                                                }, u.id, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 421,
                                                    columnNumber: 37
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 420,
                                            columnNumber: 28
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 401,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-bold text-gray-700 mb-1.5",
                                            children: "Transfer to Stage"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 450,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-3.5 bg-gradient-to-r from-amber-50/80 to-orange-50/60 border border-amber-200 rounded-xl flex items-center justify-between",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-3",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-2xl",
                                                            children: "🏭"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 455,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-xs font-bold text-amber-950",
                                                                    children: "Stage 2: Processing (CFC Intake)"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                    lineNumber: 457,
                                                                    columnNumber: 23
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-[10px] text-amber-800/80 mt-0.5",
                                                                    children: "Mandatory next step: Scientific cold-filtration & settling"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                                    lineNumber: 460,
                                                                    columnNumber: 23
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 456,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 454,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[10px] font-bold text-amber-800 bg-white/90 px-2.5 py-1 rounded-lg border border-amber-200 flex items-center gap-1 shadow-xs",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "🔒"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 466,
                                                            columnNumber: 21
                                                        }, this),
                                                        " Locked by Protocol"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 465,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 453,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[10px] text-gray-400 mt-1 pl-1",
                                            children: "* Raw honey cannot bypass processing or be dispatched directly to retail shelves."
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 469,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 449,
                                    columnNumber: 15
                                }, this),
                                selectedUser && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between mb-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-bold text-emerald-900 flex items-center gap-1.5",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "✓"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 478,
                                                            columnNumber: 23
                                                        }, this),
                                                        " Custody Handshake Target:"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 477,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded",
                                                    children: "CFC Verified"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 480,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 476,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "font-bold text-emerald-800",
                                            children: selectedUser.name
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 484,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "font-mono text-emerald-700 mt-0.5 text-[10px] truncate",
                                            children: [
                                                "Wallet: ",
                                                selectedUser.walletAddress
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 487,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 475,
                                    columnNumber: 32
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 399,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 border-t border-gray-100 bg-gray-50/60 flex gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setTransferModal({
                                            open: false,
                                            batch: null
                                        }),
                                    className: "flex-1 py-2.5 text-xs font-semibold text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors",
                                    children: "Cancel"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 495,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: handleTransfer,
                                    disabled: !selectedUser || transferring,
                                    className: "flex-1 py-2.5 text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5",
                                    children: transferring ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 503,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Signing on Blockchain..."
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 504,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                        lineNumber: 502,
                                        columnNumber: 33
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "🔗"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 506,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Initiate KVIC Transfer"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 507,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                        lineNumber: 505,
                                        columnNumber: 25
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 501,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 494,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                    lineNumber: 343,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 342,
                columnNumber: 30
            }, this),
            drumTagModal.open && drumTagModal.batch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-5 border-b border-amber-100 bg-gradient-to-r from-amber-500/10 via-amber-50 to-orange-500/10 flex items-center justify-between",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xl",
                                            children: "🏷️"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 520,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    className: "text-base font-bold text-gray-900",
                                                    children: "KVIC Bulk Transit Drum Tag"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 522,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-[11px] text-gray-500",
                                                    children: "Official Raw Honey Gate Pass • SIH PS 26021"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 523,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 521,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 519,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setDrumTagModal({
                                            open: false,
                                            batch: null
                                        }),
                                    className: "w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer",
                                    children: "✕"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 528,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 518,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "border-2 border-dashed border-amber-300 bg-amber-50/40 rounded-2xl p-5 text-center space-y-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-amber-800",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "🏛️ KVIC HONEY MISSION"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 540,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "•"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 541,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "RAW BATCH DRUM"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 542,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 539,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "inline-block p-3 bg-white rounded-xl shadow-xs border border-amber-200",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$qrcode$2e$react$2f$lib$2f$esm$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["QRCodeSVG"], {
                                                value: ("TURBOPACK compile-time truthy", 1) ? `${window.location.origin}/verify/${drumTagModal.batch.batchId || drumTagModal.batch.id}` : "TURBOPACK unreachable",
                                                size: 130,
                                                level: "H"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                lineNumber: 547,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 546,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "font-mono text-sm font-black text-gray-900",
                                                    children: drumTagModal.batch.batchId || drumTagModal.batch.id
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 551,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "inline-flex items-center gap-1.5 mt-1 bg-amber-100/90 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "SEAL:"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 555,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: `KVIC-DRUM-${(drumTagModal.batch.batchId || "").replace(/[^0-9]/g, "").slice(-6) || "998201"}`
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 556,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 554,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 550,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "grid grid-cols-2 gap-2 text-left pt-2 border-t border-amber-200 text-xs",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-gray-500 text-[10px] block",
                                                            children: "Net Biomass"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 564,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-bold text-gray-900",
                                                            children: [
                                                                drumTagModal.batch.quantityKg || drumTagModal.batch.quantity,
                                                                " KG (Raw)"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 565,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 563,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-gray-500 text-[10px] block",
                                                            children: "Honey Flora"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 570,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-bold text-gray-900 truncate block",
                                                            children: drumTagModal.batch.honeyType || "Mixed Flora"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 571,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 569,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-gray-500 text-[10px] block",
                                                            children: "Source Hive"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 576,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-bold text-gray-900",
                                                            children: drumTagModal.batch.hive?.hiveCode || drumTagModal.batch.hiveCode || "Apiary Hive"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 577,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 575,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-gray-500 text-[10px] block",
                                                            children: "Stage"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 582,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "font-bold text-emerald-700",
                                                            children: "Raw Harvest"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                            lineNumber: 583,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 581,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 562,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 538,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-[11px] text-gray-500 text-center leading-relaxed",
                                    children: "Affix this tag to raw honey cans/drums. The KVIC collection driver or CFC receiving operator scans this QR during custody handshake."
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 588,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 537,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-4 border-t border-gray-100 bg-gray-50/60 flex items-center justify-between gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    href: `/trace/${drumTagModal.batch.batchId || drumTagModal.batch.id}`,
                                    target: "_blank",
                                    className: "text-xs text-amber-700 hover:text-amber-900 font-semibold inline-flex items-center gap-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Public Trace"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 596,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__["ExternalLink"], {
                                            size: 12
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 597,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 595,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>{
                                                if ("TURBOPACK compile-time truthy", 1) window.print();
                                            },
                                            className: "px-3.5 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$printer$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Printer$3e$__["Printer"], {
                                                    size: 13
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 603,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "Print Tag"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                                    lineNumber: 604,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 600,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>setDrumTagModal({
                                                    open: false,
                                                    batch: null
                                                }),
                                            className: "px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-2xs cursor-pointer",
                                            children: "Done"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                            lineNumber: 606,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                                    lineNumber: 599,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                            lineNumber: 594,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                    lineNumber: 516,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
                lineNumber: 515,
                columnNumber: 51
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/beekeeper/batches/page.tsx",
        lineNumber: 221,
        columnNumber: 10
    }, this);
}
_s(BeekeeperBatchesPage, "WFau6j0UvSma/KaoI4fyTLKwwro=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c = BeekeeperBatchesPage;
var _c;
__turbopack_context__.k.register(_c, "BeekeeperBatchesPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LabTestingPage",
    ()=>LabTestingPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
;
function LabTestingPage({ batches, user, onRefresh }) {
    _s();
    const [testModal, setTestModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        open: false,
        batch: null
    });
    const [file, setFile] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [passed, setPassed] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [uploading, setUploading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [moisture, setMoisture] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [sucrose, setSucrose] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [fructose, setFructose] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [glucose, setGlucose] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [hfmContent, setHfmContent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LabTestingPage.useEffect": ()=>{
            const handleKeyDown = {
                "LabTestingPage.useEffect.handleKeyDown": (e)=>{
                    if (e.key === "Escape" && testModal.open) {
                        setTestModal({
                            open: false,
                            batch: null
                        });
                        setFile(null);
                        setMoisture("");
                        setSucrose("");
                        setFructose("");
                        setGlucose("");
                        setHfmContent("");
                    }
                }
            }["LabTestingPage.useEffect.handleKeyDown"];
            window.addEventListener("keydown", handleKeyDown);
            return ({
                "LabTestingPage.useEffect": ()=>window.removeEventListener("keydown", handleKeyDown)
            })["LabTestingPage.useEffect"];
        }
    }["LabTestingPage.useEffect"], [
        testModal.open
    ]);
    const pendingBatches = batches.filter((b)=>{
        const lastEvent = b.events?.[b.events.length - 1];
        if (!lastEvent) return false;
        // Check if the Lab is the assigned tester
        const isAssigned = lastEvent.stage === "TEST_REQUESTED" && lastEvent.actorId === user.id;
        // Ensure it hasn't been tested yet
        const notTested = !b.qualityTests || b.qualityTests.length === 0;
        return isAssigned && notTested;
    });
    const handleTestSubmit = async ()=>{
        if (!testModal.batch || !file) return alert("Please select a PDF report to upload");
        setUploading(true);
        try {
            // 1. Upload to Pinata / IPFS
            const formData = new FormData();
            formData.append("file", file);
            formData.append("batchId", testModal.batch.batchId);
            const uploadRes = await fetch("/api/quality/upload", {
                method: "POST",
                body: formData
            });
            if (!uploadRes.ok) {
                const errData = await uploadRes.json().catch(()=>({}));
                throw new Error(errData.error || "Failed to upload to IPFS");
            }
            const uploadData = await uploadRes.json();
            const ipfsHash = uploadData.ipfsHash;
            // 2. Submit to Blockchain
            const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
            const contract = await getContractWithSigner();
            alert("Please approve the QUALITY TEST transaction in MetaMask.");
            // Blockchain expects a bytes32 hash, we can use the IPFS CID or a hash of it
            // Let's just use the first 31 chars of the CID as a demo, or keccak256 it
            const { ethers } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
            const reportHashBytes32 = ethers.keccak256(ethers.toUtf8Bytes(ipfsHash));
            const tx = await contract.submitQualityTest(testModal.batch.batchId, reportHashBytes32, passed);
            await tx.wait();
            // 3. Update Database
            await fetch(`/api/batches/${testModal.batch.batchId}/quality`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ipfsHash,
                    txHash: tx.hash,
                    passed,
                    reportUrl: uploadData.url,
                    moisture: moisture ? parseFloat(moisture) : null,
                    sucrose: sucrose ? parseFloat(sucrose) : null,
                    fructose: fructose ? parseFloat(fructose) : null,
                    glucose: glucose ? parseFloat(glucose) : null,
                    hfmContent: hfmContent ? parseFloat(hfmContent) : null
                })
            });
            alert(`✅ Quality Test Recorded! CID: ${ipfsHash}`);
            setTestModal({
                open: false,
                batch: null
            });
            setFile(null);
            setMoisture("");
            setSucrose("");
            setFructose("");
            setGlucose("");
            setHfmContent("");
            onRefresh();
        } catch (err) {
            console.error(err);
            alert("Test submission failed: " + (err.reason || err.message));
        } finally{
            setUploading(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "mb-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        className: "text-2xl font-bold text-gray-900 flex items-center gap-2",
                        children: "🧪 Lab Quality Testing"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                        lineNumber: 127,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-sm text-gray-500 mt-1",
                        children: "Upload IPFS Lab Reports and certify batches."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                        lineNumber: 130,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                lineNumber: 126,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "divide-y divide-gray-100",
                    children: pendingBatches.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-12 text-center text-gray-400 text-sm",
                        children: "No batches awaiting testing."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                        lineNumber: 135,
                        columnNumber: 42
                    }, this) : pendingBatches.map((batch)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-5 flex justify-between items-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono text-sm font-bold text-amber-800",
                                            children: batch.batchId
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 137,
                                            columnNumber: 20
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-gray-500",
                                            children: [
                                                "Flora: ",
                                                batch.honeyType,
                                                " | Qty: ",
                                                batch.quantity
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 138,
                                            columnNumber: 20
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 136,
                                    columnNumber: 18
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setTestModal({
                                            open: true,
                                            batch
                                        }),
                                    className: "px-4 py-2 bg-purple-600 text-white rounded-lg text-xs font-bold",
                                    children: "Upload Lab Report"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 140,
                                    columnNumber: 18
                                }, this)
                            ]
                        }, batch.id, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                            lineNumber: 135,
                            columnNumber: 170
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                    lineNumber: 134,
                    columnNumber: 10
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                lineNumber: 133,
                columnNumber: 7
            }, this),
            testModal.open && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-2xl p-6 w-full max-w-md",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            className: "text-lg font-bold mb-1",
                            children: [
                                "Submit CBRTI Lab Test for ",
                                testModal.batch?.batchId
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                            lineNumber: 152,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-gray-500 mb-4",
                            children: "Central Bee Research & Training Institute (CBRTI Pune) • Evaluated to FSSAI Limits"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                            lineNumber: 153,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold mb-1",
                                            children: "Result"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 157,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                            className: "w-full border rounded p-2 text-sm",
                                            value: passed ? "PASS" : "FAIL",
                                            onChange: (e_0)=>setPassed(e_0.target.value === "PASS"),
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "PASS",
                                                    children: "✅ PASSED (CBRTI Tested • FSSAI Compliant)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 159,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                    value: "FAIL",
                                                    children: "❌ FAILED (CBRTI Flagged: Adulterated / High Moisture)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 160,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 158,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 156,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold mb-1",
                                                    children: "Moisture (%)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 166,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "number",
                                                    step: "0.1",
                                                    value: moisture,
                                                    onChange: (e_1)=>setMoisture(e_1.target.value),
                                                    className: "w-full border rounded p-2 text-sm",
                                                    placeholder: "< 20%"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 167,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 165,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold mb-1",
                                                    children: "HFM / Adulteration (%)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 170,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "number",
                                                    step: "0.1",
                                                    value: hfmContent,
                                                    onChange: (e_2)=>setHfmContent(e_2.target.value),
                                                    className: "w-full border rounded p-2 text-sm",
                                                    placeholder: "0.0"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 171,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 169,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold mb-1",
                                                    children: "Sucrose (%)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 174,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "number",
                                                    step: "0.1",
                                                    value: sucrose,
                                                    onChange: (e_3)=>setSucrose(e_3.target.value),
                                                    className: "w-full border rounded p-2 text-sm",
                                                    placeholder: "< 5%"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 175,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 173,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold mb-1",
                                                    children: "Fructose (%)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 178,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "number",
                                                    step: "0.1",
                                                    value: fructose,
                                                    onChange: (e_4)=>setFructose(e_4.target.value),
                                                    className: "w-full border rounded p-2 text-sm"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                                    lineNumber: 179,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 177,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 164,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold mb-1",
                                            children: "Upload PDF Report (IPFS)"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 184,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "file",
                                            accept: "application/pdf,image/*",
                                            onChange: (e_5)=>setFile(e_5.target.files?.[0] || null),
                                            className: "w-full text-sm border p-2 rounded"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 185,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 183,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex gap-2 mt-4",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>{
                                                setTestModal({
                                                    open: false,
                                                    batch: null
                                                });
                                                setFile(null);
                                                setMoisture("");
                                                setSucrose("");
                                                setFructose("");
                                                setGlucose("");
                                                setHfmContent("");
                                            },
                                            className: "flex-1 p-2 bg-gray-200 rounded",
                                            children: "Cancel"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 189,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleTestSubmit,
                                            disabled: uploading || !file,
                                            className: "flex-1 p-2 bg-purple-600 text-white rounded disabled:opacity-50",
                                            children: uploading ? "Uploading to IPFS..." : "Submit to Blockchain"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                            lineNumber: 201,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                                    lineNumber: 188,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                            lineNumber: 155,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                    lineNumber: 151,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
                lineNumber: 150,
                columnNumber: 26
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx",
        lineNumber: 125,
        columnNumber: 10
    }, this);
}
_s(LabTestingPage, "f/bdhh17GZUGWK3Q8uk5HU5sHzo=");
_c = LabTestingPage;
var _c;
__turbopack_context__.k.register(_c, "LabTestingPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "BatchTable",
    ()=>BatchTable,
    "default",
    ()=>SupplyChainDashboard,
    "getDisplayStatus",
    ()=>getDisplayStatus,
    "isOwner",
    ()=>isOwner,
    "statusBadge",
    ()=>statusBadge,
    "statusIcon",
    ()=>statusIcon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/compiler-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/hooks/useAuth.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$qrcode$2e$react$2f$lib$2f$esm$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/qrcode.react/lib/esm/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$dashboard$2f$supply$2d$chain$2f$LabTestingPage$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/app/dashboard/supply-chain/LabTestingPage.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature(), _s2 = __turbopack_context__.k.signature(), _s3 = __turbopack_context__.k.signature(), _s4 = __turbopack_context__.k.signature(), _s5 = __turbopack_context__.k.signature(), _s6 = __turbopack_context__.k.signature(), _s7 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
function getDisplayStatus(batch, user) {
    if (batch.status === "PROCESSING") {
        const lastEvent = batch.events?.[batch.events.length - 1];
        if (lastEvent?.actor?.role === "LAB" || user?.role === "LAB") {
            return "TESTING";
        }
    }
    if (batch.status === "TESTED") return "QUALITY_TESTED";
    return batch.status;
}
function statusBadge(status) {
    const map = {
        HARVESTED: "bg-amber-100 text-amber-800",
        PROCESSING: "bg-blue-100 text-blue-800",
        TESTING: "bg-pink-100 text-pink-800",
        QUALITY_TESTED: "bg-purple-100 text-purple-800",
        DISTRIBUTED: "bg-indigo-100 text-indigo-800",
        RETAIL: "bg-emerald-100 text-emerald-800",
        COMPLETED: "bg-green-100 text-green-800"
    };
    return map[status] || "bg-gray-100 text-gray-800";
}
function statusIcon(status) {
    const map = {
        HARVESTED: "🍯",
        PROCESSING: "🏭",
        TESTING: "🔬",
        QUALITY_TESTED: "🧪",
        DISTRIBUTED: "🚚",
        RETAIL: "🏪",
        COMPLETED: "✅"
    };
    return map[status] || "📦";
}
// ── Transfer Button Component ──
function TransferButton({ batch, user, onDone }) {
    _s();
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [modalOpen, setModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [users, setUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [usersLoading, setUsersLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [selectedUser, setSelectedUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [selectedStage, setSelectedStage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("2");
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "TransferButton.useEffect": ()=>{
            const handleKeyDown = {
                "TransferButton.useEffect.handleKeyDown": (e)=>{
                    if (e.key === "Escape" && modalOpen) {
                        setModalOpen(false);
                    }
                }
            }["TransferButton.useEffect.handleKeyDown"];
            window.addEventListener("keydown", handleKeyDown);
            return ({
                "TransferButton.useEffect": ()=>window.removeEventListener("keydown", handleKeyDown)
            })["TransferButton.useEffect"];
        }
    }["TransferButton.useEffect"], [
        modalOpen
    ]);
    const openModal = async ()=>{
        setModalOpen(true);
        setSelectedUser(null);
        setUsersLoading(true);
        try {
            const { honeyApi } = await __turbopack_context__.A("[project]/apps/web/lib/api.ts [app-client] (ecmascript, async loader)");
            // 🏛️ KVIC Supply Chain Protocol: restrict target actors based on current role
            let roleFilter = undefined;
            if (user?.role === "PROCESSOR") {
                roleFilter = {
                    roles: "DISTRIBUTOR,LAB"
                };
            } else if (user?.role === "DISTRIBUTOR") {
                roleFilter = {
                    roles: "WHOLESALER,RETAILER"
                };
            } else if (user?.role === "WHOLESALER") {
                roleFilter = {
                    role: "RETAILER"
                };
            }
            const data = await honeyApi.getUsers(roleFilter);
            setUsers(data || []);
        } catch (err) {
            console.error("Failed to fetch users:", err);
            setUsers([]);
        } finally{
            setUsersLoading(false);
        }
    };
    const handleTransfer = async ()=>{
        if (!selectedUser) return;
        const stages = [
            "PROCESSING",
            "QUALITY_TESTED",
            "DISTRIBUTED",
            "RETAIL"
        ];
        const stageInt = parseInt(selectedStage);
        const blockchainStageInt = stageInt + 1;
        const dbStage = stages[stageInt - 1];
        setBusy(true);
        try {
            const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
            const contract = await getContractWithSigner();
            const exists = await contract.doesBatchExist(batch.batchId);
            if (!exists) {
                alert("❌ This batch is not registered on the blockchain! (It was either created before Web3 integration, or the creator lacked the necessary role).\n\nPlease Create a New Batch.");
                setBusy(false);
                return;
            }
            if (selectedUser.role === "LAB") {
                // LAB TRANSFER: KVIC Workflow - Do NOT transfer ownership. Just request a test.
                const { honeyApi: honeyApi_0 } = await __turbopack_context__.A("[project]/apps/web/lib/api.ts [app-client] (ecmascript, async loader)");
                await honeyApi_0.transferBatch(batch.batchId, {
                    recipientWallet: selectedUser.walletAddress.toLowerCase(),
                    action: "REQUEST_TEST",
                    location: "Lab Request",
                    notes: `Quality Test requested by ${user.name}`
                });
                setModalOpen(false);
                onDone();
                setTimeout(()=>{
                    alert(`✅ Test requested from ${selectedUser.name}. They will upload the report.`);
                }, 100);
                return;
            }
            alert("Please approve the INITIATE TRANSFER transaction in MetaMask.");
            // Pass lowercased address to bypass strict ethers.js checksum validation for dummy DB data
            const recipientAddress = selectedUser.walletAddress.toLowerCase();
            const tx = await contract.initiateTransfer(batch.batchId, recipientAddress, blockchainStageInt);
            await tx.wait();
            const { honeyApi: honeyApi_1 } = await __turbopack_context__.A("[project]/apps/web/lib/api.ts [app-client] (ecmascript, async loader)");
            await honeyApi_1.transferBatch(batch.batchId, {
                recipientWallet: recipientAddress,
                txHash: tx.hash,
                stage: dbStage,
                action: "INITIATE",
                location: "Transferred on-chain",
                notes: `Transfer initiated to ${selectedUser.name} (${selectedUser.role})`
            });
            setModalOpen(false);
            onDone();
            setTimeout(()=>{
                alert(`⏳ Transfer initiated to ${selectedUser.name}. Waiting for their acceptance.`);
            }, 100);
        } catch (err_0) {
            console.error(err_0);
            alert("Transfer failed: " + (err_0.reason || err_0.message));
        } finally{
            setBusy(false);
        }
    };
    const roleIcon = (role)=>{
        const map = {
            PROCESSOR: "🏭",
            LAB: "🧪",
            DISTRIBUTOR: "🚚",
            WHOLESALER: "🛒",
            RETAILER: "🏪",
            BEEKEEPER: "🐝",
            ADMIN: "👑"
        };
        return map[role] || "👤";
    };
    const roleColor = (role_0)=>{
        const map_0 = {
            PROCESSOR: "bg-blue-50 text-blue-700 border-blue-200",
            LAB: "bg-purple-50 text-purple-700 border-purple-200",
            DISTRIBUTOR: "bg-indigo-50 text-indigo-700 border-indigo-200",
            WHOLESALER: "bg-teal-50 text-teal-700 border-teal-200",
            RETAILER: "bg-emerald-50 text-emerald-700 border-emerald-200"
        };
        return map_0[role_0] || "bg-gray-50 text-gray-700 border-gray-200";
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: openModal,
                disabled: busy,
                className: "px-3 py-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors disabled:opacity-50",
                children: busy ? "Processing..." : "Initiate Transfer 📤"
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 195,
                columnNumber: 7
            }, this),
            modalOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                className: "text-lg font-bold text-gray-900",
                                                children: "📤 Transfer Batch"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 205,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-gray-500 mt-0.5",
                                                children: [
                                                    "Select recipient for ",
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "font-mono font-bold text-amber-700",
                                                        children: batch.batchId
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 207,
                                                        columnNumber: 42
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 206,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 204,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>setModalOpen(false),
                                        className: "w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors",
                                        children: "✕"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 210,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 203,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 202,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-6 space-y-5 text-left",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold text-gray-600 mb-2",
                                            children: "Select Buyer / Next Custodian"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 219,
                                            columnNumber: 17
                                        }, this),
                                        usersLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-6 text-center",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "animate-spin h-5 w-5 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-2"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 221,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-gray-400",
                                                    children: "Loading registered users..."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 222,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 220,
                                            columnNumber: 33
                                        }, this) : users.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "p-6 text-center border-2 border-dashed border-gray-200 rounded-xl",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-sm text-gray-500",
                                                children: "No registered users with wallets found."
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 224,
                                                columnNumber: 21
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 223,
                                            columnNumber: 49
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-2 max-h-[200px] overflow-y-auto pr-1",
                                            children: users.map((u)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                    onClick: ()=>{
                                                        setSelectedUser(u);
                                                        if (u.role === "PROCESSOR") setSelectedStage("1");
                                                        else if (u.role === "LAB") setSelectedStage("2");
                                                        else if (u.role === "DISTRIBUTOR" || u.role === "WHOLESALER") setSelectedStage("3");
                                                        else if (u.role === "RETAILER") setSelectedStage("4");
                                                    },
                                                    className: `w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${selectedUser?.id === u.id ? "border-amber-400 bg-amber-50 shadow-sm" : "border-gray-100 hover:border-amber-200 hover:bg-amber-50/30"}`,
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "w-10 h-10 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-lg shrink-0",
                                                            children: roleIcon(u.role)
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 230,
                                                            columnNumber: 25
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex-1 min-w-0",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                    className: "text-sm font-bold text-gray-800 truncate",
                                                                    children: u.name
                                                                }, void 0, false, {
                                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                                    lineNumber: 234,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                    className: "flex items-center gap-2 mt-0.5",
                                                                    children: [
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: `text-[10px] font-semibold px-1.5 py-0.5 rounded border ${roleColor(u.role)}`,
                                                                            children: u.role
                                                                        }, void 0, false, {
                                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                                            lineNumber: 236,
                                                                            columnNumber: 29
                                                                        }, this),
                                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                            className: "text-[10px] font-mono text-gray-400 truncate",
                                                                            children: [
                                                                                u.walletAddress?.slice(0, 6),
                                                                                "...",
                                                                                u.walletAddress?.slice(-4)
                                                                            ]
                                                                        }, void 0, true, {
                                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                                            lineNumber: 239,
                                                                            columnNumber: 29
                                                                        }, this)
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                                    lineNumber: 235,
                                                                    columnNumber: 27
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 233,
                                                            columnNumber: 25
                                                        }, this),
                                                        selectedUser?.id === u.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-amber-500 text-lg",
                                                            children: "✓"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 244,
                                                            columnNumber: 55
                                                        }, this)
                                                    ]
                                                }, u.id, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 226,
                                                    columnNumber: 37
                                                }, this))
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 225,
                                            columnNumber: 28
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 218,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold text-gray-600 mb-2",
                                            children: "Transfer to Stage"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 250,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "relative",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    value: selectedStage,
                                                    onChange: (e_0)=>setSelectedStage(e_0.target.value),
                                                    className: "w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 appearance-none focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "1",
                                                            children: "🏭 Processing"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 253,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "2",
                                                            children: "🧪 Quality Tested"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 254,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "3",
                                                            children: "🚚 Distributed"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 255,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "4",
                                                            children: "🏪 Retail"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 256,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 252,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none",
                                                    children: "📊"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 258,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                        className: "w-4 h-4 text-gray-400",
                                                        fill: "none",
                                                        stroke: "currentColor",
                                                        viewBox: "0 0 24 24",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                            strokeLinecap: "round",
                                                            strokeLinejoin: "round",
                                                            strokeWidth: "2",
                                                            d: "M19 9l-7 7-7-7"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 261,
                                                            columnNumber: 23
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 260,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 259,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 251,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 249,
                                    columnNumber: 15
                                }, this),
                                selectedUser && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-3 bg-green-50 border border-green-100 rounded-xl",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-xs text-green-800 font-semibold",
                                            children: [
                                                "Transferring to: ",
                                                selectedUser.name,
                                                " (",
                                                selectedUser.role,
                                                ")"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 268,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[10px] text-green-600 font-mono mt-0.5 truncate",
                                            children: [
                                                "Wallet: ",
                                                selectedUser.walletAddress
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 271,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 267,
                                    columnNumber: 32
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex gap-3 pt-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: ()=>setModalOpen(false),
                                            className: "flex-1 py-3 px-4 text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors",
                                            children: "Cancel"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 275,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            onClick: handleTransfer,
                                            disabled: busy || !selectedUser,
                                            className: "flex-1 py-3 px-4 text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2",
                                            children: busy ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 280,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Processing on Blockchain..."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 281,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 279,
                                                columnNumber: 27
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Initiate Transfer"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 283,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                        className: "w-4 h-4",
                                                        fill: "none",
                                                        stroke: "currentColor",
                                                        viewBox: "0 0 24 24",
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                            strokeLinecap: "round",
                                                            strokeLinejoin: "round",
                                                            strokeWidth: "2",
                                                            d: "M13 7l5 5m0 0l-5 5m5-5H6"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 285,
                                                            columnNumber: 25
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 284,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 282,
                                                columnNumber: 27
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 278,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 274,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 217,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 200,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 199,
                columnNumber: 21
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 194,
        columnNumber: 10
    }, this);
}
_s(TransferButton, "m4F6hjB8NMj07oBWm5KuRzS+kh8=");
_c = TransferButton;
// ── Accept/Reject Buttons ──
function AcceptRejectButtons({ batch, user, onDone }) {
    _s1();
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [actionType, setActionType] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const handleAction = async (action)=>{
        setBusy(true);
        setActionType(action);
        try {
            const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
            const { ethers } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
            // Verify wallet address
            const provider = new ethers.BrowserProvider(window.ethereum);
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
                const stages = [
                    "Created",
                    "Harvested",
                    "PROCESSING",
                    "QUALITY_TESTED",
                    "DISTRIBUTED",
                    "RETAIL"
                ];
                const stageName = stages[Number(onChainBatch[6])];
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].transferBatch(batch.batchId, {
                    txHash: tx.hash,
                    stage: stageName,
                    action: "ACCEPT"
                });
                alert("✅ Transfer Accepted!");
            } else {
                alert("Please approve the REJECT TRANSFER transaction in MetaMask.");
                const tx_0 = await contract.rejectTransfer(batch.batchId);
                await tx_0.wait();
                await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].transferBatch(batch.batchId, {
                    txHash: tx_0.hash,
                    action: "REJECT"
                });
                alert("❌ Transfer Rejected.");
            }
            onDone();
        } catch (err) {
            console.error(err);
            alert(`Failed to ${action.toLowerCase()}: ` + (err.reason || err.message));
        } finally{
            setBusy(false);
            setActionType(null);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex items-center gap-2",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: ()=>handleAction("ACCEPT"),
                disabled: busy,
                className: "inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] rounded-lg shadow-xs transition-all disabled:opacity-50 cursor-pointer",
                title: "Accept raw honey transfer into facility ledger",
                children: [
                    busy && actionType === "ACCEPT" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 364,
                        columnNumber: 44
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "✓"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 364,
                        columnNumber: 144
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: busy && actionType === "ACCEPT" ? "Accepting..." : "Accept Intake"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 365,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 363,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                onClick: ()=>{
                    if (confirm(`Are you sure you want to reject incoming batch ${batch.batchId}?`)) {
                        handleAction("REJECT");
                    }
                },
                disabled: busy,
                className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:scale-[0.98] rounded-lg transition-all disabled:opacity-50 cursor-pointer",
                title: "Reject this batch",
                children: [
                    busy && actionType === "REJECT" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "h-3 w-3 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 372,
                        columnNumber: 44
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: "✕"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 372,
                        columnNumber: 147
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        children: busy && actionType === "REJECT" ? "Rejecting..." : "Reject"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 373,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 367,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 362,
        columnNumber: 10
    }, this);
}
_s1(AcceptRejectButtons, "u2+LMCpYeLOGgNKI8y4MOjAkUsc=");
_c1 = AcceptRejectButtons;
// ── Bottling & Jar Packaging Modal for Processors ──
function BottlingStudioModal({ batch, onClose }) {
    _s2();
    const [jarSize, setJarSize] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("0.5");
    const [anchoring, setAnchoring] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [anchorTx, setAnchorTx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [merkleRoot, setMerkleRoot] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [anchorError, setAnchorError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const qty = Number(batch.quantity || batch.quantityKg || 0);
    const sizeNum = Number(jarSize);
    const calculatedCount = Math.max(1, Math.ceil(qty / sizeNum));
    // Use existing jar units from DB if available, else derive deterministic serialized units
    const existingJars = batch.jarUnits || [];
    const displayJars = existingJars.length > 0 ? existingJars.slice(0, calculatedCount) : Array.from({
        length: calculatedCount
    }, (_, i)=>({
            serial: String(i + 1).padStart(4, "0"),
            secret: "HC" + ((i * 7919 + 104729) % 900000 + 100000).toString(36).toUpperCase()
        }));
    const origin = ("TURBOPACK compile-time truthy", 1) ? window.location.origin : "TURBOPACK unreachable";
    const handleAnchorMerkleTree = async ()=>{
        setAnchoring(true);
        setAnchorError(null);
        try {
            const { buildJarMerkleTree } = await __turbopack_context__.A("[project]/apps/web/lib/merkle.ts [app-client] (ecmascript, async loader)");
            const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
            const { ethers } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
            const unitWeightGrams = Math.round(sizeNum * 1000);
            const jarItems = displayJars.map((j)=>({
                    serial: j.serial,
                    weightGrams: unitWeightGrams
                }));
            const metadataHash = batch.metadataHash || ethers.keccak256(ethers.toUtf8Bytes(batch.batchId));
            const tree = buildJarMerkleTree(metadataHash, jarItems);
            setMerkleRoot(tree.root);
            const contract = await getContractWithSigner();
            const facilityHash = ethers.keccak256(ethers.toUtf8Bytes(`KVIC-FACILITY-${batch.batchId}`));
            const tx = await contract.recordPackaging(batch.batchId, jarItems.length, unitWeightGrams, tree.root, facilityHash);
            await tx.wait();
            setAnchorTx(tx.hash);
        } catch (err) {
            console.error("Packaging anchor failed:", err);
            setAnchorError(err?.reason || err?.message || "Blockchain transaction failed");
        } finally{
            setAnchoring(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-5 sm:p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-orange-50 flex items-center justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2 mb-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xl",
                                            children: "🏭"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 443,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                            className: "text-lg font-bold text-gray-900",
                                            children: "KVIC Honey Bottling & Packaging Studio"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 444,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xs font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900",
                                            children: "Processor Facility"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 445,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 442,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs text-gray-500",
                                    children: [
                                        "Batch: ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono font-bold text-amber-800",
                                            children: batch.batchId
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 450,
                                            columnNumber: 22
                                        }, this),
                                        " • Raw Intake: ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-bold text-gray-800",
                                            children: [
                                                qty,
                                                " KG"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 450,
                                            columnNumber: 112
                                        }, this),
                                        " • Flora: ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-semibold text-gray-800",
                                            children: batch.honeyType || "Multiflora"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 450,
                                            columnNumber: 179
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 449,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 441,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: onClose,
                            className: "w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-white rounded-full transition-colors cursor-pointer",
                            children: "✕"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 453,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 440,
                    columnNumber: 9
                }, this),
                anchorTx && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-emerald-50 border-b border-emerald-200 p-3 px-6 text-xs text-emerald-900 flex items-center justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: "✅"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 461,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                            children: "Merkle Root Anchored on Blockchain!"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 463,
                                            columnNumber: 17
                                        }, this),
                                        " Tx:",
                                        " ",
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono",
                                            children: [
                                                anchorTx.slice(0, 10),
                                                "...",
                                                anchorTx.slice(-8)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 464,
                                            columnNumber: 17
                                        }, this),
                                        merkleRoot && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                            children: [
                                                " • Root: ",
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-mono",
                                                    children: [
                                                        merkleRoot.slice(0, 10),
                                                        "..."
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 465,
                                                    columnNumber: 43
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 465,
                                            columnNumber: 32
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 462,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 460,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md",
                            children: "Hard Ceiling Locked"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 468,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 459,
                    columnNumber: 22
                }, this),
                anchorError && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-red-50 border-b border-red-200 p-3 px-6 text-xs text-red-800 flex items-center justify-between",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: [
                                "⚠️ ",
                                anchorError
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 474,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            onClick: ()=>setAnchorError(null),
                            className: "text-red-500 font-bold hover:underline",
                            children: "Dismiss"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 475,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 473,
                    columnNumber: 25
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-5 bg-gray-50/70 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-bold text-gray-700",
                                    children: "Retail Jar Size:"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 481,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex gap-2",
                                    children: [
                                        {
                                            label: "250g (0.25 KG)",
                                            val: "0.25"
                                        },
                                        {
                                            label: "500g (0.50 KG)",
                                            val: "0.5"
                                        },
                                        {
                                            label: "1000g (1.00 KG)",
                                            val: "1.0"
                                        }
                                    ].map((opt)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setJarSize(opt.val),
                                            className: `px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${jarSize === opt.val ? "bg-amber-600 text-white shadow-xs" : "bg-white border border-gray-200 text-gray-700 hover:border-amber-300"}`,
                                            children: opt.label
                                        }, opt.val, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 492,
                                            columnNumber: 27
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 482,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 480,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-3 text-xs",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "bg-white px-3 py-1.5 rounded-xl border border-gray-200",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-gray-400",
                                            children: "Total Yield: "
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 500,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-extrabold text-amber-900",
                                            children: [
                                                calculatedCount,
                                                " Jars"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 501,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 499,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: handleAnchorMerkleTree,
                                    disabled: anchoring,
                                    className: "bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: anchoring ? "⏳" : "⛓️"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 505,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: anchoring ? "Anchoring Root..." : "Anchor Merkle Tree"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 506,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 504,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>window.print(),
                                    className: "bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "🖨️"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 510,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Print Sticker Sheet"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 511,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 509,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 498,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 479,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex-1 overflow-y-auto p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4",
                    children: displayJars.map((jar, idx)=>{
                        const jarUrl = `${origin}/trace/${batch.batchId}?j=${jar.serial}&s=${jar.secret}`;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-4 rounded-2xl border border-amber-200/80 bg-white hover:border-amber-400 transition-all flex flex-col items-center text-center space-y-2.5 shadow-xs",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between w-full text-[11px] font-bold border-b border-gray-100 pb-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-amber-900",
                                            children: [
                                                "Jar #",
                                                jar.serial
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 522,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono text-gray-500",
                                            children: [
                                                Number(jarSize) * 1000,
                                                "g"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 523,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 521,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "p-2 bg-white rounded-xl shadow-2xs border border-gray-100",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$qrcode$2e$react$2f$lib$2f$esm$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["QRCodeSVG"], {
                                        value: jarUrl,
                                        size: 110,
                                        level: "M"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 527,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 526,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "w-full bg-amber-50 rounded-xl p-2 text-center border border-amber-200/70",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[9px] uppercase font-bold text-amber-800 block",
                                            children: "Under-Cap Scratch Code"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 531,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "font-mono font-black text-sm text-amber-950 tracking-wider",
                                            children: jar.secret
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 534,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 530,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-[10px] text-gray-400 font-mono truncate w-full",
                                    children: [
                                        batch.batchId,
                                        "-J",
                                        jar.serial
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 539,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, jar.serial || idx, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 520,
                            columnNumber: 18
                        }, this);
                    })
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 517,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 438,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 437,
        columnNumber: 10
    }, this);
}
_s2(BottlingStudioModal, "odft1z8vaBEpEhiNvAWeCjBzd5g=");
_c2 = BottlingStudioModal;
function BatchTable(t0) {
    _s3();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(25);
    if ($[0] !== "b728b5ffb01ce53d723cfc006ee7baf1167fea69b5ff215ba2a5ddd2a20c9b5b") {
        for(let $i = 0; $i < 25; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "b728b5ffb01ce53d723cfc006ee7baf1167fea69b5ff215ba2a5ddd2a20c9b5b";
    }
    const { batches, user, filterFn, emptyMessage, showActions: t1, onRefresh } = t0;
    const showActions = t1 === undefined ? true : t1;
    const [copiedId, setCopiedId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [bottlingBatch, setBottlingBatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    let t2;
    if ($[1] !== batches || $[2] !== filterFn) {
        t2 = filterFn ? batches.filter(filterFn) : batches;
        $[1] = batches;
        $[2] = filterFn;
        $[3] = t2;
    } else {
        t2 = $[3];
    }
    const filtered = t2;
    let t3;
    if ($[4] === Symbol.for("react.memo_cache_sentinel")) {
        t3 = ({
            "BatchTable[handleCopy]": (id, e)=>{
                e.preventDefault();
                e.stopPropagation();
                navigator.clipboard.writeText(id);
                setCopiedId(id);
                setTimeout({
                    "BatchTable[handleCopy > setTimeout()]": ()=>setCopiedId(null)
                }["BatchTable[handleCopy > setTimeout()]"], 2000);
            }
        })["BatchTable[handleCopy]"];
        $[4] = t3;
    } else {
        t3 = $[4];
    }
    const handleCopy = t3;
    if (filtered.length === 0) {
        let t4;
        let t5;
        if ($[5] === Symbol.for("react.memo_cache_sentinel")) {
            t4 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-3 text-2xl",
                children: "🍯"
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 601,
                columnNumber: 12
            }, this);
            t5 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                className: "text-sm font-bold text-gray-800 mb-1",
                children: "No Batches Found"
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 602,
                columnNumber: 12
            }, this);
            $[5] = t4;
            $[6] = t5;
        } else {
            t4 = $[5];
            t5 = $[6];
        }
        let t6;
        if ($[7] !== emptyMessage) {
            t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "p-12 text-center",
                children: [
                    t4,
                    t5,
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-gray-500 max-w-sm mx-auto",
                        children: emptyMessage
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 611,
                        columnNumber: 54
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 611,
                columnNumber: 12
            }, this);
            $[7] = emptyMessage;
            $[8] = t6;
        } else {
            t6 = $[8];
        }
        return t6;
    }
    let t4;
    if ($[9] !== copiedId || $[10] !== filtered || $[11] !== onRefresh || $[12] !== showActions || $[13] !== user) {
        let t5;
        if ($[15] !== copiedId || $[16] !== onRefresh || $[17] !== showActions || $[18] !== user) {
            t5 = ({
                "BatchTable[filtered.map()]": (batch)=>{
                    const events = batch.events || [];
                    const lastEvent = events[events.length - 1];
                    const isPendingForMe = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === user.id;
                    const isPendingForOther = lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId !== user.id;
                    const batchQty = batch.quantityKg || (batch.quantity ? batch.quantity.toString() : "0");
                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-5 sm:p-6 hover:bg-amber-50/20 transition-colors group",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap items-center gap-2 sm:gap-3",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-xs font-mono font-bold text-gray-900",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: batch.batchId || batch.id
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 630,
                                                        columnNumber: 419
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        onClick: {
                                                            "BatchTable[filtered.map() > <button>.onClick]": (e_0)=>handleCopy(batch.batchId || String(batch.id), e_0)
                                                        }["BatchTable[filtered.map() > <button>.onClick]"],
                                                        className: "text-gray-400 hover:text-gray-700 transition-colors ml-0.5 cursor-pointer",
                                                        title: "Copy Batch ID",
                                                        children: copiedId === (batch.batchId || String(batch.id)) ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-emerald-600 text-[11px]",
                                                            children: "✓"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 632,
                                                            columnNumber: 231
                                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "text-[11px]",
                                                            children: "📋"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 632,
                                                            columnNumber: 289
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 630,
                                                        columnNumber: 459
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 630,
                                                columnNumber: 269
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold shadow-2xs ${statusBadge(getDisplayStatus(batch, user))}`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: statusIcon(getDisplayStatus(batch, user))
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 499
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: getDisplayStatus(batch, user)
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 555
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 344
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-medium",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 773
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "On-Chain Verified"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 847
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 606
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 630,
                                        columnNumber: 209
                                    }, this),
                                    showActions && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap items-center gap-2",
                                        children: [
                                            batch.qualityTests && batch.qualityTests.length > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                                href: batch.qualityTests[batch.qualityTests.length - 1].reportUrl || `https://gateway.pinata.cloud/ipfs/${batch.qualityTests[batch.qualityTests.length - 1].reportHash}`,
                                                target: "_blank",
                                                rel: "noreferrer",
                                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg transition-colors shadow-2xs",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "📝"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 1412
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Certificate"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 1427
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 1013
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: `/verify/${encodeURIComponent(batch.batchId)}`,
                                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors shadow-2xs",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "📱"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 1713
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Verify QR"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 1728
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 1456
                                            }, this),
                                            isPendingForMe ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AcceptRejectButtons, {
                                                batch: batch,
                                                user: user,
                                                onDone: onRefresh
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 1775
                                            }, this) : isPendingForOther ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg max-w-[200px]",
                                                title: `Awaiting acceptance from ${lastEvent?.actor?.name || "User"} (${lastEvent?.actor?.role || "Unknown"})`,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "shrink-0 animate-spin text-[10px]",
                                                        children: "⏳"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 2139
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "truncate",
                                                        children: [
                                                            "Awaiting: ",
                                                            lastEvent?.actor?.name || "Recipient"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 632,
                                                        columnNumber: 2199
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 1866
                                            }, this) : batch.status !== "COMPLETED" && isOwner(batch, user.id) && user.role !== "RETAILER" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TransferButton, {
                                                batch: batch,
                                                user: user,
                                                onDone: onRefresh
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 2378
                                            }, this) : null,
                                            user?.role === "PROCESSOR" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: {
                                                    "BatchTable[filtered.map() > <button>.onClick]": ()=>setBottlingBatch(batch)
                                                }["BatchTable[filtered.map() > <button>.onClick]"],
                                                className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors shadow-2xs cursor-pointer",
                                                title: "Open Bottling & Jar Label Studio",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "🍯"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 315
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Bottling Studio"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 330
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 632,
                                                columnNumber: 2480
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: `/trace/${encodeURIComponent(batch.batchId)}`,
                                                className: "inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors",
                                                title: "View full blockchain trace",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "Trace →"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 634,
                                                    columnNumber: 622
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 368
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 632,
                                        columnNumber: 906
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 630,
                                columnNumber: 123
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 bg-gray-50/60 rounded-xl p-3.5 border border-gray-100",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-medium text-gray-400 block mb-0.5",
                                                children: "Honey Flora"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 807
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-bold text-gray-900 flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "🌼"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 965
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "truncate",
                                                        children: batch.honeyType || "Wild Multiflora"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 980
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 894
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 782
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-medium text-gray-400 block mb-0.5",
                                                children: "Intake Volume"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1087
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-bold text-gray-900 flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "⚖️"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1247
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: [
                                                            batchQty,
                                                            " KG"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1262
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1176
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 1062
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-medium text-gray-400 block mb-0.5",
                                                children: "Source Apiary & Hive"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1323
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-bold text-gray-900 flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "🐝"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1494
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "truncate",
                                                        children: batch.beekeeper?.name || batch.hive?.hiveCode || batch.hiveCode || "Apiary Hive"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1509
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1423
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 1298
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[11px] font-medium text-gray-400 block mb-0.5",
                                                children: "Geographic Origin"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1660
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs font-bold text-gray-900 flex items-center gap-1 truncate",
                                                title: batch.location,
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "📍"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1856
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "truncate",
                                                        children: batch.location || "Origin Location"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 634,
                                                        columnNumber: 1871
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 1753
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 1635
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 634,
                                columnNumber: 662
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "mt-3 pt-2.5 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-gray-500 font-mono",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2 truncate max-w-md",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-gray-400",
                                                children: "Ledger Anchor:"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 2171
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "truncate text-gray-700",
                                                title: batch.blockchainTx || batch.transactionHash,
                                                children: batch.blockchainTx || batch.transactionHash ? `${(batch.blockchainTx || batch.transactionHash).slice(0, 18)}...${(batch.blockchainTx || batch.transactionHash).slice(-8)}` : "Pending Block Confirmation"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 634,
                                                columnNumber: 2224
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 2112
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "text-right sm:text-left text-gray-400 text-[11px]",
                                        children: [
                                            "Harvested: ",
                                            new Date(batch.createdAt || batch.harvestDate || Date.now()).toLocaleDateString("en-IN", {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric"
                                            })
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 634,
                                        columnNumber: 2533
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 634,
                                columnNumber: 1958
                            }, this)
                        ]
                    }, batch.id || batch.batchId, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 630,
                        columnNumber: 18
                    }, this);
                }
            })["BatchTable[filtered.map()]"];
            $[15] = copiedId;
            $[16] = onRefresh;
            $[17] = showActions;
            $[18] = user;
            $[19] = t5;
        } else {
            t5 = $[19];
        }
        t4 = filtered.map(t5);
        $[9] = copiedId;
        $[10] = filtered;
        $[11] = onRefresh;
        $[12] = showActions;
        $[13] = user;
        $[14] = t4;
    } else {
        t4 = $[14];
    }
    let t5;
    if ($[20] !== bottlingBatch) {
        t5 = bottlingBatch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BottlingStudioModal, {
            batch: bottlingBatch,
            onClose: {
                "BatchTable[<BottlingStudioModal>.onClose]": ()=>setBottlingBatch(null)
            }["BatchTable[<BottlingStudioModal>.onClose]"]
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 661,
            columnNumber: 27
        }, this);
        $[20] = bottlingBatch;
        $[21] = t5;
    } else {
        t5 = $[21];
    }
    let t6;
    if ($[22] !== t4 || $[23] !== t5) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "divide-y divide-gray-100/80",
            children: [
                t4,
                t5
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 671,
            columnNumber: 10
        }, this);
        $[22] = t4;
        $[23] = t5;
        $[24] = t6;
    } else {
        t6 = $[24];
    }
    return t6;
}
_s3(BatchTable, "ZpTJqxptDBveYb380OOCG2uD2PI=");
_c3 = BatchTable;
// ── Processed Batches with QR Generator ──
function ProcessedBatchesPage(t0) {
    _s4();
    const $ = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$compiler$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["c"])(31);
    if ($[0] !== "b728b5ffb01ce53d723cfc006ee7baf1167fea69b5ff215ba2a5ddd2a20c9b5b") {
        for(let $i = 0; $i < 31; $i += 1){
            $[$i] = Symbol.for("react.memo_cache_sentinel");
        }
        $[0] = "b728b5ffb01ce53d723cfc006ee7baf1167fea69b5ff215ba2a5ddd2a20c9b5b";
    }
    const { batches, user, onRefresh } = t0;
    let t1;
    if ($[1] !== batches || $[2] !== user) {
        let t2;
        if ($[4] !== user) {
            t2 = ({
                "ProcessedBatchesPage[batches.filter()]": (b)=>[
                        "TESTED",
                        "QUALITY_TESTED",
                        "DISTRIBUTED",
                        "RETAIL",
                        "COMPLETED"
                    ].includes(b.status) && !isPendingForUser(b, user.id) && isOwner(b, user.id)
            })["ProcessedBatchesPage[batches.filter()]"];
            $[4] = user;
            $[5] = t2;
        } else {
            t2 = $[5];
        }
        t1 = batches.filter(t2);
        $[1] = batches;
        $[2] = user;
        $[3] = t1;
    } else {
        t1 = $[3];
    }
    const processed = t1;
    const [selectedBatchId, setSelectedBatchId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(processed[0]?.batchId || "");
    const [bottlingModalBatch, setBottlingModalBatch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    let t2;
    let t3;
    if ($[6] !== processed || $[7] !== selectedBatchId) {
        t2 = ({
            "ProcessedBatchesPage[useEffect()]": ()=>{
                if ((!selectedBatchId || !processed.some({
                    "ProcessedBatchesPage[useEffect() > processed.some()]": (b_0)=>b_0.batchId === selectedBatchId
                }["ProcessedBatchesPage[useEffect() > processed.some()]"])) && processed.length > 0) {
                    setSelectedBatchId(processed[0].batchId);
                }
            }
        })["ProcessedBatchesPage[useEffect()]"];
        t3 = [
            processed,
            selectedBatchId
        ];
        $[6] = processed;
        $[7] = selectedBatchId;
        $[8] = t2;
        $[9] = t3;
    } else {
        t2 = $[8];
        t3 = $[9];
    }
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(t2, t3);
    let t4;
    let t5;
    if ($[10] === Symbol.for("react.memo_cache_sentinel")) {
        t4 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center gap-2 mb-1",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "text-xl",
                    children: "🏷️"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 742,
                    columnNumber: 56
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                    className: "text-lg font-bold text-gray-800",
                    children: "Batch Bottling & Packaging Studio"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 742,
                    columnNumber: 92
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 742,
            columnNumber: 10
        }, this);
        t5 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "text-gray-500 text-xs mb-4",
            children: "Select a quality-tested bulk batch from your facility to package into retail jars (250g, 500g, 1kg), preview serialized QR codes, and print under-cap scratch seals."
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 743,
            columnNumber: 10
        }, this);
        $[10] = t4;
        $[11] = t5;
    } else {
        t4 = $[10];
        t5 = $[11];
    }
    let t6;
    if ($[12] !== processed || $[13] !== selectedBatchId) {
        t6 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "card bg-white p-6 border border-amber-200 shadow-sm",
            children: [
                t4,
                t5,
                processed.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-4 bg-amber-50/60 border border-amber-200 rounded-xl text-center",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-xs text-amber-800 font-medium",
                        children: "No processed batches available for QR generation yet. Batches will appear here once Quality Tested by the Lab."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 752,
                        columnNumber: 196
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 752,
                    columnNumber: 113
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col sm:flex-row gap-3 items-stretch sm:items-center",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "relative flex-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                    value: selectedBatchId,
                                    onChange: {
                                        "ProcessedBatchesPage[<select>.onChange]": (e)=>setSelectedBatchId(e.target.value)
                                    }["ProcessedBatchesPage[<select>.onChange]"],
                                    className: "w-full bg-amber-50/40 border border-amber-200 text-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all cursor-pointer appearance-none pr-10",
                                    children: processed.map(_ProcessedBatchesPageProcessedMap)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 752,
                                    columnNumber: 481
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-amber-800",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                        className: "fill-current h-4 w-4",
                                        xmlns: "http://www.w3.org/2000/svg",
                                        viewBox: "0 0 20 20",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                            d: "M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 754,
                                            columnNumber: 557
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 754,
                                        columnNumber: 464
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 754,
                                    columnNumber: 362
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 752,
                            columnNumber: 448
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex flex-wrap gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: {
                                        "ProcessedBatchesPage[<button>.onClick]": ()=>{
                                            const target = processed.find({
                                                "ProcessedBatchesPage[<button>.onClick > processed.find()]": (b_2)=>b_2.batchId === selectedBatchId
                                            }["ProcessedBatchesPage[<button>.onClick > processed.find()]"]);
                                            if (target) {
                                                setBottlingModalBatch(target);
                                            }
                                        }
                                    }["ProcessedBatchesPage[<button>.onClick]"],
                                    className: "bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 px-4 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "🍯"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 763,
                                            columnNumber: 251
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Bottling Studio"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 763,
                                            columnNumber: 266
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 754,
                                    columnNumber: 700
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: {
                                        "ProcessedBatchesPage[<button>.onClick]": ()=>{
                                            if (selectedBatchId) {
                                                window.open(`/verify/${encodeURIComponent(selectedBatchId)}`, "_blank");
                                            }
                                        }
                                    }["ProcessedBatchesPage[<button>.onClick]"],
                                    className: "bg-white hover:bg-amber-50 text-amber-900 border border-amber-200 font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "📱"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 769,
                                            columnNumber: 278
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Verify QR"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 769,
                                            columnNumber: 293
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 763,
                                    columnNumber: 303
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: {
                                        "ProcessedBatchesPage[<button>.onClick]": ()=>{
                                            if (selectedBatchId) {
                                                window.open(`/trace/${encodeURIComponent(selectedBatchId)}`, "_blank");
                                            }
                                        }
                                    }["ProcessedBatchesPage[<button>.onClick]"],
                                    className: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer",
                                    title: "View on Blockchain Trace Explorer",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "🔍"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 775,
                                            columnNumber: 317
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "Trace Explorer"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 775,
                                            columnNumber: 332
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 769,
                                    columnNumber: 324
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 754,
                            columnNumber: 662
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 752,
                    columnNumber: 369
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 752,
            columnNumber: 10
        }, this);
        $[12] = processed;
        $[13] = selectedBatchId;
        $[14] = t6;
    } else {
        t6 = $[14];
    }
    let t7;
    if ($[15] === Symbol.for("react.memo_cache_sentinel")) {
        t7 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
            className: "font-semibold text-gray-700 text-sm",
            children: "\u2705 Processed & Completed Batches"
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 784,
            columnNumber: 10
        }, this);
        $[15] = t7;
    } else {
        t7 = $[15];
    }
    let t8;
    if ($[16] !== processed.length) {
        t8 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-4 border-b border-gray-100 flex items-center justify-between",
            children: [
                t7,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "text-xs text-gray-400",
                    children: [
                        processed.length,
                        " batches"
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 791,
                    columnNumber: 94
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 791,
            columnNumber: 10
        }, this);
        $[16] = processed.length;
        $[17] = t8;
    } else {
        t8 = $[17];
    }
    let t9;
    if ($[18] !== onRefresh || $[19] !== processed || $[20] !== user) {
        t9 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BatchTable, {
            batches: processed,
            user: user,
            emptyMessage: "No processed batches yet. Batches will appear here after quality testing.",
            onRefresh: onRefresh
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 799,
            columnNumber: 10
        }, this);
        $[18] = onRefresh;
        $[19] = processed;
        $[20] = user;
        $[21] = t9;
    } else {
        t9 = $[21];
    }
    let t10;
    if ($[22] !== t8 || $[23] !== t9) {
        t10 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden",
            children: [
                t8,
                t9
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 809,
            columnNumber: 11
        }, this);
        $[22] = t8;
        $[23] = t9;
        $[24] = t10;
    } else {
        t10 = $[24];
    }
    let t11;
    if ($[25] !== bottlingModalBatch) {
        t11 = bottlingModalBatch && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BottlingStudioModal, {
            batch: bottlingModalBatch,
            onClose: {
                "ProcessedBatchesPage[<BottlingStudioModal>.onClose]": ()=>setBottlingModalBatch(null)
            }["ProcessedBatchesPage[<BottlingStudioModal>.onClose]"]
        }, void 0, false, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 818,
            columnNumber: 33
        }, this);
        $[25] = bottlingModalBatch;
        $[26] = t11;
    } else {
        t11 = $[26];
    }
    let t12;
    if ($[27] !== t10 || $[28] !== t11 || $[29] !== t6) {
        t12 = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "space-y-6",
            children: [
                t6,
                t10,
                t11
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 828,
            columnNumber: 11
        }, this);
        $[27] = t10;
        $[28] = t11;
        $[29] = t6;
        $[30] = t12;
    } else {
        t12 = $[30];
    }
    return t12;
}
_s4(ProcessedBatchesPage, "ZkpoYc6+RhRuzYjXGZE16xgXZNE=");
_c4 = ProcessedBatchesPage;
// ── Retail Inventory / POS Page ──
function _ProcessedBatchesPageProcessedMap(b_1) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
        value: b_1.batchId,
        children: [
            b_1.batchId,
            " — ",
            b_1.honeyType || "Honey",
            " (",
            b_1.quantityKg || (b_1.quantity ? b_1.quantity.toString() : "0"),
            " KG) • ",
            b_1.location || "Origin"
        ]
    }, b_1.id || b_1.batchId, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 841,
        columnNumber: 10
    }, this);
}
function RetailInventoryPage({ batches, user, onRefresh }) {
    _s5();
    const storeBatches = batches.filter((b)=>isOwner(b, user.id) && !isPendingForUser(b, user.id));
    const [selectedBatchId, setSelectedBatchId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(storeBatches[0]?.batchId || "");
    const [buyerName, setBuyerName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [billNumber, setBillNumber] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [storeLocation, setStoreLocation] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RetailInventoryPage.useEffect": ()=>{
            if ((!selectedBatchId || !storeBatches.some({
                "RetailInventoryPage.useEffect": (b_0)=>b_0.batchId === selectedBatchId
            }["RetailInventoryPage.useEffect"])) && storeBatches.length > 0) {
                setSelectedBatchId(storeBatches[0].batchId);
            }
        }
    }["RetailInventoryPage.useEffect"], [
        storeBatches,
        selectedBatchId
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "card bg-white p-6 border border-green-200 shadow-sm",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        className: "text-lg font-bold text-gray-800 mb-1",
                        children: "🏪 Retail Point of Sale & Consumer Billing"
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 865,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-gray-500 text-xs mb-4",
                        children: "Record the final consumer purchase. This action records the customer invoice and permanently locks the batch on the blockchain ledger."
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 866,
                        columnNumber: 9
                    }, this),
                    storeBatches.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-4 bg-green-50/60 border border-green-200 rounded-xl text-center",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "text-xs text-green-800 font-medium",
                            children: "No inventory ready for final sale. Batches transferred to your store will appear here."
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 871,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 870,
                        columnNumber: 38
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "space-y-4",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        className: "block text-xs font-semibold text-gray-700 mb-1",
                                        children: "🍯 Select Honey Batch from Stock"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 876,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "relative",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                value: selectedBatchId,
                                                onChange: (e)=>setSelectedBatchId(e.target.value),
                                                className: "w-full bg-green-50/30 border border-green-200 text-gray-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-green-400 appearance-none pr-10",
                                                children: storeBatches.map((b_1)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                        value: b_1.batchId,
                                                        children: [
                                                            b_1.batchId,
                                                            " — ",
                                                            b_1.honeyType || "Honey",
                                                            " (",
                                                            b_1.quantity,
                                                            " KG)"
                                                        ]
                                                    }, b_1.id || b_1.batchId, true, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 879,
                                                        columnNumber: 44
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 878,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-green-800",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                    className: "fill-current h-4 w-4",
                                                    xmlns: "http://www.w3.org/2000/svg",
                                                    viewBox: "0 0 20 20",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                                        d: "M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 885,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 884,
                                                    columnNumber: 19
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 883,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 877,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 875,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "block text-xs font-semibold text-gray-700 mb-1",
                                                children: "👤 Buyer / Customer Name"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 893,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "text",
                                                placeholder: "e.g. Mrs. Sunita Sharma",
                                                value: buyerName,
                                                onChange: (e_0)=>setBuyerName(e_0.target.value),
                                                className: "border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400 min-w-0"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 894,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 892,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                className: "block text-xs font-semibold text-gray-700 mb-1",
                                                children: "🧾 Consumer Bill / Invoice Number"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 898,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "text",
                                                placeholder: "e.g. INV-2026-98765",
                                                value: billNumber,
                                                onChange: (e_1)=>setBillNumber(e_1.target.value),
                                                className: "border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400 min-w-0"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 899,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 897,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 891,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                        className: "block text-xs font-semibold text-gray-700 mb-1",
                                        children: "📍 Store / Counter Location (Optional)"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 904,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        placeholder: "e.g. Khadi India Emporium, CP, New Delhi",
                                        value: storeLocation,
                                        onChange: (e_2)=>setStoreLocation(e_2.target.value),
                                        className: "border border-gray-200 rounded-xl px-4 py-2.5 w-full text-sm focus:outline-none focus:border-green-400"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 905,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 903,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                disabled: busy,
                                onClick: async ()=>{
                                    if (!selectedBatchId || !billNumber) return alert("Please select a batch and enter bill number");
                                    setBusy(true);
                                    try {
                                        const { getContractWithSigner } = await __turbopack_context__.A("[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript, async loader)");
                                        const { ethers } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
                                        const contract = await getContractWithSigner();
                                        const exists = await contract.doesBatchExist(selectedBatchId);
                                        if (!exists) {
                                            alert(`❌ Batch "${selectedBatchId}" not found on blockchain!`);
                                            setBusy(false);
                                            return;
                                        }
                                        const batch = await contract.getBatch(selectedBatchId);
                                        const signerAddress = await (await new ethers.BrowserProvider(window.ethereum)).getSigner().then((s)=>s.getAddress());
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
                                        if (Number(status) !== 5) {
                                            // 5 is Retail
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
                                                headers: {
                                                    "Content-Type": "application/json"
                                                },
                                                body: JSON.stringify({
                                                    billHash,
                                                    billNumber,
                                                    buyerName: buyerName.trim() || "Retail Consumer",
                                                    location: storeLocation.trim() || user.name || "Khadi India Store",
                                                    txHash: tx.hash
                                                })
                                            });
                                        } catch (e_3) {
                                            console.error("Failed to sync completion to backend database", e_3);
                                        }
                                        alert("🎉 Consumer sale finalized on Blockchain. Batch is now permanently locked.");
                                        setBillNumber("");
                                        setBuyerName("");
                                        setStoreLocation("");
                                        onRefresh();
                                    } catch (err) {
                                        console.error(err);
                                        if (err.message?.includes("AccessControlUnauthorizedAccount")) {
                                            alert("❌ Your MetaMask wallet does not have the 'Retailer' role on the smart contract.");
                                        } else if (err.message?.includes("InvalidTransition")) {
                                            alert("❌ Batch cannot be locked because it was transferred with the wrong stage (e.g. Processing instead of Retail).");
                                        } else {
                                            alert("Failed to finalize: " + (err.reason || err.message));
                                        }
                                    } finally{
                                        setBusy(false);
                                    }
                                },
                                className: "bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 px-6 rounded-xl w-full text-sm transition-colors shadow-sm disabled:opacity-50",
                                children: busy ? "Finalizing on Blockchain..." : "🔒 Finalize Sale on Blockchain"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 908,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 874,
                        columnNumber: 20
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 864,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-4 border-b border-gray-100",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                            className: "font-semibold text-gray-700 text-sm",
                            children: "📦 Current Store Inventory"
                        }, void 0, false, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 993,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 992,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BatchTable, {
                        batches: batches,
                        user: user,
                        emptyMessage: "No inventory yet. Batches will appear here when they are transferred to your store.",
                        onRefresh: onRefresh
                    }, void 0, false, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 995,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 991,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 863,
        columnNumber: 10
    }, this);
}
_s5(RetailInventoryPage, "YLF0QmlgJtmkM8ImzUemedni67w=");
_c5 = RetailInventoryPage;
// ── Generic Filtered List Page ──
function FilteredListPage({ title, icon, description, batches, user, filterFn, emptyMessage, showActions = true, onRefresh }) {
    _s6();
    const [searchTerm, setSearchTerm] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [activeFilter, setActiveFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("ALL");
    const [showIntakeModal, setShowIntakeModal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [modalBatchId, setModalBatchId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [modalTemp, setModalTemp] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("38.5");
    const [modalFilter, setModalFilter] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("Standard (100 micron)");
    const [modalNotes, setModalNotes] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [modalSubmitting, setModalSubmitting] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [modalSuccess, setModalSuccess] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const baseBatches = filterFn ? batches.filter(filterFn) : batches;
    // Search & Category Filter
    const filtered = baseBatches.filter((b)=>{
        const q = searchTerm.toLowerCase().trim();
        const matchesSearch = !q || b.batchId?.toLowerCase().includes(q) || b.honeyType?.toLowerCase().includes(q) || b.location?.toLowerCase().includes(q) || b.beekeeper?.name?.toLowerCase().includes(q) || b.hive?.hiveCode?.toLowerCase().includes(q);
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
    const totalVolume = baseBatches.reduce((acc, b_0)=>acc + Number(b_0.quantityKg || (b_0.quantity ? b_0.quantity.toString() : 0) || 0), 0);
    const pendingActionsCount = baseBatches.filter((b_1)=>{
        const events_0 = b_1.events || [];
        return events_0[events_0.length - 1]?.stage === "PENDING_TRANSFER";
    }).length;
    const handleModalSubmit = async (e)=>{
        e.preventDefault();
        setModalSubmitting(true);
        try {
            await new Promise((resolve)=>setTimeout(resolve, 600));
            setModalSuccess(true);
            setTimeout(()=>{
                setModalSuccess(false);
                setShowIntakeModal(false);
                setModalBatchId("");
                setModalNotes("");
                onRefresh();
            }, 1200);
        } catch (err) {
            console.error(err);
        } finally{
            setModalSubmitting(false);
        }
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "space-y-6",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2 mb-1",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-2xl",
                                        children: icon
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1077,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                        className: "text-2xl font-bold text-gray-900 tracking-tight",
                                        children: title
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1078,
                                        columnNumber: 13
                                    }, this),
                                    user.role === "PROCESSOR" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300",
                                        children: "Facility Unit #1"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1079,
                                        columnNumber: 43
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1076,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-sm text-gray-500",
                                children: description
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1083,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1075,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-2 shrink-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: onRefresh,
                                className: "inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-xl shadow-2xs transition-colors cursor-pointer",
                                title: "Refresh from Blockchain Ledger",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "🔄"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1088,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Refresh"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1089,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1087,
                                columnNumber: 11
                            }, this),
                            user.role === "PROCESSOR" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>{
                                    if (filtered[0]) setModalBatchId(filtered[0].batchId);
                                    setShowIntakeModal(true);
                                },
                                className: "inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl shadow-xs hover:shadow-md border border-amber-600/30 transition-all active:scale-[0.98] cursor-pointer",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "⚙️"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1096,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Log Processing Step"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1097,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1092,
                                columnNumber: 41
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1086,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1074,
                columnNumber: 7
            }, this),
            user.role === "PROCESSOR" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-500/10 via-amber-100/30 to-amber-50/60 p-4 sm:p-5 shadow-xs",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col md:flex-row md:items-center justify-between gap-4",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-start sm:items-center gap-3.5",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs text-xl",
                                children: "🏭"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1106,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                className: "text-sm font-bold text-gray-900",
                                                children: "Standard Operating Protocol • Honey Processing"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1111,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300",
                                                children: "KVIC & FSSAI Compliant"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1112,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1110,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-gray-600",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-amber-700 font-semibold",
                                                        children: "🌡️ Heating Limit:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 1118,
                                                        columnNumber: 21
                                                    }, this),
                                                    " < 45°C (Protects Diastase Activity)"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1117,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-amber-700 font-semibold",
                                                        children: "🔬 Micro-Filtration:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 1121,
                                                        columnNumber: 21
                                                    }, this),
                                                    " 100µm standard stainless"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1120,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "flex items-center gap-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "text-amber-700 font-semibold",
                                                        children: "⛓️ Chain of Custody:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 1124,
                                                        columnNumber: 21
                                                    }, this),
                                                    " Automated on-chain signing"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1123,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1116,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1109,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1105,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 1104,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1103,
                columnNumber: 37
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between mb-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-semibold uppercase tracking-wider text-gray-400",
                                        children: "Total Batches"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1136,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center text-sm",
                                        children: "📦"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1137,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1135,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-2xl font-bold text-gray-900",
                                children: baseBatches.length
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1141,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[11px] text-gray-500 mt-1",
                                children: "Batches registered in custody"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1142,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1134,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between mb-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-semibold uppercase tracking-wider text-gray-400",
                                        children: "Total Volume"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1147,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center text-sm",
                                        children: "⚖️"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1148,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1146,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-2xl font-bold text-blue-900",
                                children: [
                                    totalVolume.toFixed(1),
                                    " KG"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1152,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[11px] text-gray-500 mt-1",
                                children: "Raw weight across inventory"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1153,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1145,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between mb-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-semibold uppercase tracking-wider text-gray-400",
                                        children: "Pending Sign-offs"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1158,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `w-8 h-8 rounded-lg flex items-center justify-center text-sm ${pendingActionsCount > 0 ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-500"}`,
                                        children: "⚡"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1159,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1157,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-baseline gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                        className: "text-2xl font-bold text-amber-700",
                                        children: pendingActionsCount
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1164,
                                        columnNumber: 13
                                    }, this),
                                    pendingActionsCount > 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-900 animate-pulse",
                                        children: "Action Required"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1165,
                                        columnNumber: 41
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1163,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[11px] text-gray-500 mt-1",
                                children: "Awaiting custody confirmation"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1169,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1156,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center justify-between mb-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-xs font-semibold uppercase tracking-wider text-gray-400",
                                        children: "Ledger Security"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1174,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm",
                                        children: "🛡️"
                                    }, void 0, false, {
                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                        lineNumber: 1175,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1173,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-2xl font-bold text-emerald-800",
                                children: "100% On-Chain"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1179,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[11px] text-gray-500 mt-1",
                                children: "Sepolia smart contract verified"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1180,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1172,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1133,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-xs",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "relative flex-1",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400",
                                children: "🔍"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1187,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                type: "text",
                                value: searchTerm,
                                onChange: (e_0)=>setSearchTerm(e_0.target.value),
                                placeholder: "Search by Batch ID, Flora, Hive Code, Beekeeper, or Location...",
                                className: "w-full pl-9 pr-4 py-2 text-xs font-medium text-gray-900 placeholder:text-gray-400 bg-gray-50/70 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1190,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1186,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-1.5 shrink-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setActiveFilter("ALL"),
                                className: `px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "ALL" ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-2xs border border-amber-600/30" : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"}`,
                                children: [
                                    "All (",
                                    baseBatches.length,
                                    ")"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1194,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setActiveFilter("PENDING"),
                                className: `px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "PENDING" ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-2xs border border-amber-700/30" : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"}`,
                                children: [
                                    "Pending Actions (",
                                    pendingActionsCount,
                                    ")"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1197,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                onClick: ()=>setActiveFilter("HIGH_VOLUME"),
                                className: `px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${activeFilter === "HIGH_VOLUME" ? "bg-gradient-to-r from-amber-500 to-yellow-600 text-white shadow-2xs border border-amber-600/30" : "text-gray-600 hover:bg-amber-50 hover:text-amber-900"}`,
                                children: "High Volume (≥5 KG)"
                            }, void 0, false, {
                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                lineNumber: 1200,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                        lineNumber: 1193,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1185,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-white rounded-2xl shadow-xs border border-gray-200/90 overflow-hidden",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(BatchTable, {
                    batches: filtered,
                    user: user,
                    emptyMessage: searchTerm ? `No batches matching "${searchTerm}". Try another search term.` : emptyMessage,
                    showActions: showActions,
                    onRefresh: onRefresh
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 1208,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1207,
                columnNumber: 7
            }, this),
            showIntakeModal && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "bg-white rounded-3xl border border-gray-200 shadow-2xl max-w-lg w-full p-6 animate-in fade-in zoom-in-95 duration-150",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center justify-between mb-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center text-lg",
                                            children: "⚙️"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1216,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                                    className: "text-base font-bold text-gray-900",
                                                    children: "Log Facility Processing Step"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1220,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    className: "text-xs text-gray-500",
                                                    children: "Record heating temperature and filtration specs."
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1221,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1219,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1215,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setShowIntakeModal(false),
                                    className: "text-gray-400 hover:text-gray-700 text-lg p-1 cursor-pointer",
                                    children: "✕"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1224,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 1214,
                            columnNumber: 13
                        }, this),
                        modalSuccess ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "p-8 text-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2 text-xl font-bold",
                                    children: "✓"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1230,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                    className: "text-sm font-bold text-gray-900",
                                    children: "Processing Step Logged!"
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1233,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-xs text-gray-500 mt-1",
                                    children: "Parameters anchored to batch processing audit trail."
                                }, void 0, false, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1234,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 1229,
                            columnNumber: 29
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleModalSubmit,
                            className: "space-y-4",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold text-gray-700 mb-1",
                                            children: "Batch Identifier"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1237,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "text",
                                            required: true,
                                            value: modalBatchId,
                                            onChange: (e_1)=>setModalBatchId(e_1.target.value),
                                            placeholder: "e.g. hive 333 or BATCH-001",
                                            className: "w-full px-3.5 py-2 text-xs font-mono font-medium border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1238,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1236,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-2 gap-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold text-gray-700 mb-1",
                                                    children: "Heating Temp (°C)"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1243,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "number",
                                                    step: "0.1",
                                                    required: true,
                                                    value: modalTemp,
                                                    onChange: (e_2)=>setModalTemp(e_2.target.value),
                                                    placeholder: "e.g. 38.5",
                                                    className: "w-full px-3.5 py-2 text-xs font-medium border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1244,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: `text-[10px] mt-1 block ${Number(modalTemp) > 45 ? "text-rose-600 font-bold" : "text-emerald-700"}`,
                                                    children: Number(modalTemp) > 45 ? "⚠️ Warning: >45°C damages enzymes" : "✓ Safe: <45°C keeps raw enzymes active"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1245,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1242,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    className: "block text-xs font-semibold text-gray-700 mb-1",
                                                    children: "Filtration Micron"
                                                }, void 0, false, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1251,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    value: modalFilter,
                                                    onChange: (e_3)=>setModalFilter(e_3.target.value),
                                                    className: "w-full px-3 py-2 text-xs font-medium border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "Standard (100 micron)",
                                                            children: "Standard (100 micron)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 1253,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "Fine (50 micron)",
                                                            children: "Fine (50 micron)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 1254,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "Coarse (400 micron)",
                                                            children: "Coarse (400 micron)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 1255,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "Raw Unfiltered Mesh",
                                                            children: "Raw Unfiltered Mesh"
                                                        }, void 0, false, {
                                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                            lineNumber: 1256,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                    lineNumber: 1252,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1250,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1241,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "block text-xs font-semibold text-gray-700 mb-1",
                                            children: "Processing Notes"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1262,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            rows: 2,
                                            value: modalNotes,
                                            onChange: (e_4)=>setModalNotes(e_4.target.value),
                                            placeholder: "Any observations, lot number, or tank assignment...",
                                            className: "w-full px-3.5 py-2 text-xs font-medium border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1263,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1261,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-end gap-2 pt-3 border-t border-gray-100",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setShowIntakeModal(false),
                                            className: "px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer",
                                            children: "Cancel"
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1267,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "submit",
                                            disabled: modalSubmitting,
                                            className: "inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 rounded-xl transition-all shadow-xs hover:shadow-md border border-amber-600/30 disabled:opacity-50 cursor-pointer",
                                            children: modalSubmitting ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin"
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 1272,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Logging..."
                                                    }, void 0, false, {
                                                        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                        lineNumber: 1273,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1271,
                                                columnNumber: 40
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                children: "Commit Step ✓"
                                            }, void 0, false, {
                                                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                                lineNumber: 1274,
                                                columnNumber: 29
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                            lineNumber: 1270,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                                    lineNumber: 1266,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                            lineNumber: 1235,
                            columnNumber: 24
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 1213,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1212,
                columnNumber: 27
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 1072,
        columnNumber: 10
    }, this);
}
_s6(FilteredListPage, "b6sbJclQ2KLJ8LpbmJocUzlpaPI=");
_c6 = FilteredListPage;
// ── MAIN PAGE ──
function isPendingForUser(b, userId) {
    const lastEvent = b.events?.[b.events.length - 1];
    return lastEvent?.stage === "PENDING_TRANSFER" && lastEvent.actorId === userId;
}
function isOwner(batch, userId) {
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
        const nonLabEvent = [
            ...events
        ].reverse().find((e)=>e.stage !== "QUALITY_TESTED" && e.stage !== "TEST_REQUESTED" && e.stage !== "LAB_TESTING");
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
function SupplyChainDashboard() {
    _s7();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const [batches, setBatches] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const slug = pathname.split("/").pop() || "feature";
    const fetchData = async ()=>{
        try {
            const data = await __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["honeyApi"].getBatches();
            setBatches(data || []);
        } catch (err) {
            console.error("Error fetching batches:", err);
        } finally{
            setLoading(false);
        }
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SupplyChainDashboard.useEffect": ()=>{
            if (user) fetchData();
        }
    }["SupplyChainDashboard.useEffect"], [
        user
    ]);
    const refresh = ()=>{
        setLoading(true);
        fetchData();
    };
    if (!user) return null;
    if (loading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "p-12 text-center text-gray-500",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "animate-spin h-7 w-7 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3"
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 1344,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-xs",
                    children: "Syncing with Blockchain Ledger..."
                }, void 0, false, {
                    fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                    lineNumber: 1345,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
            lineNumber: 1343,
            columnNumber: 12
        }, this);
    }
    // ── PROCESSOR TABS ──
    if (user.role === "PROCESSOR") {
        if (slug === "incoming") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Incoming Raw Honey",
                icon: "📦",
                description: "Batches received from beekeepers awaiting processing.",
                batches: batches,
                user: user,
                filterFn: (b)=>isPendingForUser(b, user.id),
                emptyMessage: "No incoming raw honey batches at this time.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1352,
                columnNumber: 14
            }, this);
        }
        if (slug === "processing") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Processing Queue",
                icon: "🏭",
                description: "Batches currently being processed in your facility.",
                batches: batches,
                user: user,
                filterFn: (b_0)=>b_0.status === "PROCESSING" && isOwner(b_0, user.id) && !isPendingForUser(b_0, user.id),
                emptyMessage: "No batches in the processing queue currently.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1355,
                columnNumber: 14
            }, this);
        }
        if (slug === "processed") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ProcessedBatchesPage, {
                batches: batches,
                user: user,
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1358,
                columnNumber: 14
            }, this);
        }
    }
    // ── LAB TABS ──
    if (user.role === "LAB") {
        if (slug === "pending") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$app$2f$dashboard$2f$supply$2d$chain$2f$LabTestingPage$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["LabTestingPage"], {
                batches: batches,
                user: user,
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1365,
                columnNumber: 14
            }, this);
        }
        if (slug === "results") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Test Results",
                icon: "📋",
                description: "Completed quality test reports.",
                batches: batches,
                user: user,
                filterFn: (b_1)=>(b_1.status === "QUALITY_TESTED" || b_1.status === "TESTED") && b_1.events?.some((e)=>e.stage === "TEST_REQUESTED" && e.actorId === user.id),
                emptyMessage: "No test results available yet.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1368,
                columnNumber: 14
            }, this);
        }
        if (slug === "certificates") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Quality Certificates",
                icon: "🎓",
                description: "Blockchain-verified quality certificates issued for tested batches.",
                batches: batches,
                user: user,
                filterFn: (b_2)=>[
                        "TESTED",
                        "DISTRIBUTED",
                        "RETAIL",
                        "COMPLETED"
                    ].includes(b_2.status),
                emptyMessage: "No certificates issued yet.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1371,
                columnNumber: 14
            }, this);
        }
    }
    // ── DISTRIBUTOR TABS ──
    if (user.role === "DISTRIBUTOR") {
        if (slug === "incoming") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Incoming Shipments",
                icon: "📦",
                description: "Batches transferred from processing plants awaiting your acceptance.",
                batches: batches,
                user: user,
                filterFn: (b_3)=>isPendingForUser(b_3, user.id),
                emptyMessage: "No incoming shipments at this time.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1378,
                columnNumber: 14
            }, this);
        }
        if (slug === "warehouse") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Warehouse Stock",
                icon: "🏢",
                description: "Batches physically stored in your distribution center ready for dispatch.",
                batches: batches,
                user: user,
                filterFn: (b_4)=>b_4.status === "DISTRIBUTED" && isOwner(b_4, user.id) && !isPendingForUser(b_4, user.id),
                emptyMessage: "Warehouse is empty. Accept incoming shipments to add stock.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1381,
                columnNumber: 14
            }, this);
        }
        if (slug === "transit") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "In Transit",
                icon: "🚚",
                description: "Shipments dispatched to retailers currently on the road awaiting their receipt.",
                batches: batches,
                user: user,
                filterFn: (b_5)=>{
                    const events = b_5.events || [];
                    if (events.length < 2) return false;
                    const lastEvent = events[events.length - 1];
                    const prevEvent = events[events.length - 2];
                    return lastEvent.stage === "PENDING_TRANSFER" && prevEvent.actorId === user.id;
                },
                emptyMessage: "No shipments currently in transit to retailers.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1384,
                columnNumber: 14
            }, this);
        }
        if (slug === "dispatch") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Dispatch History",
                icon: "📤",
                description: "Batches successfully delivered and received by retailers.",
                batches: batches,
                user: user,
                filterFn: (b_6)=>(b_6.status === "RETAIL" || b_6.status === "COMPLETED") && b_6.events?.some((e_0)=>e_0.actorId === user.id),
                emptyMessage: "No completed dispatches yet.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1393,
                columnNumber: 14
            }, this);
        }
    }
    // ── WHOLESALER TABS ──
    if (user.role === "WHOLESALER") {
        if (slug === "purchases") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Incoming Purchases",
                icon: "🛒",
                description: "Purchased batches awaiting receipt.",
                batches: batches,
                user: user,
                filterFn: (b_7)=>isPendingForUser(b_7, user.id),
                emptyMessage: "No incoming purchases yet.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1400,
                columnNumber: 14
            }, this);
        }
        if (slug === "inventory") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Inventory",
                icon: "📦",
                description: "Batches currently in your stock.",
                batches: batches,
                user: user,
                filterFn: (b_8)=>![
                        "COMPLETED"
                    ].includes(b_8.status) && isOwner(b_8, user.id) && !isPendingForUser(b_8, user.id),
                emptyMessage: "Inventory is empty.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1403,
                columnNumber: 14
            }, this);
        }
        if (slug === "transfers") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Retailer Transfers",
                icon: "🔄",
                description: "Batches transferred to retailers.",
                batches: batches,
                user: user,
                filterFn: (b_9)=>[
                        "RETAIL",
                        "COMPLETED"
                    ].includes(b_9.status) && b_9.events?.some((e_1)=>e_1.actorId === user.id),
                emptyMessage: "No transfers to retailers yet.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1406,
                columnNumber: 14
            }, this);
        }
    }
    // ── RETAILER TABS ──
    if (user.role === "RETAILER") {
        if (slug === "received") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Incoming Shipments",
                icon: "🏪",
                description: "Batches shipped to your store from distributors awaiting acceptance.",
                batches: batches,
                user: user,
                filterFn: (b_10)=>isPendingForUser(b_10, user.id),
                emptyMessage: "No incoming shipments awaiting receipt.",
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1413,
                columnNumber: 14
            }, this);
        }
        if (slug === "inventory") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(RetailInventoryPage, {
                batches: batches,
                user: user,
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1416,
                columnNumber: 14
            }, this);
        }
        if (slug === "sold") {
            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
                title: "Products Sold",
                icon: "💰",
                description: "Batches that have been finalized and sold to consumers. These are permanently locked on the blockchain.",
                batches: batches,
                user: user,
                filterFn: (b_11)=>b_11.status === "COMPLETED" && isOwner(b_11, user.id),
                emptyMessage: "No products finalized as sold yet.",
                showActions: false,
                onRefresh: refresh
            }, void 0, false, {
                fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
                lineNumber: 1419,
                columnNumber: 14
            }, this);
        }
    }
    // ── Fallback for any unmapped slug ──
    const title = slug.charAt(0).toUpperCase() + slug.slice(1);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilteredListPage, {
        title: `${title} Module`,
        icon: "📋",
        description: `Manage your ${title.toLowerCase()} operations and blockchain records.`,
        batches: batches,
        user: user,
        emptyMessage: "No data available for this module yet.",
        onRefresh: refresh
    }, void 0, false, {
        fileName: "[project]/apps/web/app/dashboard/supply-chain/[...slug]/page.tsx",
        lineNumber: 1425,
        columnNumber: 10
    }, this);
}
_s7(SupplyChainDashboard, "m2emToxNMiDElLzVTCOstphJF5w=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$hooks$2f$useAuth$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"]
    ];
});
_c7 = SupplyChainDashboard;
var _c, _c1, _c2, _c3, _c4, _c5, _c6, _c7;
__turbopack_context__.k.register(_c, "TransferButton");
__turbopack_context__.k.register(_c1, "AcceptRejectButtons");
__turbopack_context__.k.register(_c2, "BottlingStudioModal");
__turbopack_context__.k.register(_c3, "BatchTable");
__turbopack_context__.k.register(_c4, "ProcessedBatchesPage");
__turbopack_context__.k.register(_c5, "RetailInventoryPage");
__turbopack_context__.k.register(_c6, "FilteredListPage");
__turbopack_context__.k.register(_c7, "SupplyChainDashboard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/apps/web/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "fetchApi",
    ()=>fetchApi,
    "honeyApi",
    ()=>honeyApi
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
const API_BASE = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_URL || "/api";
async function fetchApi(endpoint, options) {
    const url = `${API_BASE}${endpoint}`;
    try {
        const res = await fetch(url, {
            cache: 'no-store',
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options?.headers || {}
            }
        });
        if (!res.ok) {
            let errorMessage = `API Error: ${res.status} ${res.statusText}`;
            try {
                const errorData = await res.json();
                if (errorData.error) errorMessage = errorData.error;
            } catch (e) {}
            throw new Error(errorMessage);
        }
        return await res.json();
    } catch (err) {
        console.warn(`API call to ${endpoint} failed, checking fallback:`, err.message);
        throw err;
    }
}
const honeyApi = {
    getStatus: ()=>fetchApi("/status"),
    getClusters: ()=>fetchApi("/clusters"),
    getHives: ()=>fetchApi("/hives"),
    getHive: (id)=>fetchApi(`/hives/${id}`),
    deleteHive: (id)=>fetchApi(`/hives/${id}`, {
            method: "DELETE"
        }),
    createHive: (data)=>fetchApi("/hives", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    postReading: (data)=>fetchApi("/iot/readings", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    getBatches: ()=>fetchApi(`/batches?t=${Date.now()}`),
    getBatch: (id)=>fetchApi(`/batches/${id}`),
    createBatch: (data)=>fetchApi("/batches", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    transferBatch: (id, data)=>fetchApi(`/batches/${id}/transfer`, {
            method: "POST",
            body: JSON.stringify(data)
        }),
    tamperBatch: (id, action = "tamper")=>fetchApi(`/batches/${id}/tamper`, {
            method: "POST",
            body: JSON.stringify({
                action
            })
        }),
    recallBatch: (id, data)=>fetchApi(`/batches/${id}/recall`, {
            method: "POST",
            body: JSON.stringify(data)
        }),
    submitQualityTest: (data)=>fetchApi("/quality/submit", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    getHiveAI: (id, params)=>{
        const qs = params ? "?" + new URLSearchParams(params).toString() : "";
        return fetchApi(`/ai/hive/${id}${qs}`);
    },
    simulateHiveAI: (id, data)=>fetchApi(`/ai/hive/${id}`, {
            method: "POST",
            body: JSON.stringify(data)
        }),
    analyzeReport: (data)=>fetchApi("/ai/analyze-report", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    chatAI: (data)=>fetchApi("/ai/chat", {
            method: "POST",
            body: JSON.stringify(data)
        }),
    getChatSessions: ()=>fetchApi("/ai/chat/sessions"),
    createChatSession: (data)=>fetchApi("/ai/chat/sessions", {
            method: "POST",
            body: JSON.stringify(data || {})
        }),
    getSessionMessages: (sessionId)=>fetchApi(`/ai/chat/sessions/${sessionId}`),
    renameChatSession: (sessionId, title)=>fetchApi(`/ai/chat/sessions/${sessionId}`, {
            method: "PATCH",
            body: JSON.stringify({
                title
            })
        }),
    deleteChatSession: (sessionId)=>fetchApi(`/ai/chat/sessions/${sessionId}`, {
            method: "DELETE"
        }),
    getChatHistory: ()=>fetchApi("/ai/chat/history"),
    clearChatHistory: ()=>fetchApi("/ai/chat/history", {
            method: "DELETE"
        }),
    verifyBatch: (batchId)=>fetchApi(`/verify/${batchId}`),
    getBlockchainStatus: ()=>fetchApi("/blockchain/status"),
    getUsers: (params)=>{
        if (!params) return fetchApi("/users");
        const query = new URLSearchParams();
        if (params.role) query.set("role", params.role);
        if (params.roles) query.set("roles", params.roles);
        const qs = query.toString();
        return fetchApi(qs ? `/users?${qs}` : "/users");
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_1jv2j5q._.js.map