/**
 * Honey Chain — Server-Side Blockchain Utilities
 * Reads from the deployed HoneyChain smart contract on Sepolia via ethers.js.
 *
 * Used by API routes (server-side only) to verify batch integrity and
 * fetch on-chain data for the consumer QR verification page.
 */

import { JsonRpcProvider, Contract, getAddress, keccak256, toUtf8Bytes, Interface } from "ethers";
import { HONEY_CHAIN_ABI, CONTRACT_ADDRESS, NETWORK_CONFIG } from "./contracts";

// Server-side read-only provider (no wallet needed)
let _provider: JsonRpcProvider | null = null;
let _contract: Contract | null = null;

export function getProvider(): JsonRpcProvider {
  if (!_provider) {
    _provider = new JsonRpcProvider(NETWORK_CONFIG.rpcUrl);
  }
  return _provider;
}

export function getContract(): Contract {
  if (!_contract) {
    const provider = getProvider();
    _contract = new Contract(CONTRACT_ADDRESS, HONEY_CHAIN_ABI, provider);
  }
  return _contract;
}

export function getAdminContract(): Contract {
  const adminKey = process.env.ADMIN_PRIVATE_KEY;
  if (!adminKey) throw new Error("ADMIN_PRIVATE_KEY missing in environment variables");
  
  const provider = getProvider();
  const { Wallet } = require("ethers");
  const wallet = new Wallet(adminKey, provider);
  return new Contract(CONTRACT_ADDRESS, HONEY_CHAIN_ABI, wallet);
}

export async function getContractWithSigner(): Promise<Contract> {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    await (window as any).ethereum.request({ method: "eth_requestAccounts" });
    const { BrowserProvider } = await import("ethers");
    const browserProvider = new BrowserProvider((window as any).ethereum);
    const signer = await browserProvider.getSigner();
    return new Contract(CONTRACT_ADDRESS, HONEY_CHAIN_ABI, signer);
  }
  throw new Error("No crypto wallet found. Please connect MetaMask.");
}

interface CachedBatchData {
  time: number;
  batch: any;
  history: any[];
  packaging: any;
}
const _batchDataCache = new Map<string, CachedBatchData>();
const CACHE_TTL_MS = 60_000; // 60 seconds TTL

export function invalidateOnChainBatchCache(batchId?: string) {
  if (batchId) {
    _batchDataCache.delete(batchId);
  } else {
    _batchDataCache.clear();
  }
}

/**
 * Check if a batch exists on-chain
 */
export async function doesBatchExistOnChain(batchId: string): Promise<boolean> {
  const cached = _batchDataCache.get(batchId);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS && cached.batch) {
    return true;
  }
  try {
    const contract = getContract();
    return await contract.doesBatchExist(batchId);
  } catch (error) {
    console.error("[Blockchain] doesBatchExist error:", error);
    return false;
  }
}

/**
 * Fetch full on-chain batch data (batch details, history, packaging) in a SINGLE
 * parallel roundtrip with in-memory caching.
 * Replaces 6-8 sequential RPC roundtrips with 1 concurrent fetch.
 */
