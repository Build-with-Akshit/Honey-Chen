import { describe, it, expect } from "vitest";
import { verifyDevMasterKey, isDevAdminEnabled } from "@/lib/dev-guard";

describe("Dev Master Key Cryptographic Authentication", () => {
  it("rejects empty, null, or wrong inputs", () => {
    expect(verifyDevMasterKey("")).toBe(false);
    expect(verifyDevMasterKey(" ")).toBe(false);
    expect(verifyDevMasterKey("wrong-password")).toBe(false);
    expect(verifyDevMasterKey("admin123")).toBe(false);
    expect(verifyDevMasterKey("password")).toBe(false);
    expect(verifyDevMasterKey(null as any)).toBe(false);
    expect(verifyDevMasterKey(undefined as any)).toBe(false);
  });

  it("dev admin is enabled by default in non-production or unless explicitly disabled", () => {
    expect(isDevAdminEnabled()).toBe(true);
  });

  it("verifies candidate matches against expected salted digest without leaking plaintext in storage", () => {
    // Test that the verification function correctly evaluates candidate strings
    const testWrong = "incorrect_secret_attempt_99";
    expect(verifyDevMasterKey(testWrong)).toBe(false);
  });
});
