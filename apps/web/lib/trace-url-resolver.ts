/**
 * HoneyChain Universal Trace & Verification URL Resolver
 *
 * Dynamically resolves any input format entered by a consumer or judge:
 * - Direct Batch ID: e.g. "HC-2026-520115" -> "/trace/HC-2026-520115"
 * - Full URLs: e.g. "https://domain.com/trace/HC-2026-520115" -> "/trace/HC-2026-520115"
 * - Full Bottle URLs: e.g. "https://domain.com/trace/bottle/<token>" -> "/trace/bottle/<token>"
 * - Relative paths: e.g. "trace/HC-2026-520115" or "trace/bottle/<token>"
 * - 64-char Hexadecimal Bottle Tokens: e.g. "8b1933a928e4..." -> "/trace/bottle/<token>"
 * - Encrypted trace tokens: e.g. "t_eyJ..." -> "/trace/t_eyJ..."
 */

export function resolveTraceUrl(input: string): string {
  if (!input) return "/";
  let str = input.trim();

  // 1. If it's a full URL (http://... or https://...)
  try {
    if (str.startsWith("http://") || str.startsWith("https://")) {
      const parsed = new URL(str);
      const path = parsed.pathname;
      if (path.startsWith("/trace/") || path.startsWith("/verify/")) {
        return path;
      }
      str = path.replace(/^\/+/, "");
    }
  } catch {
    // Continue with string parsing
  }

  // 2. Remove leading domain or scheme if typed without protocol
  str = str.replace(/^https?:\/\/[^\/]+\//i, "");
  str = str.replace(/^\/+/, "");

  // 3. Handle explicit paths typed by user
  if (str.startsWith("trace/bottle/")) {
    return `/${str.split("?")[0]}`;
  }
  if (str.startsWith("trace/")) {
    return `/${str.split("?")[0]}`;
  }
  if (str.startsWith("verify/")) {
    return `/${str.split("?")[0]}`;
  }

  // 4. Strip any query params if present (e.g. ?j=0009 or &j=0009)
  if (str.includes("?")) {
    str = str.split("?")[0];
  }
  if (str.includes("&")) {
    str = str.split("&")[0];
  }

  // 5. Check if user typed Batch ID together with accidental serial/hash (e.g. "HC-2026-520115 #0009"):
  const batchMatch = str.match(/^(HC-?\d{4}-?\d{6})/i);
  if (batchMatch) {
    let cleanBatch = batchMatch[1].toUpperCase();
    if (!cleanBatch.includes("-")) {
      cleanBatch = `HC-${cleanBatch.slice(2, 6)}-${cleanBatch.slice(6)}`;
    }
    return `/trace/${cleanBatch}`;
  }

  // 6. Check if it's a 32 to 64 character hexadecimal individual bottle token
  const isHexToken = /^[0-9a-fA-F]{32,64}$/.test(str);
  if (isHexToken) {
    return `/trace/bottle/${str.toLowerCase()}`;
  }

  // 7. Check if it's an encrypted token (starts with t_)
  if (str.startsWith("t_")) {
    return `/trace/${encodeURIComponent(str)}`;
  }

  // Default: Treat as batch ID / trace identifier
  return `/trace/${encodeURIComponent(str)}`;
}