export async function getOnChainFullBatch(batchId: string): Promise<{
  batch: any;
  history: any[];
  packaging: any;
}> {
  if (!batchId) return { batch: null, history: [], packaging: null };

  const cached = _batchDataCache.get(batchId);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return {
      batch: cached.batch,
      history: cached.history,
      packaging: cached.packaging,
    };
  }

  try {
    const contract = getContract();

    const withTimeout = <T>(promise: Promise<T>, ms = 2200): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) =>
          setTimeout(() => reject(new Error("RPC_TIMEOUT")), ms)
        ),
      ]);

    // Run contract queries in parallel with a fast 2.2s circuit-breaker timeout
    const [batchRes, historyRes, pkgRes] = await Promise.allSettled([
      withTimeout(contract.getBatch(batchId)),
      withTimeout(contract.getBatchHistory(batchId)),
      withTimeout(contract.getPackagingInfo(batchId)),
    ]);

    let batch: any = null;
    if (batchRes.status === "fulfilled") {
      const result = batchRes.value;
      batch = {
        batchId: result[0],
        beekeeper: result[1],
        quantity: Number(result[2]),
        harvestTimestamp: Number(result[3]),
        metadataHash: result[4],
        currentOwner: result[5],
        status: Number(result[6]),
        qualityReportHash: result[7],
        qualityPassed: result[8],
        createdAt: Number(result[9]),
      };
    }

    let history: any[] = [];
    if (historyRes.status === "fulfilled" && Array.isArray(historyRes.value)) {
      history = historyRes.value.map((e: any) => ({
        stage: Number(e.stage),
        actor: e.actor,
        timestamp: Number(e.timestamp),
        dataHash: e.dataHash,
      }));
    }

    let packaging: any = null;
    if (pkgRes.status === "fulfilled") {
      const result = pkgRes.value;
      packaging = {
        totalUnits: Number(result[0]),
        unitWeightGrams: Number(result[1]),
        merkleRoot: result[2],
        packagingDataHash: result[3],
        packagingTimestamp: Number(result[4]),
        processor: result[5],
        isPackaged: Boolean(result[6]),
      };
    }

    // Cache result (both positive and negative caching so repeated visits don't stall)
    _batchDataCache.set(batchId, {
      time: Date.now(),
      batch,
      history,
      packaging,
    });

    return { batch, history, packaging };
  } catch (error) {
    console.error("[Blockchain] getOnChainFullBatch error:", error);
    // Negative caching on network/RPC failure for 30s to prevent spamming
    _batchDataCache.set(batchId, {
      time: Date.now() - (CACHE_TTL_MS - 30_000),
      batch: null,
      history: [],
      packaging: null,
    });
    return { batch: null, history: [], packaging: null };
  }
}

/**
 * Get batch data from blockchain (utilizes in-memory cache and parallel fetch)
 */
export async function getOnChainBatch(batchId: string) {
  const cached = _batchDataCache.get(batchId);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return cached.batch;
  }
  const { batch } = await getOnChainFullBatch(batchId);
  return batch;
}

/**
 * Get supply chain history from blockchain (utilizes in-memory cache and parallel fetch)
 */
export async function getOnChainHistory(batchId: string) {
  const cached = _batchDataCache.get(batchId);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return cached.history;
  }
  const { history } = await getOnChainFullBatch(batchId);
  return history;
}

/**
 * Verify batch integrity by comparing a computed hash against on-chain hash.
 * Compares against in-memory on-chain batch first to avoid redundant RPC calls.
 */
export async function verifyBatchHash(
  batchId: string,
  currentDataHash: string
): Promise<{ verified: boolean; onChainHash: string }> {
  try {
    const batch = await getOnChainBatch(batchId);
    if (batch && batch.metadataHash) {
      const onChainHash = batch.metadataHash;
      const verified = onChainHash.toLowerCase() === currentDataHash.toLowerCase();
      return { verified, onChainHash };
    }

    const contract = getContract();
    const [verified, onChainHash] = await contract.verifyBatch(batchId, currentDataHash);
    return { verified, onChainHash };
  } catch (error) {
    console.error("[Blockchain] verifyBatch error:", error);
    return { verified: false, onChainHash: "0x" + "0".repeat(64) };
  }
}

/**
 * Proves that a submitted transaction actually created this exact batch on
 * the configured HoneyChain contract. Database APIs must never treat a hash
 * supplied by the browser as evidence by itself.
 */
