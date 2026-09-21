import { getSession } from "@/lib/auth";
import { NextResponse } from "next/server";

/**
 * Honey Chain — Dev Super Admin Guard
 * Ensures only authorized developers or KVIC Admins can access the Dev Control Center.
 * In production, setting ENABLE_DEV_ADMIN="false" completely shuts off all dev endpoints.
 */

export function isDevAdminEnabled(): boolean {
  if (process.env.ENABLE_DEV_ADMIN === "false") {
    return false;
  }
  return true;
}

export async function requireDevAdmin(): Promise<{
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

  // Allow access if logged in as ADMIN or has impersonated session
  if (!sessionUser) {
    // In local development, if no session, allow read access with dev flag
    if (process.env.NODE_ENV === "development") {
      return {
        user: { id: 1, name: "Local Dev Super Admin", role: "ADMIN", email: "dev@honeychain.local" },
        errorResponse: null,
      };
    }

    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required for Dev Super Admin." },
        { status: 401 }
      ),
    };
  }

  // Admins or impersonated dev sessions have access; regular non-admin roles are rejected with 403
  if (sessionUser.role !== "ADMIN" && !sessionUser.impersonatedBy) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Access denied. Dev Super Admin requires elevated privileges." },
        { status: 403 }
      ),
    };
  }

  return {
    user: sessionUser,
    errorResponse: null,
  };
}
