/**
 * Honey Chain — Server-Side Blockchain Utilities
 * Reads from the deployed HoneyChain smart contract on Sepolia via ethers.js.
 *
 * Used by API routes (server-side only) to verify batch integrity and
 * fetch on-chain data for the consumer QR verification page.
 */

import { JsonRpcProvider, Contract, getAddress, keccak256, toUtf8Bytes } from "ethers";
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

/**
 * Check if a batch exists on-chain
 */
export async function doesBatchExistOnChain(batchId: string): Promise<boolean> {
  try {
    const contract = getContract();
    return await contract.doesBatchExist(batchId);
  } catch (error) {
    console.error("[Blockchain] doesBatchExist error:", error);
    return false;
  }
}

/**
 * Get batch data from blockchain
 */
export async function getOnChainBatch(batchId: string) {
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
      createdAt: Number(result[9]),
    };
  } catch (error) {
    console.error("[Blockchain] getBatch error:", error);
    return null;
  }
}

/**
 * Get supply chain history from blockchain
 */
export async function getOnChainHistory(batchId: string) {
  try {
    const contract = getContract();
    const exists = await contract.doesBatchExist(batchId);
    if (!exists) return [];

    const events = await contract.getBatchHistory(batchId);
    return events.map((e: any) => ({
      stage: Number(e.stage),
      actor: e.actor,
      timestamp: Number(e.timestamp),
      dataHash: e.dataHash,
    }));
  } catch (error) {
    console.error("[Blockchain] getBatchHistory error:", error);
    return [];
  }
}

/**
 * Verify batch integrity by comparing a computed hash against on-chain hash.
 * This is the core tamper-detection mechanism.
 */
export async function verifyBatchHash(
  batchId: string,
  currentDataHash: string
): Promise<{ verified: boolean; onChainHash: string }> {
  try {
    const contract = getContract();
    const exists = await contract.doesBatchExist(batchId);
    if (!exists) {
      return { verified: false, onChainHash: "0x" + "0".repeat(64) };
    }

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

/**
 * Check if the blockchain is reachable (health check)
 */
export async function isBlockchainReachable(): Promise<boolean> {
  try {
    const provider = getProvider();
    const blockNumber = await provider.getBlockNumber();
    return blockNumber > 0;
  } catch {
    return false;
  }
}

/**
 * Fetch on-chain packaging information and Merkle root for a batch
 */
export async function getOnChainPackagingInfo(batchId: string) {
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
      isPackaged: Boolean(result[6]),
    };
  } catch (error) {
    console.error("[Blockchain] getPackagingInfo error:", error);
    return null;
  }
}

/**
 * Cryptographically verify a child jar unit on-chain against the parent batch's Merkle root
 */
export async function verifyJarUnitOnChain(
  batchId: string,
  jarSerial: string,
  unitWeightGrams: number,
  merkleProof: string[]
): Promise<boolean> {
  try {
    const contract = getContract();
    return await contract.verifyJarUnit(batchId, jarSerial, unitWeightGrams, merkleProof);
  } catch (error) {
    console.error("[Blockchain] verifyJarUnit error:", error);
    return false;
  }
}

/**
 * Check if a serialized jar's tamper-evident seal has been burned / consumed on-chain
 */
export async function isJarConsumedOnChain(
  batchId: string,
  jarSerial: string
): Promise<boolean> {
  try {
    const contract = getContract();
    return await contract.isJarConsumed(batchId, jarSerial);
  } catch (error) {
    console.error("[Blockchain] isJarConsumed error:", error);
    return false;
  }
}

