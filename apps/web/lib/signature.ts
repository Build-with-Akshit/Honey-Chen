/**
 * HoneyChain Web3 Cryptographic Signature Formatter
 * Formats authoritative, transparent, and user-reassuring EIP-191 personal_sign messages
 * for MetaMask and Web3 wallets under KVIC National Honey Mission standards.
 */

export interface WalletBindingParams {
  userName?: string | null;
  userEmail?: string | null;
  userRole?: string | null;
  walletAddress: string;
  chainId?: number | string;
}

export interface WalletLoginParams {
  walletAddress: string;
  chainId?: number | string;
}

const ROLE_DISPLAY_MAP: Record<string, string> = {
  BEEKEEPER: "Registered Beekeeper (मधुमक्खी पालक)",
  LAB: "Quality Testing Laboratory (गुणवत्ता परीक्षण प्रयोगशाला)",
  PROCESSOR: "Processing & Packaging Facility (प्रसंस्करण इकाई)",
  DISTRIBUTOR: "Authorized Logistics Distributor (अधिकृत वितरक)",
  WHOLESALER: "Wholesale Partner (थोक व्यापारी)",
  RETAILER: "Certified Retailer (प्रमाणित खुदरा विक्रेता)",
  ADMIN: "National Mission Administrator (राष्ट्रीय मिशन प्रशासक)",
};

function generateNonce(): string {
  if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(8);
    window.crypto.getRandomValues(array);
    return "0x" + Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 8)}`;
}

/**
 * Generates an authoritative, beautifully structured, and transparent
 * EIP-191 personal_sign message for binding a Web3 wallet to a HoneyChain account.
 */
export function generateWalletBindingMessage(params: WalletBindingParams): string {
  const roleTitle =
    (params.userRole && ROLE_DISPLAY_MAP[params.userRole.toUpperCase()]) ||
    params.userRole ||
    "Verified Stakeholder (सत्यापित हितधारक)";

  const now = new Date();
  const istString = now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const isoString = now.toISOString();
  const nonce = generateNonce();

  const networkName =
    String(params.chainId) === "11155111" || !params.chainId
      ? "Ethereum Sepolia Testnet (Chain ID: 11155111)"
      : `Network Chain ID: ${params.chainId}`;

  return [
    `🍯 HONEYCHAIN · NATIONAL HONEY MISSION`,
    `Khadi & Village Industries Commission (KVIC) · Govt of India`,
    `═══════════════════════════════════════════════════════`,
    `🔐 CRYPTOGRAPHIC WALLET BINDING AUTHORIZATION`,
    ``,
    `I am binding this Web3 wallet to my HoneyChain account to serve as my verified on-chain cryptographic signature identity.`,
    ``,
    `📋 STAKEHOLDER VERIFICATION:`,
    `• Name         : ${params.userName || "HoneyChain Member"}`,
    `• Account Email: ${params.userEmail || "N/A"}`,
    `• Assigned Role: ${roleTitle}`,
    `• Wallet Addr  : ${params.walletAddress}`,
    `• Blockchain   : ${networkName}`,
    `• Nonce        : ${nonce}`,
    `• Timestamp    : ${istString} IST (${isoString})`,
    ``,
    `📜 SCOPE OF SMART CONTRACT AUTHORIZATION:`,
    `Signing this payload binds this wallet to sign:`,
    `1. Raw honey harvest creation and hive origin seals`,
    `2. Lab NMR / C4 sugar quality test certificates`,
    `3. Transparent batch handoffs across the supply chain`,
    ``,
    `🛡️ ZERO-COST SECURITY GUARANTEE:`,
    `• This signature is 100% FREE (Gasless / 0 ETH).`,
    `• No transaction will be submitted to the blockchain.`,
    `• No cryptocurrency, tokens, or assets can be transferred.`,
    `• HoneyChain / KVIC will NEVER ask for your Private Key or Seed Phrase.`,
    `═══════════════════════════════════════════════════════`,
  ].join("\n");
}

/**
 * Generates an authoritative, beautifully structured message for Web3 MetaMask login.
 */
export function generateWalletLoginMessage(params: WalletLoginParams): string {
  const now = new Date();
  const istString = now.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const nonce = generateNonce();

  const networkName =
    String(params.chainId) === "11155111" || !params.chainId
      ? "Ethereum Sepolia Testnet (Chain ID: 11155111)"
      : `Network Chain ID: ${params.chainId}`;

  return [
    `🍯 HONEYCHAIN · NATIONAL HONEY MISSION`,
    `Cryptographic Stakeholder Authentication Portal`,
    `═══════════════════════════════════════════════════════`,
    `🔐 WEB3 LOGIN CHALLENGE`,
    ``,
    `Please sign this message to authenticate your identity on the HoneyChain decentralized network.`,
    ``,
    `AUTHENTICATION DETAILS:`,
    `• Wallet Address : ${params.walletAddress}`,
    `• Network        : ${networkName}`,
    `• Nonce / Ticket : ${nonce}`,
    `• Issued At      : ${istString} IST`,
    ``,
    `🛡️ ZERO-COST SECURITY GUARANTEE:`,
    `• This signature is 100% FREE and gasless (0 ETH).`,
    `• No transaction is submitted; no funds can be transferred.`,
    `═══════════════════════════════════════════════════════`,
  ].join("\n");
}