export async function verifyBatchCreationTransaction(input: {
  txHash: string;
  batchId: string;
  metadataHash: string;
  expectedBeekeeper?: string | null;
}): Promise<{ verified: boolean; reason?: string }> {
  try {
    if (!/^0x[0-9a-fA-F]{64}$/.test(input.txHash) || !/^0x[0-9a-fA-F]{64}$/.test(input.metadataHash)) {
      return { verified: false, reason: "Transaction or metadata hash has an invalid format." };
    }
    const provider = getProvider();
    const receipt = await provider.getTransactionReceipt(input.txHash);
    if (!receipt) return { verified: false, reason: "Transaction is not mined yet." };
    if (receipt.status !== 1) return { verified: false, reason: "Transaction reverted." };
    if (!receipt.to || getAddress(receipt.to) !== getAddress(CONTRACT_ADDRESS)) {
      return { verified: false, reason: "Transaction was not sent to HoneyChain." };
    }

    const contract = getContract();
    for (const log of receipt.logs) {
      if (getAddress(log.address) !== getAddress(CONTRACT_ADDRESS)) continue;
      try {
        const parsed = contract.interface.parseLog(log);
        if (
          parsed?.name === "BatchCreated" &&
          parsed.args.batchId === input.batchId &&
          String(parsed.args.metadataHash).toLowerCase() === input.metadataHash.toLowerCase() &&
          (!input.expectedBeekeeper || getAddress(parsed.args.beekeeper) === getAddress(input.expectedBeekeeper))
        ) {
          return { verified: true };
        }
      } catch {
        // A different event emitted by the same contract; keep checking.
      }
    }
    return { verified: false, reason: "BatchCreated event does not match the submitted batch." };
  } catch (error) {
    console.error("[Blockchain] batch transaction verification failed", error);
    return { verified: false, reason: "Unable to verify transaction against the configured RPC." };
  }
}

/**
 * Compute a deterministic metadata hash from batch data.
 * This must match what was stored on-chain during createBatch().
 *
 * Hash versions (HoneyBatch.hashVersion):
 *  - 1: legacy single-hive payload — hive is one hiveCode string.
 *  - 2: multi-hive payload — hive is the SORTED array of hive codes
 *       (sorted so hashing is independent of selection order).
 * Verify always recomputes with the version stored on the batch row,
 * so existing v1 batches keep verifying on-chain.
 */
export function computeMetadataHash(data: {
  batchId: string;
  hiveCode: string | string[];
  quantity: string;
  honeyType: string;
  hashVersion?: number;
}): string {
  const version = data.hashVersion ?? 1;
  const hiveField =
    Array.isArray(data.hiveCode) && version >= 2
      ? [...data.hiveCode].sort()
      : data.hiveCode;
  const payload = JSON.stringify({
    batchId: data.batchId,
    hive: hiveField,
    type: data.honeyType,
    quantity: data.quantity
  });
  return keccak256(toUtf8Bytes(payload));
}

let _cachedReachable: { time: number; status: boolean } | null = null;

export async function isBlockchainReachable(): Promise<boolean> {
  // Return cached result if within 30 seconds (avoids blocking DB requests)
  if (_cachedReachable && Date.now() - _cachedReachable.time < 30_000) {
    return _cachedReachable.status;
  }

  try {
    const provider = getProvider();
    // 1.8-second timeout so slow public RPC never freezes server responses
    const blockNumberPromise = provider.getBlockNumber();
    const timeoutPromise = new Promise<number>((_, reject) =>
      setTimeout(() => reject(new Error("RPC Timeout")), 1800)
    );
    const blockNumber = await Promise.race([blockNumberPromise, timeoutPromise]);
    const status = blockNumber > 0;
    _cachedReachable = { time: Date.now(), status };
    return status;
  } catch {
    _cachedReachable = { time: Date.now(), status: false };
    return false;
  }
}

/**
 * Fetch on-chain packaging information and Merkle root for a batch
 */
export async function getOnChainPackagingInfo(batchId: string) {
  const cached = _batchDataCache.get(batchId);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) {
    return cached.packaging;
  }
  const { packaging } = await getOnChainFullBatch(batchId);
  return packaging;
}

