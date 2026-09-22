import { describe, it, expect } from "vitest";
import {
  generateWalletBindingMessage,
  generateWalletLoginMessage,
} from "@/lib/signature";
import { ethers } from "ethers";

describe("Web3 Signature Message Utilities", () => {
  it("generates a professional, authoritative wallet binding message", () => {
    const message = generateWalletBindingMessage({
      userName: "Ritesh Kumar",
      userEmail: "kumarritesh2006912@gmail.com",
      userRole: "BEEKEEPER",
      walletAddress: "0x671eC471dd700609Cd344AA2d857Cb4eA427D800",
    });

    expect(message).toContain("HONEYCHAIN · NATIONAL HONEY MISSION");
    expect(message).toContain("Khadi & Village Industries Commission (KVIC)");
    expect(message).toContain("CRYPTOGRAPHIC WALLET BINDING AUTHORIZATION");
    expect(message).toContain("Ritesh Kumar");
    expect(message).toContain("kumarritesh2006912@gmail.com");
    expect(message).toContain("Registered Beekeeper (मधुमक्खी पालक)");
    expect(message).toContain("0x671eC471dd700609Cd344AA2d857Cb4eA427D800");
    expect(message).toContain("Ethereum Sepolia Testnet (Chain ID: 11155111)");
    expect(message).toContain("ZERO-COST SECURITY GUARANTEE");
    expect(message).toContain("Gasless / 0 ETH");
  });

  it("handles fallback and missing optional fields gracefully", () => {
    const message = generateWalletBindingMessage({
      walletAddress: "0x1234567890123456789012345678901234567890",
    });

    expect(message).toContain("HoneyChain Member");
    expect(message).toContain("N/A");
    expect(message).toContain("Verified Stakeholder (सत्यापित हितधारक)");
    expect(message).toContain("0x1234567890123456789012345678901234567890");
  });

  it("generates a clean Web3 login challenge message", () => {
    const walletAddress = "0x671eC471dd700609Cd344AA2d857Cb4eA427D800";
    const message = generateWalletLoginMessage({ walletAddress });

    expect(message).toContain("HONEYCHAIN · NATIONAL HONEY MISSION");
    expect(message).toContain("WEB3 LOGIN CHALLENGE");
    expect(message).toContain(walletAddress);
    expect(message).toContain("ZERO-COST SECURITY GUARANTEE");
    expect(message).toContain("0 ETH");
  });

  it("verifies cryptographically that signature matches the signer", async () => {
    // Generate a deterministic testing wallet
    const testWallet = new ethers.Wallet("0x4f3edf983ac636a65a842ce7c78d9aa706d3b113bce9c46f30d7d21715b23b1d");
    const bindingMessage = generateWalletBindingMessage({
      userName: "Ritesh Kumar",
      userEmail: "kumarritesh2006912@gmail.com",
      userRole: "BEEKEEPER",
      walletAddress: testWallet.address,
    });

    // Sign message
    const signature = await testWallet.signMessage(bindingMessage);

    // Verify message
    const recoveredAddress = ethers.verifyMessage(bindingMessage, signature);
    expect(recoveredAddress.toLowerCase()).toBe(testWallet.address.toLowerCase());
  });
});
