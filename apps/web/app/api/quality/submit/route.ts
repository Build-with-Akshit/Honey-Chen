import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth(["LAB"]);
    if (errorResponse) return errorResponse;

    const data = await req.json();
    const { batchId, moisture, sucrose, fructose, glucose, hfmContent, result } = data;
    
    if (!batchId || !result) {
      return NextResponse.json({ error: "batchId and result are required" }, { status: 400 });
    }

    // Normalize result to canonical "PASS" or "FAIL"
    const normalizedResult = result.toUpperCase().startsWith("PASS") ? "PASS" : result.toUpperCase().startsWith("FAIL") ? "FAIL" : result.toUpperCase();
    
    const batch = await prisma.honeyBatch.findFirst({
      where: { batchId: batchId }
    });

    if (!batch) return NextResponse.json({ error: "Batch not found" }, { status: 404 });

    const qualityTest = await prisma.qualityTest.create({
      data: {
        batchId: batch.id,
        labId: user!.id,
        moisture: moisture != null ? Number(moisture) : null,
        sucrose: sucrose != null ? Number(sucrose) : null,
        fructose: fructose != null ? Number(fructose) : null,
        glucose: glucose != null ? Number(glucose) : null,
        hfmContent: hfmContent != null ? Number(hfmContent) : null,
        result: normalizedResult,
        reportHash: "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""),
      }
    });

    await prisma.honeyBatch.update({
      where: { id: batch.id },
      data: { status: "TESTED" }
    });

    const testVerdict = normalizedResult === "PASS" ? "PASSED" : "FAILED";
    const realTxHash = (data.txHash && typeof data.txHash === "string" && data.txHash.startsWith("0x") && data.txHash.length >= 64) ? data.txHash : null;
    await prisma.supplyChainEvent.create({
      data: {
        batchId: batch.id,
        stage: "LAB_TESTING",
        actorId: user!.id,
        location: `${user!.name} Laboratory`,
        notes: `Lab test ${testVerdict} - Quality tested by ${user!.name} to FSSAI standards`,
        txHash: realTxHash,
      }
    });

    return NextResponse.json({ success: true, qualityTest });
  } catch (error) {
    return NextResponse.json({ error: "Failed to submit quality test" }, { status: 500 });
  }
}
