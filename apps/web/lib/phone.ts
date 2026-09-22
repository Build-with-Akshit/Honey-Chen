/**
 * Indian Mobile Number Formatter & Validator (+91 XXXXX XXXXX)
 */

/**
 * Extracts 10-digit mobile number digits, safely stripping +91, 0, or non-digits.
 */
export function extractPhoneDigits(input: string | null | undefined): string {
  if (!input) return "";
  let str = input.trim();

  // 1. Explicit country code with plus: "+91", "+ 91", or just "+"
  if (/^\+\s*91[\s\-\.]*/.test(str)) {
    str = str.replace(/^\+\s*91[\s\-\.]*/, "");
  } else if (/^91[\s\-\.]+/.test(str)) {
    // "91 " followed by space or separator
    str = str.replace(/^91[\s\-\.]+/, "");
  } else if (/^\+/.test(str)) {
    str = str.replace(/^\+/, "");
  }

  // 2. Extract digits only
  let digits = str.replace(/\D/g, "");

  // 3. If user entered 11 digits starting with 0 (e.g. 09719297192)
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  // 4. If user entered 12 digits starting with 91 (e.g. 919719297192)
  else if (digits.length >= 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }

  // Keep maximum 10 mobile digits
  return digits.slice(0, 10);
}

/**
 * Formats digits into local 10-digit format: "XXXXX XXXXX" (ideal for inputs with fixed +91 badge)
 */
export function formatLocalPhoneInput(value: string): string {
  if (!value || !value.trim()) return "";
  const digits = extractPhoneDigits(value);

  if (digits.length === 0) return "";
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
}

/**
 * Realtime input formatter for phone fields when +91 is embedded.
 * Formats digits strictly into: "+91 XXXXX XXXXX"
 */
export function formatPhoneInput(value: string): string {
  if (!value || !value.trim()) return "";
  const digits = extractPhoneDigits(value);

  if (digits.length === 0) return "";
  if (digits.length <= 5) {
    return `+91 ${digits}`;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
}

/**
 * Display formatter for database values or labels.
 * If phone is valid 10-digit, formats as "+91 XXXXX XXXXX".
 */
export function formatPhoneDisplay(value: string | null | undefined, fallback: string = "—"): string {
  if (!value || !value.trim()) return fallback;
  const digits = extractPhoneDigits(value);
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5, 10)}`;
  }
  // Return trimmed original if non-standard or partial
  return value.trim();
}

/**
 * Validates whether the phone string corresponds to a valid 10-digit Indian mobile number.
 * Valid Indian mobile numbers begin with digits 6, 7, 8, or 9.
 */
export function isValidIndianMobile(value: string | null | undefined): boolean {
  if (!value) return false;
  const digits = extractPhoneDigits(value);
  return digits.length === 10 && /^[6-9]\d{9}$/.test(digits);
}