/**
 * Cryptographically verify a child bottle unit on-chain against the parent batch's Merkle root
 */
export async function verifyBottleUnitOnChain(
  batchId: string,
  bottleSerial: string,
  unitWeightGrams: number,
  merkleProof: string[]
): Promise<boolean> {
  try {
    const contract = getContract();
    return await contract.verifyBottleUnit(batchId, bottleSerial, unitWeightGrams, merkleProof);
  } catch (error) {
    console.error("[Blockchain] verifyBottleUnit error:", error);
    return false;
  }
}

// Backward-compatible alias
export const verifyJarUnitOnChain = verifyBottleUnitOnChain;

/**
 * Check if a serialized bottle has been scanned on-chain.
 * Derived from getBottleScanInfo — no separate contract function needed.
 */
export async function isBottleScannedOnChain(
  batchId: string,
  bottleSerial: string
): Promise<boolean> {
  try {
    const info = await getBottleScanInfoOnChain(batchId, bottleSerial);
    return info ? info.scanCount > 0 : false;
  } catch (error) {
    console.error("[Blockchain] isBottleScanned error:", error);
    return false;
  }
}

// Backward-compatible alias
export const isJarConsumedOnChain = isBottleScannedOnChain;

/**
 * Get scan telemetry for a serialized honey bottle from the blockchain
 */
export async function getBottleScanInfoOnChain(
  batchId: string,
  bottleSerial: string
): Promise<{
  scanCount: number;
  firstScanTimestamp: number;
  lastScanTimestamp: number;
  lastLocation: string;
} | null> {
  try {
    const contract = getContract();
    const result = await contract.getBottleScanInfo(batchId, bottleSerial);
    return {
      scanCount: Number(result[0]),
      firstScanTimestamp: Number(result[1]),
      lastScanTimestamp: Number(result[2]),
      lastLocation: result[3] || "",
    };
  } catch (error) {
    console.error("[Blockchain] getBottleScanInfo error:", error);
    return null;
  }
}

/**
 * Record a bottle scan on-chain with GPS / location telemetry
 */
export async function recordBottleScanOnChain(
  batchId: string,
  bottleSerial: string,
  unitWeightGrams: number,
  merkleProof: string[],
  location: string
): Promise<number | null> {
  try {
    const { getContractWithSigner } = await import("./blockchain");
    const contract = await getContractWithSigner();
    const tx = await contract.recordBottleScan(
      batchId,
      bottleSerial,
      unitWeightGrams,
      merkleProof,
      location
    );
    await tx.wait();
    const info = await getBottleScanInfoOnChain(batchId, bottleSerial);
    return info ? info.scanCount : null;
  } catch (error) {
    console.error("[Blockchain] recordBottleScan error:", error);
    return null;
  }
}

/**
 * Query on-chain custody for an individual bottle
 */
export async function getBottleCustodyOnChain(
  batchId: string,
  bottleSerial: string
): Promise<{
  currentOwner: string;
  transferCount: number;
  lastTransferTime: number;
} | null> {
  try {
    const contract = getContract();
    const res = await contract.getBottleCustody(batchId, bottleSerial);
    return {
      currentOwner: res[0],
      transferCount: Number(res[1]),
      lastTransferTime: Number(res[2]),
    };
  } catch (error) {
    console.error("[Blockchain] getBottleCustody error:", error);
    return null;
  }
}

/**
 * Decodes raw blockchain / ethers.js / RPC errors into clean, human-readable explanations.
 * Specifically parses custom errors such as AccessControlUnauthorizedAccount and BatchAlreadyExists.
 */
