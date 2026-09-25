import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: {
        role: {
          in: [
            "BEEKEEPER",
            "PROCESSOR",
            "LAB",
            "DISTRIBUTOR",
            "WHOLESALER",
            "RETAILER",
            "ADMIN",
          ],
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        walletAddress: true,
      },
      orderBy: { id: "asc" },
    });

    return NextResponse.json({ accounts: users });
  } catch (err) {
    console.error("Failed to fetch demo accounts:", err);
    return NextResponse.json({ accounts: [] }, { status: 500 });
  }
}
