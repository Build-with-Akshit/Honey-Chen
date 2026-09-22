/**
 * HoneyChain Web3 Cryptographic Signature Formatter
 * Generates clean, concise, and user-friendly EIP-191 personal_sign messages.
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
  BEEKEEPER: "Beekeeper (मधुमक्खी पालक)",
  LAB: "Quality Lab (गुणवत्ता लैब)",
  PROCESSOR: "Processor (प्रसंस्करण इकाई)",
  DISTRIBUTOR: "Distributor (वितरक)",
  WHOLESALER: "Wholesaler (थोक विक्रेता)",
  RETAILER: "Retailer (खुदरा विक्रेता)",
  ADMIN: "Administrator (प्रशासक)",
};

function generateNonce(): string {
  if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint8Array(4);
    window.crypto.getRandomValues(array);
    return "0x" + Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `0x${Date.now().toString(16).slice(-8)}`;
}

/**
 * Generates a clean, simple, and friendly message for binding a wallet in MetaMask.
 */
export function generateWalletBindingMessage(params: WalletBindingParams): string {
  const roleTitle =
    (params.userRole && ROLE_DISPLAY_MAP[params.userRole.toUpperCase()]) ||
    params.userRole ||
    "Stakeholder";

  const nonce = generateNonce();

  return [
    `🍯 Welcome to HoneyChain!`,
    ``,
    `Click to sign and bind this wallet to your account.`,
    `This request is gasless (0 ETH) and safe.`,
    ``,
    `Account: ${params.userEmail || params.userName || "HoneyChain Member"}`,
    `Role: ${roleTitle}`,
    `Wallet: ${params.walletAddress}`,
    `Nonce: ${nonce}`,
  ].join("\n");
}

/**
 * Generates a clean, simple, and friendly message for Web3 login in MetaMask.
 */
export function generateWalletLoginMessage(params: WalletLoginParams): string {
  const nonce = generateNonce();

  return [
    `🍯 Welcome to HoneyChain!`,
    ``,
    `Sign in with your Web3 wallet:`,
    `${params.walletAddress}`,
    ``,
    `This request is gasless (0 ETH) and safe.`,
    `Nonce: ${nonce}`,
  ].join("\n");
}
