const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HoneyChain", function () {
  let honeyChain;
  let admin, beekeeper, collectionCenter, processor, lab, distributor, retailer, unauthorized;

  // Role constants
  let BEEKEEPER_ROLE, PROCESSOR_ROLE, LAB_ROLE, DISTRIBUTOR_ROLE, RETAILER_ROLE, ADMIN_ROLE;

  beforeEach(async function () {
    [admin, beekeeper, collectionCenter, processor, lab, distributor, retailer, unauthorized] =
      await ethers.getSigners();

    const HoneyChain = await ethers.getContractFactory("HoneyChain");
    honeyChain = await HoneyChain.deploy();
    await honeyChain.waitForDeployment();

    // Get role constants
    ADMIN_ROLE = await honeyChain.DEFAULT_ADMIN_ROLE();
    BEEKEEPER_ROLE = await honeyChain.BEEKEEPER_ROLE();
    PROCESSOR_ROLE = await honeyChain.PROCESSOR_ROLE();
    LAB_ROLE = await honeyChain.LAB_ROLE();
    DISTRIBUTOR_ROLE = await honeyChain.DISTRIBUTOR_ROLE();
    RETAILER_ROLE = await honeyChain.RETAILER_ROLE();

    // Register participants
    await honeyChain.registerParticipant(beekeeper.address, BEEKEEPER_ROLE, "Ramesh Kumar");
    await honeyChain.registerParticipant(collectionCenter.address, PROCESSOR_ROLE, "KVIC Collection Center");
    await honeyChain.registerParticipant(processor.address, PROCESSOR_ROLE, "ABC Processing");
    await honeyChain.registerParticipant(lab.address, LAB_ROLE, "Quality Lab");
    await honeyChain.registerParticipant(distributor.address, DISTRIBUTOR_ROLE, "Honey Distributors");
    await honeyChain.registerParticipant(retailer.address, RETAILER_ROLE, "Fresh Mart");
  });

  describe("Deployment", function () {
    it("should set deployer as admin", async function () {
      expect(await honeyChain.hasRole(ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("should initialize with zero batches", async function () {
      expect(await honeyChain.totalBatches()).to.equal(0);
    });

    it("should store admin name", async function () {
      expect(await honeyChain.participantNames(admin.address)).to.equal("Admin");
    });
  });

  describe("Participant Registration", function () {
    it("should register participants with correct roles", async function () {
      expect(await honeyChain.hasRole(BEEKEEPER_ROLE, beekeeper.address)).to.be.true;
      expect(await honeyChain.hasRole(PROCESSOR_ROLE, processor.address)).to.be.true;
      expect(await honeyChain.hasRole(LAB_ROLE, lab.address)).to.be.true;
      expect(await honeyChain.hasRole(DISTRIBUTOR_ROLE, distributor.address)).to.be.true;
      expect(await honeyChain.hasRole(RETAILER_ROLE, retailer.address)).to.be.true;
    });

    it("should store participant names", async function () {
      expect(await honeyChain.participantNames(beekeeper.address)).to.equal("Ramesh Kumar");
    });

    it("should reject registration from non-admin", async function () {
      await expect(
        honeyChain
          .connect(unauthorized)
          .registerParticipant(unauthorized.address, BEEKEEPER_ROLE, "Fake")
      ).to.be.reverted;
    });

    it("should allow admin to remove a participant role", async function () {
      await honeyChain.removeParticipant(beekeeper.address, BEEKEEPER_ROLE);
      expect(await honeyChain.hasRole(BEEKEEPER_ROLE, beekeeper.address)).to.be.false;
    });
  });

  describe("Batch Creation (Harvest)", function () {
    const batchId = "HC-2026-000001";
    const quantity = 18500; // 18.5 KG in grams
    const harvestTimestamp = Math.floor(Date.now() / 1000);
    let metadataHash;

    beforeEach(async function () {
      metadataHash = ethers.keccak256(
        ethers.toUtf8Bytes(
          JSON.stringify({
            batchId,
            hive: "HIVE-001",
            type: "Mustard Honey",
            quantity: "18.5",
          })
        )
      );
    });

    it("should create a batch successfully by beekeeper", async function () {
      const tx = await honeyChain
        .connect(beekeeper)
        .createBatch(batchId, metadataHash, quantity, harvestTimestamp);

      await expect(tx)
        .to.emit(honeyChain, "BatchCreated")
        .withArgs(batchId, beekeeper.address, quantity, metadataHash, await getBlockTimestamp());

      await expect(tx)
        .to.emit(honeyChain, "HarvestRecorded")
        .withArgs(batchId, quantity, harvestTimestamp);

      const batch = await honeyChain.getBatch(batchId);
      expect(batch._batchId).to.equal(batchId);
      expect(batch.beekeeper).to.equal(beekeeper.address);
      expect(batch.quantity).to.equal(quantity);
      expect(batch.harvestTimestamp).to.equal(harvestTimestamp);
      expect(batch.metadataHash).to.equal(metadataHash);
      expect(batch.currentOwner).to.equal(beekeeper.address);
      expect(batch.status).to.equal(0); // Created
      expect(batch.qualityPassed).to.be.false;
      expect(batch.isTransferPending).to.be.false;
    });

    it("should reject batch creation from non-beekeeper", async function () {
      await expect(
        honeyChain
          .connect(unauthorized)
          .createBatch(batchId, metadataHash, quantity, harvestTimestamp)
      ).to.be.reverted;
    });

    it("should reject duplicate batch ID", async function () {
      await honeyChain
        .connect(beekeeper)
        .createBatch(batchId, metadataHash, quantity, harvestTimestamp);

      await expect(
        honeyChain
          .connect(beekeeper)
          .createBatch(batchId, metadataHash, quantity, harvestTimestamp)
      ).to.be.revertedWithCustomError(honeyChain, "BatchAlreadyExists");
    });

    it("should reject zero quantity", async function () {
      await expect(
        honeyChain
          .connect(beekeeper)
          .createBatch(batchId, metadataHash, 0, harvestTimestamp)
      ).to.be.revertedWithCustomError(honeyChain, "InvalidQuantity");
    });

    it("should record initial supply chain history event", async function () {
      await honeyChain
        .connect(beekeeper)
        .createBatch(batchId, metadataHash, quantity, harvestTimestamp);

      const history = await honeyChain.getBatchHistory(batchId);
      expect(history.length).to.equal(1);
      expect(history[0].stage).to.equal(0); // Harvest
      expect(history[0].actor).to.equal(beekeeper.address);
      expect(history[0].dataHash).to.equal(metadataHash);
    });
  });

  describe("Batch Counter", function () {
    it("should increment totalBatches on createBatch", async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test-batch-count"));
      const initialCount = await honeyChain.totalBatches();
      await honeyChain.connect(beekeeper).createBatch(
        "HC-COUNT-001", metadataHash, 10000, Math.floor(Date.now() / 1000)
      );
      const newCount = await honeyChain.totalBatches();
      expect(newCount).to.equal(initialCount + 1n);
    });
  });

  describe("Quality Verification (Lab Testing)", function () {
    const batchId = "HC-2026-000001";

    beforeEach(async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
      // Advance to Processing stage: Harvest → Collection → Processing
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, collectionCenter.address, 1);
      await honeyChain.connect(collectionCenter).acceptTransfer(batchId);
      await honeyChain.connect(collectionCenter).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);
    });

    it("should submit passing quality test and set status to QualityTested", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report-pass"));
      const tx = await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, true);
      await expect(tx).to.emit(honeyChain, "QualityVerified");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.qualityPassed).to.be.true;
      expect(batch.qualityReportHash).to.equal(reportHash);
      expect(batch.status).to.equal(3); // QualityTested
    });

    it("should submit failing quality test and set status to QualityFailed (FIX #2)", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report-fail"));
      await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, false);

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.qualityPassed).to.be.false;
      expect(batch.status).to.equal(4); // QualityFailed (dead-end)
    });

    it("should reject quality test from non-lab", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("fake-report"));
      await expect(
        honeyChain.connect(beekeeper).submitQualityTest(batchId, reportHash, true)
      ).to.be.reverted;
    });

    it("should reject quality test when batch is not in Processing status", async function () {
      const freshBatchId = "HC-2026-FRESH";
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("fresh"));
      await honeyChain.connect(beekeeper).createBatch(
        freshBatchId, metadataHash, 10000, Math.floor(Date.now() / 1000)
      );

      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report"));
      await expect(
        honeyChain.connect(lab).submitQualityTest(freshBatchId, reportHash, true)
      ).to.be.revertedWithCustomError(honeyChain, "InvalidTransition");
    });
  });

  describe("Batch Transfer (Strict Two-Step Handshake)", function () {
    const batchId = "HC-2026-000001";

    beforeEach(async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
    });

    it("should transfer bulk drum from Beekeeper to Collection Center", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(
        batchId, collectionCenter.address, 1 // Collection
      );
      const tx = await honeyChain.connect(collectionCenter).acceptTransfer(batchId);
      await expect(tx).to.emit(honeyChain, "BatchTransferred");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(collectionCenter.address);
      expect(batch.status).to.equal(1); // Collected
      expect(batch.isTransferPending).to.be.false;
    });

    it("should allow direct Beekeeper to Processor transfer (Created → Processing)", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(
        batchId, processor.address, 2 // Direct to Processing
      );
      const tx = await honeyChain.connect(processor).acceptTransfer(batchId);
      await expect(tx).to.emit(honeyChain, "BatchTransferred");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(processor.address);
      expect(batch.status).to.equal(2); // Processing
    });

    it("should reject skipping to Distribution from Created (FIX #9)", async function () {
      await expect(
        honeyChain.connect(beekeeper).initiateTransfer(
          batchId, distributor.address, 5 // Skipping to Distribution
        )
      ).to.be.revertedWithCustomError(honeyChain, "InvalidStageProgression");
    });

    it("should reject transfer to zero address (FIX #8)", async function () {
      await expect(
        honeyChain.connect(beekeeper).initiateTransfer(
          batchId, ethers.ZeroAddress, 1
        )
      ).to.be.revertedWithCustomError(honeyChain, "InvalidRecipient");
    });

    it("should reject transfer to unregistered participant (FIX #7)", async function () {
      await expect(
        honeyChain.connect(beekeeper).initiateTransfer(
          batchId, unauthorized.address, 1
        )
      ).to.be.revertedWithCustomError(honeyChain, "NotRegisteredParticipant");
    });

    it("should allow rejection/cancellation of transfer and reset pendingStage (FIX #3)", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(
        batchId, collectionCenter.address, 1
      );
      const tx = await honeyChain.connect(collectionCenter).rejectTransfer(batchId);
      await expect(tx).to.emit(honeyChain, "TransferRejected");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.isTransferPending).to.be.false;
      expect(batch.pendingOwner).to.equal(ethers.ZeroAddress);
    });
  });

  describe("Packaging & Honey Bottle Branching", function () {
    const batchId = "HC-2026-BOTTLES";
    const rawHoneyQuantity = 18500; // 18.5 KG in grams
    const unitWeight = 1000; // 1 KG per bottle
    const totalBottles = 18; // 18 bottles = 18,000g <= 18,500g
    const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("bottle-batch-metadata"));
    const packagingDataHash = ethers.keccak256(ethers.toUtf8Bytes("packaging-lot-A1"));

    let bottleSerials = [];
    let bottleLeaves = [];
    let merkleTree;

    function hashPair(a, b) {
      const bigA = BigInt(a);
      const bigB = BigInt(b);
      return bigA < bigB
        ? ethers.keccak256(ethers.concat([a, b]))
        : ethers.keccak256(ethers.concat([b, a]));
    }

    function buildMerkleTree(leaves) {
      let levels = [leaves];
      let current = leaves;
      while (current.length > 1) {
        let next = [];
        for (let i = 0; i < current.length; i += 2) {
          if (i + 1 < current.length) {
            next.push(hashPair(current[i], current[i + 1]));
          } else {
            next.push(current[i]);
          }
        }
        levels.push(next);
        current = next;
      }
      return {
        root: current[0],
        getProof: function (idx) {
          let proof = [];
          let currentIdx = idx;
          for (let l = 0; l < levels.length - 1; l++) {
            const level = levels[l];
            const isRight = currentIdx % 2 === 1;
            const siblingIdx = isRight ? currentIdx - 1 : currentIdx + 1;
            if (siblingIdx < level.length) {
              proof.push(level[siblingIdx]);
            }
            currentIdx = Math.floor(currentIdx / 2);
          }
          return proof;
        },
      };
    }

    beforeEach(async function () {
      // 1. Create bulk drum
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, rawHoneyQuantity, Math.floor(Date.now() / 1000)
      );
      // 2. Transfer: Beekeeper → Collection → Processor
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, collectionCenter.address, 1);
      await honeyChain.connect(collectionCenter).acceptTransfer(batchId);
      await honeyChain.connect(collectionCenter).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);

      // 3. Lab tests & passes quality
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-pass"));
      await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, true);

      // 4. Generate 18 child bottle serials & leaves
      bottleSerials = [];
      bottleLeaves = [];
      for (let i = 1; i <= totalBottles; i++) {
        const serial = `HC-BOTTLE-${String(i).padStart(3, "0")}`;
        bottleSerials.push(serial);
        const leaf = ethers.solidityPackedKeccak256(
          ["bytes32", "string", "uint256"],
          [metadataHash, serial, unitWeight]
        );
        bottleLeaves.push(leaf);
      }
      merkleTree = buildMerkleTree(bottleLeaves);
    });

    it("should compute identical bottle leaf hash on contract and off-chain", async function () {
      const serial = bottleSerials[0];
      const offChainLeaf = bottleLeaves[0];
      const onChainLeaf = await honeyChain.computeBottleLeaf(metadataHash, serial, unitWeight);
      expect(onChainLeaf).to.equal(offChainLeaf);
    });

    it("should record packaging and anchor Merkle root", async function () {
      const tx = await honeyChain.connect(processor).recordPackaging(
        batchId, totalBottles, unitWeight, merkleTree.root, packagingDataHash
      );
      await expect(tx).to.emit(honeyChain, "PackagingRecorded");

      const pkg = await honeyChain.getPackagingInfo(batchId);
      expect(pkg.isPackaged).to.be.true;
      expect(pkg.totalUnits).to.equal(totalBottles);
      expect(pkg.unitWeightGrams).to.equal(unitWeight);
      expect(pkg.merkleRoot).to.equal(merkleTree.root);
    });

    it("should reject packaging exceeding harvested quantity (Reconciliation Ceiling)", async function () {
      const excessiveBottles = 19; // 19,000g > 18,500g
      await expect(
        honeyChain.connect(processor).recordPackaging(
          batchId, excessiveBottles, unitWeight, merkleTree.root, packagingDataHash
        )
      ).to.be.revertedWithCustomError(honeyChain, "ReconciliationLimitExceeded");
    });

    it("should verify valid serialized child bottle using Merkle proof", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalBottles, unitWeight, merkleTree.root, packagingDataHash
      );

      const proof1 = merkleTree.getProof(0);
      const isValid1 = await honeyChain.verifyBottleUnit(batchId, bottleSerials[0], unitWeight, proof1);
      expect(isValid1).to.be.true;
    });

    it("should track bottle scan counter and GPS location telemetry without reverting", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalBottles, unitWeight, merkleTree.root, packagingDataHash
      );

      const targetSerial = bottleSerials[0];
      const proof = merkleTree.getProof(0);

      // Initially unscanned
      let info0 = await honeyChain.getBottleScanInfo(batchId, targetSerial);
      expect(info0.scanCount).to.equal(0);

      // Scan 1: Shelf browse scan in Delhi
      const tx1 = await honeyChain.connect(unauthorized).recordBottleScan(
        batchId, targetSerial, unitWeight, proof, "28.6139, 77.2090"
      );
      await expect(tx1).to.emit(honeyChain, "BottleScanned");

      let info = await honeyChain.getBottleScanInfo(batchId, targetSerial);
      expect(info.scanCount).to.equal(1);
      expect(info.lastLocation).to.equal("28.6139, 77.2090");

      // Scan 2: Another customer scans same bottle in store — DOES NOT REVERT! Counter increments to 2
      const tx2 = await honeyChain.connect(unauthorized).recordBottleScan(
        batchId, targetSerial, unitWeight, proof, "28.6139, 77.2090"
      );
      await expect(tx2).to.emit(honeyChain, "BottleScanned");

      info = await honeyChain.getBottleScanInfo(batchId, targetSerial);
      expect(info.scanCount).to.equal(2);
      expect(info.lastLocation).to.equal("28.6139, 77.2090");
    });

    it("should reject bottle scan with invalid Merkle proof", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalBottles, unitWeight, merkleTree.root, packagingDataHash
      );

      const fakeProof = [ethers.ZeroHash];
      await expect(
        honeyChain.connect(unauthorized).recordBottleScan(
          batchId, bottleSerials[0], unitWeight, fakeProof, "28.6139, 77.2090"
        )
      ).to.be.revertedWithCustomError(honeyChain, "InvalidMerkleProof");
    });
  });

  describe("Full Supply Chain Lifecycle Flow", function () {
    it("should complete entire Harvest → Collection → Processing → LabTesting → Packaging → Distribution → Retail → Completed flow", async function () {
      const batchId = "HC-2026-COMPLETE-LIFECYCLE";
      const rawHoneyQuantity = 18500;
      const unitWeight = 1000;
      const totalBottles = 18;
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("full-flow-metadata"));

      // 1. Beekeeper creates raw honey drum batch
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, rawHoneyQuantity, Math.floor(Date.now() / 1000)
      );

      // 2. Transfer: Beekeeper → Collection Center
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, collectionCenter.address, 1);
      await honeyChain.connect(collectionCenter).acceptTransfer(batchId);

      // 3. Transfer: Collection Center → Processor
      await honeyChain.connect(collectionCenter).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);

      // 4. Lab Testing
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-pass-fssai"));
      await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, true);

      // 5. Packaging (Bottles & Merkle Tree)
      const merkleRoot = ethers.keccak256(ethers.toUtf8Bytes("merkle-root"));
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalBottles, unitWeight, merkleRoot, ethers.keccak256(ethers.toUtf8Bytes("pkg-lot"))
      );

      // 6. Transfer: Processor → Distributor
      await honeyChain.connect(processor).initiateTransfer(batchId, distributor.address, 5);
      await honeyChain.connect(distributor).acceptTransfer(batchId);

      // 7. Transfer: Distributor → Retailer
      await honeyChain.connect(distributor).initiateTransfer(batchId, retailer.address, 6);
      await honeyChain.connect(retailer).acceptTransfer(batchId);

      // 8. Retailer completes final consumer sale
      const billHash = ethers.keccak256(ethers.toUtf8Bytes("consumer-bill-1234"));
      const saleTx = await honeyChain.connect(retailer).completeRetailSale(batchId, billHash);
      await expect(saleTx).to.emit(honeyChain, "ConsumerSaleCompleted");

      // Verify final batch state
      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(retailer.address);
      expect(batch.status).to.equal(8); // Completed
    });
  });

  async function getBlockTimestamp() {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
});
