import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-guard";
import { getAdminVerificationsQueue, setUserVerificationStatus } from "@/lib/admin-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const data = await getAdminVerificationsQueue();
    return NextResponse.json(data);
  } catch (error) {
    console.error("[Admin Verifications API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch verification queue" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { errorResponse } = await requireAuth(["ADMIN"]);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const { userId, isVerified } = body;

    if (!userId || typeof isVerified !== "boolean") {
      return NextResponse.json(
        { error: "Invalid payload. userId and boolean isVerified are required." },
        { status: 400 }
      );
    }

    const updatedUser = await setUserVerificationStatus(Number(userId), isVerified);

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        role: updatedUser.role,
        isVerified: updatedUser.isVerified,
      },
    });
  } catch (error) {
    console.error("[Admin Verifications POST API] Error:", error);
    return NextResponse.json(
      { error: "Failed to update verification status" },
      { status: 500 }
    );
  }
}
