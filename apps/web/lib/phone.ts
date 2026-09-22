/**
 * Indian Mobile Number Formatter & Validator (+91 XXXXX XXXXX)
 */

/**
 * Extracts 10-digit mobile number digits, safely stripping +91, 0, or non-digits.
 */
export function extractPhoneDigits(input: string | null | undefined): string {
  if (!input) return "";
  let digits = input.replace(/\D/g, "");

  // If user pasted with 91 prefix (12 digits) or 0 prefix (11 digits):
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  } else if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }

  // Keep maximum 10 mobile digits
  return digits.slice(0, 10);
}

/**
 * Realtime input formatter for phone fields.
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
