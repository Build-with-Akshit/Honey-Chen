import { describe, it, expect } from "vitest";
import {
  extractPhoneDigits,
  formatLocalPhoneInput,
  formatPhoneInput,
  formatPhoneDisplay,
  isValidIndianMobile,
} from "@/lib/phone";

describe("Phone Utilities", () => {
  describe("extractPhoneDigits", () => {
    it("extracts 10 digits correctly from raw numbers", () => {
      expect(extractPhoneDigits("9719297192")).toBe("9719297192");
      expect(extractPhoneDigits("97192 97192")).toBe("9719297192");
    });

    it("strips country code +91 without duplicating 91 into digits", () => {
      // The bug was that "+91 9" was becoming "919"
      expect(extractPhoneDigits("+91 9")).toBe("9");
      expect(extractPhoneDigits("+91 97")).toBe("97");
      expect(extractPhoneDigits("+91 97192")).toBe("97192");
      expect(extractPhoneDigits("+91 97192 97192")).toBe("9719297192");
    });

    it("strips leading 0 for 11 digit numbers", () => {
      expect(extractPhoneDigits("09719297192")).toBe("9719297192");
    });

    it("strips 91 prefix when 12 digits are provided", () => {
      expect(extractPhoneDigits("919719297192")).toBe("9719297192");
    });

    it("preserves numbers legitimately starting with 91", () => {
      expect(extractPhoneDigits("9123456789")).toBe("9123456789");
      expect(extractPhoneDigits("+91 91234 56789")).toBe("9123456789");
    });
  });

  describe("formatLocalPhoneInput", () => {
    it("formats 5 digits without space", () => {
      expect(formatLocalPhoneInput("97192")).toBe("97192");
    });

    it("formats 10 digits with a single space in the middle", () => {
      expect(formatLocalPhoneInput("9719297192")).toBe("97192 97192");
    });

    it("handles typing progressively without glitching", () => {
      expect(formatLocalPhoneInput("9")).toBe("9");
      expect(formatLocalPhoneInput("97")).toBe("97");
      expect(formatLocalPhoneInput("971")).toBe("971");
      expect(formatLocalPhoneInput("9719")).toBe("9719");
      expect(formatLocalPhoneInput("97192")).toBe("97192");
      expect(formatLocalPhoneInput("971929")).toBe("97192 9");
      expect(formatLocalPhoneInput("9719297192")).toBe("97192 97192");
    });
  });

  describe("formatPhoneDisplay", () => {
    it("formats 10 digits as +91 XXXXX XXXXX", () => {
      expect(formatPhoneDisplay("9719297192")).toBe("+91 97192 97192");
      expect(formatPhoneDisplay("+91 97192 97192")).toBe("+91 97192 97192");
    });
  });

  describe("isValidIndianMobile", () => {
    it("validates 10 digit Indian mobile numbers starting with 6,7,8,9", () => {
      expect(isValidIndianMobile("97192 97192")).toBe(true);
      expect(isValidIndianMobile("+91 97192 97192")).toBe(true);
      expect(isValidIndianMobile("88888 88888")).toBe(true);
      expect(isValidIndianMobile("77777 77777")).toBe(true);
      expect(isValidIndianMobile("66666 66666")).toBe(true);
    });

    it("rejects numbers starting with invalid digits or wrong lengths", () => {
      expect(isValidIndianMobile("12345 67890")).toBe(false);
      expect(isValidIndianMobile("55555 55555")).toBe(false);
      expect(isValidIndianMobile("97192")).toBe(false);
      expect(isValidIndianMobile("")).toBe(false);
      expect(isValidIndianMobile(null)).toBe(false);
    });
  });
});