export function parseBlockchainError(err: any, contract?: Contract): string {
  if (!err) return "Unknown blockchain error occurred.";

  // 1. User rejection
  if (
    err.code === "ACTION_REJECTED" ||
    err.code === 4001 ||
    (err.message && err.message.toLowerCase().includes("reject"))
  ) {
    return "Transaction was rejected by user in MetaMask.";
  }

  // 2. Extract error data from multiple possible ethers / RPC locations
  const rawData =
    err.data ||
    err.error?.data ||
    err.info?.error?.data ||
    err.receipt?.data;

  if (typeof rawData === "string" && rawData.startsWith("0x")) {
    try {
      const iface = contract?.interface || new Interface(HONEY_CHAIN_ABI);
      const parsed = iface.parseError(rawData);
      if (parsed) {
        if (parsed.name === "AccessControlUnauthorizedAccount") {
          const account = parsed.args[0];
          const roleHash = parsed.args[1];
          let roleName = "the required role";
          if (roleHash === keccak256(toUtf8Bytes("BEEKEEPER_ROLE"))) roleName = "BEEKEEPER_ROLE";
          else if (roleHash === keccak256(toUtf8Bytes("PROCESSOR_ROLE"))) roleName = "PROCESSOR_ROLE";
          else if (roleHash === keccak256(toUtf8Bytes("LAB_ROLE"))) roleName = "LAB_ROLE";
          else if (roleHash === keccak256(toUtf8Bytes("DISTRIBUTOR_ROLE"))) roleName = "DISTRIBUTOR_ROLE";
          else if (roleHash === keccak256(toUtf8Bytes("RETAILER_ROLE"))) roleName = "RETAILER_ROLE";
          return `Access Denied: Wallet ${account.slice(0, 6)}...${account.slice(-4)} does not have ${roleName} granted on Sepolia smart contract. Please contact KVIC Admin to authorize your wallet on-chain.`;
        }
        if (parsed.name === "BatchAlreadyExists") {
          return `Batch "${parsed.args[0]}" is already registered on the blockchain.`;
        }
        if (parsed.name === "BatchNotFound") {
          return `Batch "${parsed.args[0]}" was not found on the blockchain.`;
        }
        if (parsed.name === "InvalidQuantity") {
          return "Invalid quantity: honey batch quantity must be greater than zero.";
        }
        if (parsed.name === "NotRegisteredParticipant") {
          const account = parsed.args[0];
          return `Recipient wallet ${account.slice(0, 6)}...${account.slice(-4)} is not registered on the Sepolia smart contract. Please ensure the destination facility is verified.`;
        }
        if (parsed.name === "InvalidStageProgression") {
          return "Smart contract rejected stage progression: Batch status does not permit this transfer stage.";
        }
        if (parsed.name === "NotBatchOwner") {
          const batchId = parsed.args[0];
          const sender = parsed.args[1];
          return `Access Denied: Connected wallet ${sender.slice(0, 6)}...${sender.slice(-4)} is not the on-chain owner of batch ${batchId}.`;
        }
        if (parsed.name === "TransferAlreadyPending") {
          return `A custody transfer is already pending on-chain for batch ${parsed.args[0]}. The recipient must accept or reject it first.`;
        }
        if (parsed.name === "NoTransferPending") {
          return `No custody transfer is currently pending on-chain for batch ${parsed.args[0]}.`;
        }
        if (parsed.name === "NotPendingOwner") {
          return "Connected wallet is not the designated recipient for this transfer.";
        }
        if (parsed.name === "TransferStillPending") {
          return "This operation cannot proceed while a custody transfer is pending on-chain.";
        }
        if (parsed.name === "InvalidTransferStage") {
          return "Requested supply chain stage cannot be initiated via direct transfer.";
        }
        if (parsed.name === "ReconciliationLimitExceeded") {
          return `Reconciliation Error: Packaging amount (${parsed.args[0]}g) exceeds harvested batch biomass (${parsed.args[1]}g).`;
        }
        return `Smart Contract Revert: ${parsed.name}`;
      }
    } catch (parseErr) {
      console.warn("[Blockchain] Could not parse custom error data:", parseErr);
    }
  }

  // 3. Fallbacks
  if (err.reason) return String(err.reason);
  if (err.shortMessage) return String(err.shortMessage);
  return err.message ? String(err.message).split("\n")[0] : "Blockchain transaction failed.";
}

