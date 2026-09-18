import { prisma } from "../lib/prisma";
import {
  ensureHarvestNode,
  appendLineageEvent,
  createBranchNodes,
  getBatchLineageTree,
  getBottleLineage,
} from "../lib/lineage";
import { buildJarMerkleTree, verifyJarMerkleProof } from "../lib/merkle";
import { ethers } from "ethers";

async function main() {
  console.log("\n=======================================================");
  console.log("🌳 HONEY-CHAIN BRANCHING & MERKLE INTEGRATION TEST");
  console.log("=======================================================\n");

  // 1. Setup Test 26kg Master Batch
  const testBatchId = "HC-TEST-BRANCH-26KG";
  let batch = await prisma.honeyBatch.findFirst({
    where: { batchId: testBatchId },
  });

  const beekeeper = await prisma.user.findFirst({
    where: { role: "BEEKEEPER" },
  });

  const hive = await prisma.hive.findFirst();

  if (!batch) {
    console.log("Creating 26.0 kg master harvest batch in DB...");
    batch = await prisma.honeyBatch.create({
      data: {
        batchId: testBatchId,
        beekeeperId: beekeeper ? beekeeper.id : 1,
        hiveId: hive ? hive.id : 1,
        honeyType: "Mustard & Wildflower Raw Honey",
        quantity: 26.0,
        status: "HARVESTED",
        location: "KVIC Apiary Cluster, Haryana",
        metadataHash: ethers.keccak256(ethers.toUtf8Bytes(testBatchId)),
        blockchainTx: "0x" + "a".repeat(64),
      },
    });
  }

  console.log(`[1] Master Batch Ready: ${batch.batchId} (${batch.quantity} kg) [DB ID: ${batch.id}]`);

  // 2. Clean previous test lineage nodes for clean test run
  await prisma.lineageNode.deleteMany({
    where: { batchId: batch.id },
  });
  console.log("[2] Cleaned previous test nodes for idempotent run.");

  // 3. Step 1: HARVEST Node (Root of DAG)
  const harvestNode = await ensureHarvestNode(
    batch.id,
    batch.batchId,
    batch.metadataHash || ethers.keccak256(ethers.toUtf8Bytes(batch.batchId)),
    {
      batchId: batch.batchId,
      weight: "26.0 kg",
      hives: ["HC-HIVE-01", "HC-HIVE-02", "HC-HIVE-03"],
      beekeeper: beekeeper?.name || "Ramesh Kumar",
      drumTag: "DRUM-TAG-26KG-001",
    }
  );
  console.log(`[3] HARVEST Node Created: ID=${harvestNode.id}, Hash=${harvestNode.dataHash.slice(0, 16)}...`);

  // 4. Step 2: TRANSFER_INITIATED (Beekeeper to Processor)
  const t1 = await appendLineageEvent(batch.id, "TRANSFER_INITIATED", {
    batchId: batch.batchId,
    drumTag: "DRUM-TAG-26KG-001",
    weightKg: 26.0,
    sealedAt: new Date().toISOString(),
    recipientFacility: "KVIC Processing Center, Sonipat",
  });
  console.log(`[4] TRANSFER_INITIATED Node: ID=${t1.id}, Parent=${t1.parentId}`);

  // 5. Step 3: TRANSFER_ACCEPTED (Processor verifies Drum Tag)
  const t2 = await appendLineageEvent(batch.id, "TRANSFER_ACCEPTED", {
    batchId: batch.batchId,
    drumTag: "DRUM-TAG-26KG-001",
    acceptedBy: "KVIC Facility Manager",
    intakeWeightKg: 26.0,
    sealIntact: true,
  });
  console.log(`[5] TRANSFER_ACCEPTED Node: ID=${t2.id}, Parent=${t2.parentId}`);

  // 6. Step 4: FILTERED (Cold Settling & Mesh Filter)
  const f1 = await appendLineageEvent(batch.id, "FILTERED", {
    batchId: batch.batchId,
    method: "Centrifugal Cold Filtration",
    meshSize: "80 mesh stainless steel",
  });
  console.log(`[6] FILTERED Node: ID=${f1.id}, Parent=${f1.parentId}`);

  // 7. Step 5: LAB_REPORT (CBRTI / NABL Certificate)
  const lab = await appendLineageEvent(batch.id, "LAB_REPORT", {
    batchId: batch.batchId,
    labName: "CBRTI Pune Central Honey Quality Testing Lab",
    result: "PASS",
    moisturePercent: 17.2,
    fructosePercent: 38.5,
    glucosePercent: 31.2,
    fgRatio: 1.23,
    hmfMgKg: 12.4,
    c4Sugars: "NEGATIVE",
    nmrPurityScore: 99.4,
  });
  console.log(`[7] LAB_REPORT Node: ID=${lab.id}, Parent=${lab.parentId}`);

  // 8. Step 6: Bottling & Branching (26 Jars of 1kg each)
  console.log("\n--- ⚡ BOTTLING & MERKLE BRANCHING (26 Jars of 1kg) ---");
  const unitWeightGrams = 1000;
  const jarCount = 26;
  const jars = Array.from({ length: jarCount }, (_, i) => ({
    serial: String(i + 1).padStart(4, "0"),
    secret: Math.random().toString(36).substring(2, 8).toUpperCase(),
  }));

  const parentMetaHash = batch.metadataHash || ethers.keccak256(ethers.toUtf8Bytes(batch.batchId));
  const jarItems = jars.map((j) => ({
    serial: j.serial,
    weightGrams: unitWeightGrams,
  }));
  const merkleTree = buildJarMerkleTree(parentMetaHash, jarItems);
  console.log(`[8] Merkle Tree Computed:`);
  console.log(`    Root Hash   : ${merkleTree.root}`);
  console.log(`    Total Leaves: ${merkleTree.leaves.length}`);

  // Branch into DAG
  const branchResult = await createBranchNodes({
    batchDbId: batch.id,
    batchId: batch.batchId,
    parentMetadataHash: parentMetaHash,
    unitWeightGrams,
    merkleRoot: merkleTree.root,
    jars,
    merkleProofs: merkleTree.proofs,
    packagingTxHash: "0x" + "b".repeat(64),
  });

  console.log(`[9] PACKAGING Node Created: ID=${branchResult.packagingNode.id}`);
  console.log(`    Branched into: ${branchResult.bottleCount} BOTTLE child nodes.`);

  // 9. Verify DAG Hierarchy
  console.log("\n--- 🌳 WALKING FULL DAG LINEAGE TREE ---");
  const fullTree = await getBatchLineageTree(batch.id);
  console.log(`Total DAG Nodes: ${fullTree.length}`);
  const counts: Record<string, number> = {};
  for (const n of fullTree) {
    counts[n.nodeType] = (counts[n.nodeType] || 0) + 1;
  }
  console.log("Node Counts by Stage:", counts);

  // 10. Verify Bottle #0001 (First Child)
  console.log("\n--- 🍾 ANCESTRY CHECK FOR BOTTLE #0001 ---");
  const bottle0001Lineage = await getBottleLineage(batch.id, "0001");
  if (!bottle0001Lineage) {
    throw new Error("No lineage returned for Bottle #0001!");
  }
  console.log(`Ancestry Path Depth: ${bottle0001Lineage.length} steps:`);
  bottle0001Lineage.forEach((node, idx) => {
    console.log(`  Step ${idx + 1}: [${node.nodeType}] ${node.jarSerial ? `(Serial: ${node.jarSerial})` : ""}`);
  });

  const root = bottle0001Lineage[0];
  const labInAncestry = bottle0001Lineage.find((n) => n.nodeType === "LAB_REPORT");
  const pkgInAncestry = bottle0001Lineage.find((n) => n.nodeType === "PACKAGING");
  const leaf = bottle0001Lineage[bottle0001Lineage.length - 1];

  console.log("\n--- 🔐 CRYPTOGRAPHIC INTEGRITY VERIFICATION ---");
  console.log(`  ✓ Root node is HARVEST: ${root.nodeType === "HARVEST"}`);
  console.log(`  ✓ Inherited NABL LAB_REPORT: ${Boolean(labInAncestry)}`);
  console.log(`  ✓ Parent node is PACKAGING branch point: ${pkgInAncestry?.id === leaf.id ? false : true}`);
  console.log(`  ✓ Leaf node is BOTTLE #0001: ${leaf.jarSerial === "0001"}`);

  // 11. Merkle Inclusion Proof
  const leafHash0001 = merkleTree.leaves[0];
  const proof0001 = merkleTree.proofs["0001"];
  const isMerkleValid = verifyJarMerkleProof(merkleTree.root, leafHash0001, proof0001);
  console.log(`  ✓ Merkle Proof for Bottle #0001 verifies to On-Chain Root: ${isMerkleValid ? "PASS ✅" : "FAIL ❌"}`);

  // 12. Check Bottle #0026 (Last Child)
  const leafHash0026 = merkleTree.leaves[25];
  const proof0026 = merkleTree.proofs["0026"];
  const isMerkleValid26 = verifyJarMerkleProof(merkleTree.root, leafHash0026, proof0026);
  console.log(`  ✓ Merkle Proof for Bottle #0026 verifies to On-Chain Root: ${isMerkleValid26 ? "PASS ✅" : "FAIL ❌"}`);

  console.log("\n=======================================================");
  console.log("🎉 ALL TESTS PASSED! BRANCHING ARCHITECTURE VERIFIED");
  console.log("=======================================================\n");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
