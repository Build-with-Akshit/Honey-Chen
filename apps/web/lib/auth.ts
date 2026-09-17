import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

/**
 * JWT secret from the runtime environment. A predictable production fallback
 * would allow forged sessions, so production refuses to authenticate until a
 * real secret is configured. Local development retains an explicit demo-only
 * fallback to keep the prototype easy to run.
 */
function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (secret) return new TextEncoder().encode(secret);

  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be configured in production.");
  }

  console.warn(
    "[auth] JWT_SECRET not set — using a development-only fallback. Set JWT_SECRET before production launch."
  );
  return new TextEncoder().encode("dev-only-honeychain-secret-do-not-ship");
}

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function decrypt(input: string): Promise<any> {
  const { payload } = await jwtVerify(input, getSecretKey(), {
    algorithms: ["HS256"],
  });
  return payload;
}

export async function login(user: any) {
  const session = await encrypt({ user, time: new Date().getTime() });
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day
  
  (await cookies()).set("session", session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    priority: "high",
    path: "/",
  });
}

export async function logout() {
  (await cookies()).set("session", "", {
    expires: new Date(0),
    httpOnly: true,
    path: "/",
  });
}

export async function getSession() {
  const session = (await cookies()).get("session")?.value;
  if (!session) return null;
  
  try {
    const parsed = await decrypt(session);
    return parsed.user;
  } catch (error) {
    return null;
  }
}