/**
 * Role hash mapping for HoneyChain AccessControl
 */
export const ROLE_HASH_MAP: Record<string, string> = {
  BEEKEEPER_ROLE: keccak256(toUtf8Bytes("BEEKEEPER_ROLE")),
  PROCESSOR_ROLE: keccak256(toUtf8Bytes("PROCESSOR_ROLE")),
  LAB_ROLE: keccak256(toUtf8Bytes("LAB_ROLE")),
  DISTRIBUTOR_ROLE: keccak256(toUtf8Bytes("DISTRIBUTOR_ROLE")),
  RETAILER_ROLE: keccak256(toUtf8Bytes("RETAILER_ROLE")),
};

export function mapUserRoleToContractRole(role: string): string | null {
  switch (role?.toUpperCase()) {
    case "BEEKEEPER": return "BEEKEEPER_ROLE";
    case "PROCESSOR": return "PROCESSOR_ROLE";
    case "LAB": return "LAB_ROLE";
    case "DISTRIBUTOR":
    case "WHOLESALER": return "DISTRIBUTOR_ROLE";
    case "RETAILER": return "RETAILER_ROLE";
    default: return null;
  }
}

export interface SyncParticipantResult {
  synced: boolean;
  walletAddress: string;
  roleName?: string;
  txHash?: string;
  alreadyHadRole?: boolean;
  skipped?: boolean;
  reason?: string;
  error?: string;
}

// Serialized queue for admin transactions to prevent Sepolia nonce collisions
let _adminTxQueue: Promise<any> = Promise.resolve();

export function enqueueAdminTx<T>(fn: () => Promise<T>): Promise<T> {
  const result = _adminTxQueue.then(fn, fn);
  _adminTxQueue = result.catch(() => {});
  return result;
}

/**
 * Automatically synchronizes a user's role to the Sepolia HoneyChain smart contract.
 * If the user's wallet does not possess the required on-chain role,
 * the backend Admin wallet immediately broadcasts a `registerParticipant` transaction.
 *
 * Runs sequentially via admin queue to guarantee correct nonce ordering.
 */
