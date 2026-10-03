import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const { user, errorResponse } = await requireAuth();
    if (errorResponse || !user) {
      return errorResponse || NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await request.json();
    const { bottleIds, toUserId, notes, txHash } = body;

    if (!Array.isArray(bottleIds) || bottleIds.length === 0) {
      return NextResponse.json({ error: "No bottles selected for transfer." }, { status: 400 });
    }

    if (!toUserId || typeof toUserId !== "number") {
      return NextResponse.json({ error: "Valid recipient user ID is required." }, { status: 400 });
    }

    // 1. Fetch recipient and verify role
    const recipient = await prisma.user.findUnique({
      where: { id: toUserId },
      select: { id: true, name: true, role: true, email: true, walletAddress: true },
    });

    if (!recipient) {
      return NextResponse.json({ error: "Recipient user not found." }, { status: 404 });
    }

    const validRoles = ["DISTRIBUTOR", "WHOLESALER", "RETAILER", "PROCESSOR", "ADMIN"];
    if (!validRoles.includes(recipient.role.toUpperCase())) {
      return NextResponse.json(
        { error: `Recipient role (${recipient.role}) cannot receive honey bottle custody.` },
        { status: 400 }
      );
    }

    // 2. Fetch the target bottles and verify custody ownership
    const bottles = await prisma.bottleUnit.findMany({
      where: {
        id: { in: bottleIds },
      },
      include: {
        batch: {
          select: { id: true, batchId: true, beekeeperId: true },
        },
      },
    });

    if (bottles.length !== bottleIds.length) {
      return NextResponse.json({ error: "One or more bottle IDs were not found." }, { status: 404 });
    }

    const userId = Number(user.id);
    const userRole = (user.role || "").toUpperCase();

    // Verify caller is either currentOwner, or if unset, belongs to the packaging processor/batch owner
    for (const bottle of bottles) {
      const isOwner =
        bottle.currentOwnerId === userId ||
        (!bottle.currentOwnerId && bottle.batch.beekeeperId === userId) ||
        userRole === "ADMIN";

      if (!isOwner) {
        return NextResponse.json(
          {
            error: `Unauthorized: You do not hold custody of bottle #${bottle.serial} (Batch: ${bottle.batch.batchId}).`,
          },
          { status: 403 }
        );
      }

      if (bottle.status === "SOLD") {
        return NextResponse.json(
          { error: `Bottle #${bottle.serial} has already been marked as sold to a consumer.` },
          { status: 400 }
        );
      }
    }

    // 3. Atomically transfer custody in Prisma transaction
    const result = await prisma.$transaction(async (tx) => {
      // Update bottles owner
      await tx.bottleUnit.updateMany({
        where: { id: { in: bottleIds } },
        data: {
          currentOwnerId: recipient.id,
          status: "IN_CUSTODY",
        },
      });

      // Create custody log events
      const events = await Promise.all(
        bottles.map((b) =>
          tx.bottleCustodyEvent.create({
            data: {
              bottleId: b.id,
              fromUserId: userId,
              toUserId: recipient.id,
              action: "TRANSFERRED",
              txHash: txHash || null,
              notes: notes || `Custody transferred to ${recipient.name} (${recipient.role})`,
            },
          })
        )
      );

      return events;
    });

    return NextResponse.json({
      success: true,
      transferredCount: bottles.length,
      recipient: {
        id: recipient.id,
        name: recipient.name,
        role: recipient.role,
        walletAddress: recipient.walletAddress,
      },
      txHash: txHash || null,
      events: result,
      message: `Successfully transferred ${bottles.length} bottle(s) to ${recipient.name}.`,
    });
  } catch (error: any) {
    console.error("[API bottles/transfer] Error:", error);
    return NextResponse.json({ error: error.message || "Failed to transfer bottles." }, { status: 500 });
  }
}
