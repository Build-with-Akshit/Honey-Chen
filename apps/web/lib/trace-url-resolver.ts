/**
 * HoneyChain Universal Trace & Verification URL Resolver
 *
 * Dynamically resolves any input format entered by a consumer or judge:
 * - Direct Batch ID: e.g. "HC-2026-520115" -> "/trace/HC-2026-520115"
 * - Batch ID with query: e.g. "HC-2026-520115?j=0009" -> "/trace/HC-2026-520115?j=0009"
 * - Batch with serial format: e.g. "HC-2026-520115 #0009" or "HC-2026-520115/0009" -> "/trace/HC-2026-520115?j=0009"
 * - Full URLs: e.g. "https://domain.com/trace/HC-2026-520115?j=0009" -> "/trace/HC-2026-520115?j=0009"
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
      const search = parsed.search; // preserves ?j=0009 or ?serial=0009
      if (path.startsWith("/trace/") || path.startsWith("/verify/")) {
        return `${path}${search}`;
      }
      // If path has segments, strip domain and use remaining path
      str = `${path.replace(/^\/+/, "")}${search}`;
    }
  } catch {
    // Continue with string parsing
  }

  // 2. Remove leading domain or scheme if typed without protocol
  str = str.replace(/^https?:\/\/[^\/]+\//i, "");
  str = str.replace(/^\/+/, "");

  // 3. Handle explicit paths typed by user
  if (str.startsWith("trace/bottle/")) {
    return `/${str}`;
  }
  if (str.startsWith("trace/")) {
    return `/${str}`;
  }
  if (str.startsWith("verify/")) {
    return `/${str}`;
  }

  // 4. Extract query params if present (e.g. "HC-2026-520115?j=0009" or "&j=0009")
  let query = "";
  if (str.includes("?")) {
    const parts = str.split("?");
    str = parts[0];
    query = `?${parts.slice(1).join("?")}`;
  } else if (str.includes("&j=") || str.includes("&serial=")) {
    const parts = str.split("&");
    str = parts[0];
    query = `?${parts.slice(1).join("&")}`;
  }

  // 5. Check if user typed Batch ID together with a bottle serial:
  // e.g. "HC-2026-520115 #0009", "HC-2026-520115 0009", "HC-2026-520115/0009"
  const batchSerialMatch = str.match(/^(HC-?\d{4}-?\d{6})[\s\/#_-]+(\d{1,4})$/i);
  if (batchSerialMatch) {
    let cleanBatch = batchSerialMatch[1].toUpperCase();
    if (!cleanBatch.includes("-")) {
      cleanBatch = `HC-${cleanBatch.slice(2, 6)}-${cleanBatch.slice(6)}`;
    }
    const cleanSerial = batchSerialMatch[2].padStart(4, "0");
    return `/trace/${cleanBatch}?j=${cleanSerial}`;
  }

  // 6. Check if it's a 32 to 64 character hexadecimal individual bottle token
  const isHexToken = /^[0-9a-fA-F]{32,64}$/.test(str);
  if (isHexToken) {
    return `/trace/bottle/${str.toLowerCase()}`;
  }

  // 7. Check if it's an encrypted token (starts with t_)
  if (str.startsWith("t_")) {
    return `/trace/${encodeURIComponent(str)}${query}`;
  }

  // 8. Check if it's a standard Batch ID (e.g. HC-2026-520115 or HC2026520115)
  if (/^HC-?\d{4}-?\d{6}$/i.test(str)) {
    let cleanBatch = str.toUpperCase();
    if (!cleanBatch.includes("-")) {
      cleanBatch = `HC-${cleanBatch.slice(2, 6)}-${cleanBatch.slice(6)}`;
    }
    return `/trace/${cleanBatch}${query}`;
  }

  // 9. If query exists and str is not empty:
  if (query) {
    return `/trace/${encodeURIComponent(str)}${query}`;
  }

  // Default: Treat as batch ID / trace identifier
  return `/trace/${encodeURIComponent(str)}`;
}
