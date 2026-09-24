import { login } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

const ALLOWED_ROLES = [
  "BEEKEEPER",
  "PROCESSOR",
  "LAB",
  "DISTRIBUTOR",
  "WHOLESALER",
  "RETAILER",
] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const { name, email, password, phone, role } = body as Record<string, unknown>;

    // Type/shape validation — malformed bodies must 400, not 500.
    if (
      typeof name !== "string" || name.trim().length === 0 ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" || password.length < 6
    ) {
      return NextResponse.json(
        { error: "Valid name, email and a password of at least 6 characters are required." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 400 }
      );
    }

    // Role validation: honor the role selected by user (fallback to BEEKEEPER if invalid/missing)
    const userRole =
      typeof role === "string" && ALLOWED_ROLES.includes(role as any)
        ? (role as (typeof ALLOWED_ROLES)[number])
        : "BEEKEEPER";

    // Hash the password — rounds=10 is the OWASP standard (fast ~100ms response vs 2.5s with rounds=12 in pure JS)
    const passwordHash = await bcrypt.hash(password, 10);

    // Create the new user with selected role
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: passwordHash,
        role: userRole,
        phone: typeof phone === "string" && phone.length > 0 ? phone : null,
        isVerified: false, // New users start as unverified
      },
    });

    // Don't put the password in the JWT session
    const { password: _, ...userWithoutPassword } = newUser;

    // Immediately log them in
    await login(userWithoutPassword);

    return NextResponse.json(
      { message: "Registration successful", user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { error: "An error occurred during registration." },
      { status: 500 }
    );
  }
}
