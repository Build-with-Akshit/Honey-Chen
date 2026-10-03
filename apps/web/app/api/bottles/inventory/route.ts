import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse || !user) {
      return errorResponse || NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const userId = Number(user.id);
    const userRole = (user.role || "").toUpperCase();

    // 1. Fetch available recipients for transfer (Distributors, Wholesalers, Retailers)
    const recipients = await prisma.user.findMany({
      where: {
        id: { not: userId },
        role: { in: ["DISTRIBUTOR", "WHOLESALER", "RETAILER", "distributor", "wholesaler", "retailer"] },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        walletAddress: true,
      },
      orderBy: { name: "asc" },
    });

    // 2. Fetch bottles owned or managed by this user
    // A processor sees bottles where currentOwnerId = userId, OR bottles belonging to their batches
    const bottles = await prisma.bottleUnit.findMany({
      where:
        userRole === "ADMIN"
          ? {}
          : {
              OR: [
                { currentOwnerId: userId },
                {
                  currentOwnerId: null,
                  batch: { beekeeperId: userId },
                },
              ],
            },
      include: {
        batch: {
          select: {
            id: true,
            batchId: true,
            honeyType: true,
            location: true,
            harvestDate: true,
            quantity: true,
            beekeeper: {
              select: { id: true, name: true, role: true },
            },
          },
        },
        currentOwner: {
          select: { id: true, name: true, role: true, email: true },
        },
        custodyEvents: {
          include: {
            fromUser: { select: { id: true, name: true, role: true } },
            toUser: { select: { id: true, name: true, role: true } },
          },
          orderBy: { timestamp: "asc" },
        },
      },
      orderBy: [{ batchId: "desc" }, { serial: "asc" }],
    });

    // 3. Also fetch all bottles for batches produced by this processor to show distribution breakdown
    const allProducedBottles = await prisma.bottleUnit.findMany({
      where:
        userRole === "ADMIN"
          ? {}
          : {
              batch: { beekeeperId: userId },
            },
      include: {
        batch: {
          select: { id: true, batchId: true, honeyType: true, quantity: true },
        },
        currentOwner: {
          select: { id: true, name: true, role: true },
        },
      },
      orderBy: [{ batchId: "desc" }, { serial: "asc" }],
    });

    return NextResponse.json({
      success: true,
      bottlesInCustody: bottles,
      allProducedBottles,
      recipients,
      summary: {
        inCustodyCount: bottles.length,
        totalProducedCount: allProducedBottles.length,
        dispatchedCount: allProducedBottles.filter((b) => b.currentOwnerId && b.currentOwnerId !== userId).length,
      },
    });
  } catch (error: any) {
    console.error("[API bottles/inventory] Error:", error);
    return NextResponse.json({ error: error.message || "Failed to load bottle inventory." }, { status: 500 });
  }
}
