import { describe, it, expect } from "vitest";
import {
  generateWalletBindingMessage,
  generateWalletLoginMessage,
} from "@/lib/signature";
import { ethers } from "ethers";

describe("Web3 Signature Message Utilities", () => {
  it("generates a clean, simple wallet binding message", () => {
    const message = generateWalletBindingMessage({
      userName: "Ritesh Kumar",
      userEmail: "kumarritesh2006912@gmail.com",
      userRole: "BEEKEEPER",
      walletAddress: "0x671eC471dd700609Cd344AA2d857Cb4eA427D800",
    });

    expect(message).toContain("Welcome to HoneyChain!");
    expect(message).toContain("Account: kumarritesh2006912@gmail.com");
    expect(message).toContain("Role: Beekeeper (मधुमक्खी पालक)");
    expect(message).toContain("Wallet: 0x671eC471dd700609Cd344AA2d857Cb4eA427D800");
    expect(message).toContain("gasless (0 ETH)");
    expect(message).toContain("Nonce:");
  });

  it("handles fallback and missing optional fields gracefully", () => {
    const message = generateWalletBindingMessage({
      walletAddress: "0x1234567890123456789012345678901234567890",
    });

    expect(message).toContain("Account: HoneyChain Member");
    expect(message).toContain("Role: Stakeholder");
    expect(message).toContain("0x1234567890123456789012345678901234567890");
  });

  it("generates a clean, concise Web3 login message", () => {
    const walletAddress = "0x671eC471dd700609Cd344AA2d857Cb4eA427D800";
    const message = generateWalletLoginMessage({ walletAddress });

    expect(message).toContain("Welcome to HoneyChain!");
    expect(message).toContain("Sign in with your Web3 wallet:");
    expect(message).toContain(walletAddress);
    expect(message).toContain("gasless (0 ETH)");
    expect(message).toContain("Nonce:");
  });

  it("verifies cryptographically that signature matches the signer", async () => {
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
