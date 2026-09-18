(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/apps/web/lib/blockchain.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "computeMetadataHash",
    ()=>computeMetadataHash,
    "doesBatchExistOnChain",
    ()=>doesBatchExistOnChain,
    "getAdminContract",
    ()=>getAdminContract,
    "getContract",
    ()=>getContract,
    "getContractWithSigner",
    ()=>getContractWithSigner,
    "getOnChainBatch",
    ()=>getOnChainBatch,
    "getOnChainHistory",
    ()=>getOnChainHistory,
    "getOnChainPackagingInfo",
    ()=>getOnChainPackagingInfo,
    "getProvider",
    ()=>getProvider,
    "isBlockchainReachable",
    ()=>isBlockchainReachable,
    "isJarConsumedOnChain",
    ()=>isJarConsumedOnChain,
    "verifyBatchCreationTransaction",
    ()=>verifyBatchCreationTransaction,
    "verifyBatchHash",
    ()=>verifyBatchHash,
    "verifyJarUnitOnChain",
    ()=>verifyJarUnitOnChain
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/apps/web/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
/**
 * Honey Chain — Server-Side Blockchain Utilities
 * Reads from the deployed HoneyChain smart contract on Sepolia via ethers.js.
 *
 * Used by API routes (server-side only) to verify batch integrity and
 * fetch on-chain data for the consumer QR verification page.
 */ var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$providers$2f$provider$2d$jsonrpc$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/providers/provider-jsonrpc.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/contract/contract.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/address/address.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$crypto$2f$keccak$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/crypto/keccak.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$utils$2f$utf8$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/node_modules/ethers/lib.esm/utils/utf8.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/apps/web/lib/contracts.ts [app-client] (ecmascript)");
;
;
// Server-side read-only provider (no wallet needed)
let _provider = null;
let _contract = null;
function getProvider() {
    if (!_provider) {
        _provider = new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$providers$2f$provider$2d$jsonrpc$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["JsonRpcProvider"](__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NETWORK_CONFIG"].rpcUrl);
    }
    return _provider;
}
function getContract() {
    if (!_contract) {
        const provider = getProvider();
        _contract = new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Contract"](__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"], __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HONEY_CHAIN_ABI"], provider);
    }
    return _contract;
}
function getAdminContract() {
    const adminKey = __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.ADMIN_PRIVATE_KEY;
    if (!adminKey) throw new Error("ADMIN_PRIVATE_KEY missing in environment variables");
    const provider = getProvider();
    const { Wallet } = __turbopack_context__.r("[project]/apps/web/node_modules/ethers/lib.commonjs/index.js [app-client] (ecmascript)");
    const wallet = new Wallet(adminKey, provider);
    return new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Contract"](__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"], __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HONEY_CHAIN_ABI"], wallet);
}
async function getContractWithSigner() {
    if (("TURBOPACK compile-time value", "object") !== "undefined" && window.ethereum) {
        await window.ethereum.request({
            method: "eth_requestAccounts"
        });
        const { BrowserProvider } = await __turbopack_context__.A("[project]/apps/web/node_modules/ethers/lib.esm/index.js [app-client] (ecmascript, async loader)");
        const browserProvider = new BrowserProvider(window.ethereum);
        const signer = await browserProvider.getSigner();
        return new __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$contract$2f$contract$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Contract"](__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"], __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["HONEY_CHAIN_ABI"], signer);
    }
    throw new Error("No crypto wallet found. Please connect MetaMask.");
}
async function doesBatchExistOnChain(batchId) {
    try {
        const contract = getContract();
        return await contract.doesBatchExist(batchId);
    } catch (error) {
        console.error("[Blockchain] doesBatchExist error:", error);
        return false;
    }
}
async function getOnChainBatch(batchId) {
    try {
        const contract = getContract();
        const exists = await contract.doesBatchExist(batchId);
        if (!exists) return null;
        const result = await contract.getBatch(batchId);
        return {
            batchId: result[0],
            beekeeper: result[1],
            quantity: Number(result[2]),
            harvestTimestamp: Number(result[3]),
            metadataHash: result[4],
            currentOwner: result[5],
            status: Number(result[6]),
            qualityReportHash: result[7],
            qualityPassed: result[8],
            createdAt: Number(result[9])
        };
    } catch (error) {
        console.error("[Blockchain] getBatch error:", error);
        return null;
    }
}
async function getOnChainHistory(batchId) {
    try {
        const contract = getContract();
        const exists = await contract.doesBatchExist(batchId);
        if (!exists) return [];
        const events = await contract.getBatchHistory(batchId);
        return events.map((e)=>({
                stage: Number(e.stage),
                actor: e.actor,
                timestamp: Number(e.timestamp),
                dataHash: e.dataHash
            }));
    } catch (error) {
        console.error("[Blockchain] getBatchHistory error:", error);
        return [];
    }
}
async function verifyBatchHash(batchId, currentDataHash) {
    try {
        const contract = getContract();
        const exists = await contract.doesBatchExist(batchId);
        if (!exists) {
            return {
                verified: false,
                onChainHash: "0x" + "0".repeat(64)
            };
        }
        const [verified, onChainHash] = await contract.verifyBatch(batchId, currentDataHash);
        return {
            verified,
            onChainHash
        };
    } catch (error) {
        console.error("[Blockchain] verifyBatch error:", error);
        return {
            verified: false,
            onChainHash: "0x" + "0".repeat(64)
        };
    }
}
async function verifyBatchCreationTransaction(input) {
    try {
        if (!/^0x[0-9a-fA-F]{64}$/.test(input.txHash) || !/^0x[0-9a-fA-F]{64}$/.test(input.metadataHash)) {
            return {
                verified: false,
                reason: "Transaction or metadata hash has an invalid format."
            };
        }
        const provider = getProvider();
        const receipt = await provider.getTransactionReceipt(input.txHash);
        if (!receipt) return {
            verified: false,
            reason: "Transaction is not mined yet."
        };
        if (receipt.status !== 1) return {
            verified: false,
            reason: "Transaction reverted."
        };
        if (!receipt.to || (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(receipt.to) !== (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"])) {
            return {
                verified: false,
                reason: "Transaction was not sent to HoneyChain."
            };
        }
        const contract = getContract();
        for (const log of receipt.logs){
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(log.address) !== (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(__TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$lib$2f$contracts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["CONTRACT_ADDRESS"])) continue;
            try {
                const parsed = contract.interface.parseLog(log);
                if (parsed?.name === "BatchCreated" && parsed.args.batchId === input.batchId && String(parsed.args.metadataHash).toLowerCase() === input.metadataHash.toLowerCase() && (!input.expectedBeekeeper || (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(parsed.args.beekeeper) === (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$address$2f$address$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAddress"])(input.expectedBeekeeper))) {
                    return {
                        verified: true
                    };
                }
            } catch  {
            // A different event emitted by the same contract; keep checking.
            }
        }
        return {
            verified: false,
            reason: "BatchCreated event does not match the submitted batch."
        };
    } catch (error) {
        console.error("[Blockchain] batch transaction verification failed", error);
        return {
            verified: false,
            reason: "Unable to verify transaction against the configured RPC."
        };
    }
}
function computeMetadataHash(data) {
    const version = data.hashVersion ?? 1;
    const hiveField = Array.isArray(data.hiveCode) && version >= 2 ? [
        ...data.hiveCode
    ].sort() : data.hiveCode;
    const payload = JSON.stringify({
        batchId: data.batchId,
        hive: hiveField,
        type: data.honeyType,
        quantity: data.quantity
    });
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$crypto$2f$keccak$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["keccak256"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$apps$2f$web$2f$node_modules$2f$ethers$2f$lib$2e$esm$2f$utils$2f$utf8$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toUtf8Bytes"])(payload));
}
async function isBlockchainReachable() {
    try {
        const provider = getProvider();
        const blockNumber = await provider.getBlockNumber();
        return blockNumber > 0;
    } catch  {
        return false;
    }
}
async function getOnChainPackagingInfo(batchId) {
    try {
        const contract = getContract();
        const exists = await contract.doesBatchExist(batchId);
        if (!exists) return null;
        const result = await contract.getPackagingInfo(batchId);
        return {
            totalUnits: Number(result[0]),
            unitWeightGrams: Number(result[1]),
            merkleRoot: result[2],
            packagingDataHash: result[3],
            packagingTimestamp: Number(result[4]),
            processor: result[5],
            isPackaged: Boolean(result[6])
        };
    } catch (error) {
        console.error("[Blockchain] getPackagingInfo error:", error);
        return null;
    }
}
async function verifyJarUnitOnChain(batchId, jarSerial, unitWeightGrams, merkleProof) {
    try {
        const contract = getContract();
        return await contract.verifyJarUnit(batchId, jarSerial, unitWeightGrams, merkleProof);
    } catch (error) {
        console.error("[Blockchain] verifyJarUnit error:", error);
        return false;
    }
}
async function isJarConsumedOnChain(batchId, jarSerial) {
    try {
        const contract = getContract();
        return await contract.isJarConsumed(batchId, jarSerial);
    } catch (error) {
        console.error("[Blockchain] isJarConsumed error:", error);
        return false;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=apps_web_lib_blockchain_ts_0c434kh._.js.map