export async function syncParticipantRoleOnChain(params: {
  walletAddress?: string | null;
  role: string;
  name: string;
  oldRole?: string | null;
  waitForConfirmation?: boolean;
}): Promise<SyncParticipantResult> {
  const { walletAddress, role, name, oldRole, waitForConfirmation = false } = params;

  if (!walletAddress || typeof walletAddress !== "string" || walletAddress.trim() === "") {
    return { synced: false, walletAddress: "", skipped: true, reason: "No wallet address provided" };
  }

  let checksumAddress: string;
  try {
    checksumAddress = getAddress(walletAddress.trim());
  } catch (e: any) {
    return { synced: false, walletAddress, skipped: true, error: "Invalid Ethereum address format" };
  }

  const onChainRoleName = mapUserRoleToContractRole(role);
  if (!onChainRoleName) {
    return {
      synced: false,
      walletAddress: checksumAddress,
      skipped: true,
      reason: `Role "${role}" does not require smart contract permissions`,
    };
  }

  try {
    const adminKey = process.env.ADMIN_PRIVATE_KEY;
    if (!adminKey) {
      console.warn("[Auto-Sync-Blockchain] ADMIN_PRIVATE_KEY missing, skipping on-chain role registration.");
      return { synced: false, walletAddress: checksumAddress, skipped: true, reason: "ADMIN_PRIVATE_KEY missing" };
    }

    const { Wallet } = await import("ethers");
    const adminWallet = new Wallet(adminKey);
    if (adminWallet.address.toLowerCase() === checksumAddress.toLowerCase()) {
      return {
        synced: true,
        walletAddress: checksumAddress,
        alreadyHadRole: true,
        skipped: true,
        reason: "Admin/Deployer wallet already holds DEFAULT_ADMIN_ROLE",
      };
    }

    const roleHash = ROLE_HASH_MAP[onChainRoleName] || keccak256(toUtf8Bytes(onChainRoleName));
    const contract = getAdminContract();

    // Check if wallet already has this role on-chain
    const alreadyHasRole = await contract.hasRole(roleHash, checksumAddress);
    if (alreadyHasRole) {
      console.log(`[Auto-Sync-Blockchain] ${checksumAddress} already possesses ${onChainRoleName} on-chain.`);
      return {
        synced: true,
        walletAddress: checksumAddress,
        roleName: onChainRoleName,
        alreadyHadRole: true,
      };
    }

    // Execute via serialized admin transaction queue to prevent nonce collisions
    return await enqueueAdminTx(async () => {
      // Re-check role inside queue in case a prior queued tx granted it
      const hasRoleNow = await contract.hasRole(roleHash, checksumAddress);
      if (hasRoleNow) {
        return {
          synced: true,
          walletAddress: checksumAddress,
          roleName: onChainRoleName,
          alreadyHadRole: true,
        };
      }

      console.log(
        `[Auto-Sync-Blockchain] Registering ${onChainRoleName} for ${name} (${checksumAddress}) on Sepolia...`
      );
      const tx = await contract.registerParticipant(checksumAddress, roleHash, name || "HoneyChain Participant");
      console.log(`[Auto-Sync-Blockchain] Tx broadcast: ${tx.hash}`);

      // If old role exists and is different from new role, revoke the old role in background
      if (oldRole && oldRole.toUpperCase() !== role.toUpperCase()) {
        const oldOnChainRole = mapUserRoleToContractRole(oldRole);
        if (oldOnChainRole && oldOnChainRole !== onChainRoleName) {
          const oldRoleHash = ROLE_HASH_MAP[oldOnChainRole] || keccak256(toUtf8Bytes(oldOnChainRole));
          contract.hasRole(oldRoleHash, checksumAddress).then((hasOld: boolean) => {
            if (hasOld) {
              console.log(`[Auto-Sync-Blockchain] Revoking previous role ${oldOnChainRole} for ${checksumAddress}...`);
              contract.removeParticipant(checksumAddress, oldRoleHash)
                .then((revokeTx: any) => console.log(`[Auto-Sync-Blockchain] Revoke tx: ${revokeTx.hash}`))
                .catch((e: any) => console.warn(`[Auto-Sync-Blockchain] Revoke error:`, e));
            }
          }).catch(() => {});
        }
      }

      if (waitForConfirmation) {
        const receipt = await tx.wait(1);
        console.log(`[Auto-Sync-Blockchain] Confirmed in block ${receipt?.blockNumber}: ${tx.hash}`);
      } else {
        tx.wait(1)
          .then((receipt: any) => {
            console.log(`[Auto-Sync-Blockchain Background] Confirmed in block ${receipt?.blockNumber}: ${tx.hash}`);
          })
          .catch((waitErr: any) => {
            console.error(`[Auto-Sync-Blockchain Background] Wait error for ${tx.hash}:`, waitErr);
          });
      }

      return {
        synced: true,
        walletAddress: checksumAddress,
        roleName: onChainRoleName,
        txHash: tx.hash,
        alreadyHadRole: false,
      };
    });
  } catch (err: any) {
    console.error(`[Auto-Sync-Blockchain Error] Failed to sync ${onChainRoleName} for ${checksumAddress}:`, err);
    return {
      synced: false,
      walletAddress: checksumAddress,
      roleName: onChainRoleName,
      error: err?.message || "Failed to broadcast registerParticipant transaction",
    };
  }
}

