import contractABI from "./contractABI.json";
import contractAddress from "./contractAddress.json";

export const HONEY_CHAIN_ABI = contractABI;

// Contract address - dynamically loaded from Hardhat deployment or Vercel env
export const CONTRACT_ADDRESS: string =
  process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || contractAddress.HoneyChain;

// Network config
export const NETWORK_CONFIG = {
  chainId: parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "11155111"),
  chainIdHex: `0x${parseInt(process.env.NEXT_PUBLIC_CHAIN_ID || "11155111").toString(16)}`,
  networkName: "Sepolia",
  rpcUrl:
    process.env.NEXT_PUBLIC_RPC_URL ||
    "https://eth-sepolia.g.alchemy.com/v2/alch_NjOgwXx5A-WCqKXRTXSfP",
  currencySymbol: "ETH",
  blockExplorerUrl: "",
};

// Role types
export type UserRole = "ADMIN" | "BEEKEEPER" | "PROCESSOR" | "LAB" | "DISTRIBUTOR" | "WHOLESALER" | "RETAILER" | "NONE";

// Batch status mapping — matches HoneyChain.sol BatchStatus
export const BATCH_STATUS_MAP: Record<number, string> = {
  0: "Created",
  1: "Collected",
  2: "Processing",
  3: "Quality Tested",
  4: "Quality Failed",
  5: "Packaged",
  6: "Distributed",
  7: "Retail",
  8: "Completed",
};

// Supply chain stage mapping — matches HoneyChain.sol SupplyChainStage
export const SUPPLY_CHAIN_STAGE_MAP: Record<number, string> = {
  0: "Harvest",
  1: "Collection",
  2: "Processing",
  3: "Lab Testing",
  4: "Packaging",
  5: "Distribution",
  6: "Retail",
};

export const SUPPLY_CHAIN_ICONS: Record<number, string> = {
  0: "🐝",
  1: "📦",
  2: "🏭",
  3: "🧪",
  4: "🍯",
  5: "🚚",
  6: "🏪",
};
