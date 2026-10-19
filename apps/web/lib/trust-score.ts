/**
 * HoneyChain — Dynamic Trust Score Calculation Engine
 * 
 * Computes a deterministic, real-time trust score (0-100) for a honey batch
 * based on verified cryptographic, biochemical, and supply chain milestones.
 * 
 * Breakdown:
 *  - Blockchain Anchor & Hash Integrity: up to 35 pts
 *  - Laboratory Spectrometry Purity Test: +30 pts (PASS) / -40 pts (FAIL)
 *  - Multi-stakeholder Custody Handshakes: up to 15 pts (5 pts per stage)
 *  - Verified Beekeeper Profile: up to 10 pts
 *  - Geotagged Apiary Origin: 10 pts
 *  - Final Retail Merkle Tree Packaging: 5 pts
 *  - Penalties: Tamper/Recall (0 pts), Adulteration cap (25 pts), Duplicate Clone cap (30 pts)
 */

export interface TrustScoreInput {
  status?: string | null;
  blockchainTx?: string | null;
  metadataHash?: string | null;
  onChainVerified?: boolean;
  hashMatch?: boolean;
  beekeeper?: {
    name?: string | null;
    isVerified?: boolean | null;
  } | null;
  location?: string | null;
  hive?: {
    location?: string | null;
  } | null;
  qualityTests?: Array<{
    result?: string | null;
    testedAt?: Date | string | null;
  }> | null;
  events?: Array<{
    stage?: string | null;
    notes?: string | null;
    location?: string | null;
  }> | null;
  bottleUnits?: Array<any> | null;
  isTampered?: boolean;
  isRecalled?: boolean;
  anomalyWarning?: boolean;
  jarCheck?: {
    status?: string | null;
  } | null;
}

export function calculateBatchTrustScore(input: TrustScoreInput): number {
  if (!input) return 50;

  // 1. Critical Disqualifiers: Tampered or Recalled batches immediately drop to 0
  const isTampered = Boolean(
    input.isTampered ||
    input.status?.toUpperCase() === "TAMPERED"
  );
  const isRecalled = Boolean(
    input.isRecalled ||
    input.status?.toUpperCase() === "RECALLED"
  );

  if (isTampered || isRecalled) {
    return 0;
  }

  // 2. Resolve Laboratory Quality Test Status
  const firstTest = input.qualityTests && input.qualityTests.length > 0 ? input.qualityTests[0] : null;
  const normalizedTestResult = firstTest?.result?.toUpperCase() || null;

  const qualityEvent = input.events?.find((e) => {
    const stageUpper = (e.stage || "").toUpperCase();
    return (
      stageUpper === "QUALITY_TESTED" ||
      stageUpper === "LAB_TESTED" ||
      stageUpper === "TESTED"
    );
  });

  const eventNotesLower = qualityEvent?.notes?.toLowerCase() || "";
  const eventLocationLower = qualityEvent?.location?.toLowerCase() || "";
  const isQualityEventFailed = Boolean(
    qualityEvent &&
    (eventNotesLower.includes("failed") ||
      eventNotesLower.includes("fail") ||
      eventLocationLower.includes("failed") ||
      eventLocationLower.includes("fail"))
  );
  const isQualityEventPassed = Boolean(qualityEvent && !isQualityEventFailed);

  const isStatusQualityFailed = input.status?.toUpperCase() === "QUALITY_FAILED";
  const isStatusQualityPassed = ["QUALITY_TESTED", "PACKED", "DISTRIBUTED", "RETAIL", "COMPLETED"].includes(
    input.status?.toUpperCase() || ""
  );

  const isQualityPassed = Boolean(
    normalizedTestResult === "PASS" ||
    (!firstTest && isQualityEventPassed) ||
    (!firstTest && !qualityEvent && isStatusQualityPassed)
  );

  const isQualityFailed = Boolean(
    normalizedTestResult === "FAIL" ||
    (!firstTest && isQualityEventFailed) ||
    isStatusQualityFailed
  );

  // 3. Compute Component Points
  let score = 0;

  // A. Blockchain Anchor & Cryptographic Metadata Hash (Max 35 pts)
  const onChainVerified = input.onChainVerified ?? Boolean(input.blockchainTx);
  const hashMatch = input.hashMatch ?? true;

  if (onChainVerified && hashMatch && input.metadataHash) {
    score += 35;
  } else if (input.metadataHash) {
    score += 25;
  } else if (input.blockchainTx) {
    score += 20;
  } else {
    score += 10;
  }

  // B. Lab Spectrometry Purity (PASS +30 pts / FAIL -40 pts)
  if (isQualityPassed) {
    score += 30;
  } else if (isQualityFailed) {
    score -= 40;
  }

  // C. Supply Chain Milestones (Max 15 pts, 5 pts per milestone)
  const eventCount = input.events?.length || (input.status === "CREATED" || input.status === "HARVESTED" ? 1 : 2);
  score += Math.min(15, eventCount * 5);

  // D. Retail Packaging & Serialization Bonus (5 pts)
  const isPackaged =
    input.status?.toUpperCase() === "PACKED" ||
    (input.bottleUnits && input.bottleUnits.length > 0);
  if (isPackaged && isQualityPassed) {
    score += 5;
  }

  // E. Registered Beekeeper Credibility (Max 10 pts)
  if (input.beekeeper?.isVerified) {
    score += 10;
  } else if (input.beekeeper) {
    score += 5;
  }

  // F. Geotagged Apiary Origin (10 pts)
  if (input.location || input.hive?.location) {
    score += 10;
  }

  // 4. Enforce Security & Integrity Ceilings
  if (input.anomalyWarning) {
    score = Math.min(45, score - 35);
  }

  if (
    input.jarCheck &&
    (input.jarCheck.status === "INVALID" || input.jarCheck.status === "CLONE_SUSPECTED")
  ) {
    score = Math.min(30, score - 40);
  }

  if (isQualityFailed) {
    score = Math.min(25, score);
  }

  return Math.max(10, Math.min(100, score));
}
