import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import bcrypt from "bcryptjs";

import { formatPhoneDisplay, isValidIndianMobile } from "@/lib/phone";

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const data = await req.json();
    const { phone, currentPassword, newPassword } = data;

    // Fetch user with current password from DB
    const dbUser = await prisma.user.findUnique({
      where: { id: user!.id },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updateData: { phone?: string | null; password?: string } = {};

    // 1. Phone update
    if (phone !== undefined) {
      const trimmed = String(phone).trim();
      if (trimmed !== "") {
        if (!isValidIndianMobile(trimmed)) {
          return NextResponse.json(
            { error: "Invalid mobile number. Must be a valid 10-digit number in +91 XXXXX XXXXX format." },
            { status: 400 }
          );
        }
        updateData.phone = formatPhoneDisplay(trimmed);
      } else {
        updateData.phone = null;
      }
    }

    // 2. Password update
    if (newPassword) {
      if (typeof newPassword !== "string" || newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }

      // If user already has a password set in DB, verify current password
      if (dbUser.password) {
        if (!currentPassword) {
          return NextResponse.json(
            { error: "Current password is required to change password." },
            { status: 400 }
          );
        }

        const isBcryptHash = dbUser.password.startsWith("$2");
        const passwordMatches = isBcryptHash
          ? await bcrypt.compare(currentPassword, dbUser.password)
          : dbUser.password === currentPassword;

        if (!passwordMatches) {
          return NextResponse.json(
            { error: "Current password is incorrect." },
            { status: 400 }
          );
        }
      }

      // Hash with bcryptjs
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      updateData.password = hashedPassword;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No changes provided to update." },
        { status: 400 }
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: user!.id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: updateData.password
        ? "Password & profile details updated successfully."
        : "Profile details updated successfully.",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("[Profile Update Route] Error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
