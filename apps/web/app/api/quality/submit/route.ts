import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";
import { keccak256, toUtf8Bytes } from "ethers";
import { appendLineageEvent } from "@/lib/lineage";

export async function POST(req: Request) {
  try {
    const { user, errorResponse } = await requireAuth(["LAB", "ADMIN"]);
    if (errorResponse) return errorResponse;

    const data = await req.json();
    const {
      batchId,
      moisture,
      sucrose,
      fructose,
      glucose,
      hfmContent,
      hmf,
      hmfContent,
      result,
      passed,
      reportHash,
      ipfsHash,
      reportUrl,
      txHash,
    } = data;

    // Support both `result` ("PASS"|"FAIL") and `passed` (true|false)
    const rawResult = result !== undefined ? result : passed !== undefined ? passed : null;
    if (!batchId || rawResult === null || rawResult === undefined) {
      return NextResponse.json(
        { error: "batchId and test result (PASS/FAIL or passed: true/false) are required" },
        { status: 400 }
      );
    }

    // Normalize result safely without crashing on booleans or unexpected types
    let normalizedResult: "PASS" | "FAIL";
    if (typeof rawResult === "boolean") {
      normalizedResult = rawResult ? "PASS" : "FAIL";
    } else {
      const resultStr = String(rawResult).trim().toUpperCase();
      normalizedResult = resultStr.startsWith("PASS") || resultStr === "TRUE" ? "PASS" : "FAIL";
    }

    const batch = await prisma.honeyBatch.findFirst({
      where: {
        OR: [
          { batchId: String(batchId) },
          ...(!isNaN(Number(batchId)) ? [{ id: Number(batchId) }] : []),
        ],
      },
    });

    if (!batch) {
      return NextResponse.json({ error: `Batch '${batchId}' not found in registry.` }, { status: 404 });
    }

    // Resolve chemical parameters (handling HMF / hfm naming discrepancies & type conversions)
    const parsedMoisture = moisture != null && !isNaN(Number(moisture)) ? Number(moisture) : null;
    const parsedSucrose = sucrose != null && !isNaN(Number(sucrose)) ? Number(sucrose) : null;
    const parsedFructose = fructose != null && !isNaN(Number(fructose)) ? Number(fructose) : null;
    const parsedGlucose = glucose != null && !isNaN(Number(glucose)) ? Number(glucose) : null;
    const rawHmf = hfmContent ?? hmf ?? hmfContent;
    const parsedHmf = rawHmf != null && !isNaN(Number(rawHmf)) ? Number(rawHmf) : null;

    // Derive authentic cryptographic report hash:
    // 1. Explicit reportHash if provided (e.g. 0x... Keccak-256 / SHA-256 digest)
    // 2. IPFS CID if report document was uploaded to decentralized storage
    // 3. Deterministic Keccak-256 canonical hash of the structured lab parameters
    let effectiveReportHash: string;
    if (typeof reportHash === "string" && reportHash.trim().length > 0) {
      effectiveReportHash = reportHash.trim();
    } else if (typeof ipfsHash === "string" && ipfsHash.trim().length > 0) {
      effectiveReportHash = ipfsHash.trim();
    } else {
      const canonicalPayload = JSON.stringify(
        {
          batchId: batch.batchId,
          labId: user!.id,
          result: normalizedResult,
          moisture: parsedMoisture,
          sucrose: parsedSucrose,
          fructose: parsedFructose,
          glucose: parsedGlucose,
          hfmContent: parsedHmf,
        },
        Object.keys({
          batchId: batch.batchId,
          labId: user!.id,
          result: normalizedResult,
          moisture: parsedMoisture,
          sucrose: parsedSucrose,
          fructose: parsedFructose,
          glucose: parsedGlucose,
          hfmContent: parsedHmf,
        }).sort()
      );
      effectiveReportHash = keccak256(toUtf8Bytes(canonicalPayload));
    }

    // Clamp reportHash to DB column length (VarChar(66))
    if (effectiveReportHash.length > 66) {
      effectiveReportHash = keccak256(toUtf8Bytes(effectiveReportHash));
    }

    const qualityTest = await prisma.qualityTest.create({
      data: {
        batchId: batch.id,
        labId: user!.id,
        moisture: parsedMoisture,
        sucrose: parsedSucrose,
        fructose: parsedFructose,
        glucose: parsedGlucose,
        hfmContent: parsedHmf,
        result: normalizedResult,
        reportHash: effectiveReportHash,
        reportUrl: typeof reportUrl === "string" && reportUrl.trim().length > 0 ? reportUrl.trim() : null,
      },
    });

    // Update batch status: QUALITY_TESTED if passed, QUALITY_FAILED if failed
    const newStatus = normalizedResult === "PASS" ? "QUALITY_TESTED" : "QUALITY_FAILED";
    await prisma.honeyBatch.update({
      where: { id: batch.id },
      data: { status: newStatus, updatedAt: new Date() },
    });

    const testVerdict = normalizedResult === "PASS" ? "PASSED" : "FAILED";
    const realTxHash =
      txHash && typeof txHash === "string" && txHash.startsWith("0x") && txHash.length >= 64
        ? txHash
        : null;

    await prisma.supplyChainEvent.create({
      data: {
        batchId: batch.id,
        stage: "QUALITY_TESTED",
        actorId: user!.id,
        location: `${user!.name || "KVIC NABL"} Laboratory`,
        notes: `Lab test ${testVerdict} - Certified by ${user!.name || "Authorized Lab"} under FSSAI Honey Purity Standards. Report Hash: ${effectiveReportHash}`,
        txHash: realTxHash,
      },
    });

    // Auto-create lineage node for lab report to maintain complete DAG ancestry tree
    try {
      await appendLineageEvent(batch.id, "LAB_REPORT", {
        batchId: batch.batchId,
        event: "LAB_REPORT",
        result: normalizedResult,
        reportHash: effectiveReportHash,
        labId: user!.id,
        moisture: parsedMoisture,
        sucrose: parsedSucrose,
        fructose: parsedFructose,
        glucose: parsedGlucose,
        hfmContent: parsedHmf,
        txHash: realTxHash,
      });
    } catch (lineageErr) {
      console.warn("[Quality Submit] Non-fatal lineage append warning:", lineageErr);
    }

    return NextResponse.json({
      success: true,
      qualityTest,
      status: newStatus,
      reportHash: effectiveReportHash,
    });
  } catch (error) {
    console.error("[Quality Submit API] Error:", error);
    return NextResponse.json({ error: "Failed to submit quality test" }, { status: 500 });
  }
}
