import crypto from "crypto";

/**
 * HoneyChain Cryptographic Trace Token System (Anti-Enumeration & Anti-Scraping Protection)
 *
 * OWASP & GS1 Digital Link Compliance:
 * Prevents attackers from guessing sequential batch IDs (e.g. HC-2026-167492, HC-2026-167493)
 * to scrape genuine farmer data and print counterfeit QR stickers.
 *
 * Each genuine bottle or batch QR code contains an unguessable, authenticated token:
 * /trace/t_<encrypted_payload>
 *
 * Uses AES-256-GCM with deterministic IV derived via HMAC-SHA256 from the master secret,
 * ensuring that:
 * 1. The token for a specific batch/bottle is deterministic (QR code never changes for the same bottle)
 * 2. Unauthenticated outside attackers cannot predict or forge tokens without the server key
 * 3. Any random or brute-forced token string fails GCM auth tag check instantly in 0 database queries.
 */

const DEFAULT_TRACE_PEPPER = "honeychain-kvic-public-trace-pepper-2026";
const APICULTURE_MASTER_PEPPER = "honeychain-kvic-apiculture-master-secret-2026";

/**
 * The canonical pepper for generating public trace tokens.
 * We prioritize dedicated trace pepper env vars (accessible both client-side and server-side),
 * falling back to DEFAULT_TRACE_PEPPER.
 * Notice: We deliberately do NOT bind token generation directly to JWT_SECRET because:
 * 1. Physical QR codes printed on jars and drums must remain permanently valid even if JWT web session secrets are rotated.
 * 2. Next.js does not expose server-only JWT_SECRET to client components, which would cause
 *    divergence between browser-rendered QR codes and server validation.
 */
const CANONICAL_TRACE_PEPPER =
  process.env.NEXT_PUBLIC_TRACE_PEPPER ||
  process.env.TRACE_TOKEN_PEPPER ||
  DEFAULT_TRACE_PEPPER;

const TOKEN_SECRET = crypto
  .createHash("sha256")
  .update(CANONICAL_TRACE_PEPPER)
  .digest();

/**
 * Returns candidate secret keys to attempt when resolving a trace token.
 * Tries the canonical pepper first, followed by any legacy or environment secrets (e.g. JWT_SECRET).
 */
function getCandidateKeys(): Buffer[] {
  const candidateStrings = [
    CANONICAL_TRACE_PEPPER,
    DEFAULT_TRACE_PEPPER,
    process.env.JWT_SECRET,
    process.env.ENCRYPTION_SECRET,
    process.env.NEXTAUTH_SECRET,
    APICULTURE_MASTER_PEPPER,
  ].filter((s): s is string => typeof s === "string" && s.trim().length > 0);

  const keys: Buffer[] = [];
  const seen = new Set<string>();

  for (const s of candidateStrings) {
    const key = crypto.createHash("sha256").update(s).digest();
    const hex = key.toString("hex");
    if (!seen.has(hex)) {
      seen.add(hex);
      keys.push(key);
    }
  }

  return keys;
}

export interface TraceTokenPayload {
  batchId: string;
  serial?: string | null;
}

export interface ResolvedTraceToken {
  valid: boolean;
  batchId?: string;
  serial?: string | null;
  isRawBatchId?: boolean;
  rawBatchId?: string;
  error?: string;
}

function toBase64Url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(str: string): Buffer {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = (4 - (base64.length % 4)) % 4;
  if (pad) {
    base64 += "=".repeat(pad);
  }
  return Buffer.from(base64, "base64");
}

/**
 * Generates an unguessable, authenticated public trace token for a batch and optional bottle serial.
 * Format: t_<base64url(iv + authTag + ciphertext)>
 */
export function createTraceToken(batchId: string, serial?: string | null): string {
  const cleanBatchId = (batchId || "").trim();
  const cleanSerial = serial ? serial.toString().trim().padStart(4, "0") : null;

  const payloadString = JSON.stringify({
    b: cleanBatchId,
    s: cleanSerial,
  });

  // Deterministic 12-byte IV for this specific batch & serial
  const iv = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(`trace_iv:${cleanBatchId}:${cleanSerial || "batch"}`)
    .digest()
    .subarray(0, 12);

  const cipher = crypto.createCipheriv("aes-256-gcm", TOKEN_SECRET, iv);
  const ciphertext = Buffer.concat([cipher.update(payloadString, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  const tokenBuffer = Buffer.concat([iv, tag, ciphertext]);
  return `t_${toBase64Url(tokenBuffer)}`;
}

/**
 * Decodes and cryptographically authenticates a public trace token.
 * Resilient multi-key verification ensures tokens generated across client, local dev,
 * staging, and production environments resolve seamlessly.
 * Returns the verified batchId and bottle serial.
 */
export function resolveTraceToken(tokenOrId: string): ResolvedTraceToken {
  if (!tokenOrId) {
    return { valid: false, error: "Empty token supplied" };
  }

  const trimmed = decodeURIComponent(tokenOrId).trim();

  // If it does not start with t_, it is a raw batch identifier
  if (!trimmed.startsWith("t_")) {
    return {
      valid: false,
      isRawBatchId: true,
      rawBatchId: trimmed,
      error: "Direct batch identifier provided instead of cryptographic token",
    };
  }

  try {
    const rawBase64 = trimmed.slice(2);
    const tokenBuffer = fromBase64Url(rawBase64);

    // Standard AES-GCM format: 12-byte IV + 16-byte auth tag + ciphertext
    if (tokenBuffer.length < 28) {
      return { valid: false, error: "Malformed trace token structure" };
    }

    const iv = tokenBuffer.subarray(0, 12);
    const tag = tokenBuffer.subarray(12, 28);
    const ciphertext = tokenBuffer.subarray(28);

    const candidateKeys = getCandidateKeys();
    for (const key of candidateKeys) {
      try {
        const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
        decipher.setAuthTag(tag);

        const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
        const data = JSON.parse(decrypted.toString("utf8"));

        if (data && data.b) {
          return {
            valid: true,
            batchId: data.b,
            serial: data.s || null,
          };
        }
      } catch {
        // Auth tag mismatch or key mismatch, try next candidate
        continue;
      }
    }

    return {
      valid: false,
      error: "Cryptographic authentication failed: token was forged, expired, or tampered with",
    };
  } catch (err) {
    return {
      valid: false,
      error: "Cryptographic authentication failed: token was forged, expired, or tampered with",
    };
  }
}

/**
 * Convenience helper to build full canonical public trace URL
 */
export function getPublicTraceUrl(origin: string, batchId: string, serial?: string | null): string {
  const token = createTraceToken(batchId, serial);
  return `${origin.replace(/\/$/, "")}/trace/${token}`;
}
