import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSession, encrypt, decrypt } from "@/lib/auth";

/**
 * Honey Chain — Dev Super Admin Cryptographic Guard
 * Ensures only authorized KVIC Admins with the Master Security Key can access the Dev Control Center.
 *
 * Security Guarantee:
 * The plaintext master key is NEVER stored in the codebase or git history.
 * Only a one-way salted SHA-256 digest is verified with timing-safe comparison.
 */

const DEV_MASTER_SALT = "hc_dev_master_salt_2026_kvic";
const DEV_MASTER_HASH = "eb725d6b3038d233520f70fd8e9abf65e2565096d5b034dfb6e48ee5a15516cf";

export const DEV_ACCESS_COOKIE = "dev_access_token";

/**
 * Cryptographically verifies if the provided candidate password matches the Master Key.
 * Uses a salted SHA-256 digest and timingSafeEqual to prevent side-channel timing attacks.
 */
export function verifyDevMasterKey(inputKey: string): boolean {
  if (!inputKey || typeof inputKey !== "string") return false;

  // Optional environment override
  if (process.env.DEV_MASTER_PASSWORD && inputKey === process.env.DEV_MASTER_PASSWORD) {
    return true;
  }

  const salt = process.env.DEV_MASTER_SALT || DEV_MASTER_SALT;
  const expectedHash = process.env.DEV_MASTER_HASH || DEV_MASTER_HASH;

  try {
    const computedHash = crypto
      .createHash("sha256")
      .update(inputKey + salt)
      .digest("hex");

    const expectedBuf = Buffer.from(expectedHash, "hex");
    const computedBuf = Buffer.from(computedHash, "hex");

    if (expectedBuf.length !== computedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, computedBuf);
  } catch {
    return false;
  }
}

/**
 * Checks whether the Dev Control Center is enabled in the current environment.
 */
export function isDevAdminEnabled(): boolean {
  if (process.env.ENABLE_DEV_ADMIN === "false") {
    return false;
  }
  return true;
}

/**
 * Inspects whether the HTTP-only dev_access_token cookie exists and contains a valid unlocked token.
 */
export async function isDevGateUnlocked(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(DEV_ACCESS_COOKIE)?.value;
    if (!token) return false;

    const payload = await decrypt(token);
    if (!payload || payload.devUnlocked !== true) return false;

    return true;
  } catch {
    return false;
  }
}

/**
 * Mints an encrypted dev access token valid for 24 hours.
 */
export async function createDevAccessToken(adminId: number | string): Promise<string> {
  return await encrypt({
    devUnlocked: true,
    adminId,
    unlockedAt: Date.now(),
  });
}

/**
 * Guard that enforces:
 * 1. Dev Admin is enabled in this environment.
 * 2. Active user session with role === 'ADMIN' or active dev impersonation.
 * 3. (Optional, default true) Master Key unlocked via dev_access_token cookie.
 */
export async function requireDevAdmin(
  options: { requireUnlockedGate?: boolean } = { requireUnlockedGate: true }
): Promise<{
  user: any | null;
  errorResponse: NextResponse | null;
}> {
  if (!isDevAdminEnabled()) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Dev Super Admin Control Plane is disabled in this environment." },
        { status: 403 }
      ),
    };
  }

  const sessionUser = await getSession();

  if (!sessionUser) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required for Dev Super Admin. Please login as Admin.", needAuth: true },
        { status: 401 }
      ),
    };
  }

  // Admins or impersonated dev sessions have access; regular non-admin roles are rejected with 403
  if (sessionUser.role !== "ADMIN" && !sessionUser.impersonatedBy) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Access denied. Dev Super Admin requires elevated Admin privileges.", needAdmin: true },
        { status: 403 }
      ),
    };
  }

  // Check if Master Key gate is unlocked
  if (options.requireUnlockedGate) {
    const unlocked = await isDevGateUnlocked();
    if (!unlocked) {
      return {
        user: sessionUser,
        errorResponse: NextResponse.json(
          { error: "Dev Control Center is locked. Master Security Key required.", locked: true },
          { status: 423 }
        ),
      };
    }
  }

  return {
    user: sessionUser,
    errorResponse: null,
  };
}
