const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("HoneyChain", function () {
  let honeyChain;
  let admin, beekeeper, processor, lab, distributor, retailer, unauthorized;

  // Role constants
  let BEEKEEPER_ROLE, PROCESSOR_ROLE, LAB_ROLE, DISTRIBUTOR_ROLE, RETAILER_ROLE, ADMIN_ROLE;

  beforeEach(async function () {
    [admin, beekeeper, processor, lab, distributor, retailer, unauthorized] =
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

    it("should emit ParticipantRegistered event", async function () {
      await expect(
        honeyChain.registerParticipant(unauthorized.address, BEEKEEPER_ROLE, "New Beekeeper")
      ).to.emit(honeyChain, "ParticipantRegistered")
        .withArgs(unauthorized.address, BEEKEEPER_ROLE, "New Beekeeper");
    });

    it("should reject registration from non-admin", async function () {
      await expect(
        honeyChain.connect(beekeeper).registerParticipant(
          unauthorized.address, BEEKEEPER_ROLE, "Hack"
        )
      ).to.be.reverted;
    });

    it("should correctly return all roles via getParticipantRole", async function () {
      const roles = await honeyChain.getParticipantRole(beekeeper.address);
      expect(roles.isAdmin).to.be.false;
      expect(roles.isBeekeeper).to.be.true;
      expect(roles.isProcessor).to.be.false;
      expect(roles.isLab).to.be.false;
      expect(roles.isDistributor).to.be.false;
      expect(roles.isRetailer).to.be.false;
    });
  });

  describe("Batch Creation", function () {
    const batchId = "HC-2026-000001";
    const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test-metadata"));
    const quantity = 18500; // 18.5 KG in grams
    const harvestTimestamp = Math.floor(Date.now() / 1000);

    it("should create a honey batch", async function () {
      const tx = await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, quantity, harvestTimestamp
      );
      await expect(tx).to.emit(honeyChain, "BatchCreated");

      expect(await honeyChain.totalBatches()).to.equal(1);
    });

    it("should store correct batch data", async function () {
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, quantity, harvestTimestamp
      );

      const batch = await honeyChain.getBatch(batchId);
      expect(batch._batchId).to.equal(batchId);
      expect(batch.beekeeper).to.equal(beekeeper.address);
      expect(batch.quantity).to.equal(quantity);
      expect(batch.metadataHash).to.equal(metadataHash);
      expect(batch.currentOwner).to.equal(beekeeper.address);
      expect(batch.status).to.equal(0); // Created
    });

    it("should reject duplicate batch IDs", async function () {
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, quantity, harvestTimestamp
      );

      await expect(
        honeyChain.connect(beekeeper).createBatch(
          batchId, metadataHash, quantity, harvestTimestamp
        )
      ).to.be.revertedWithCustomError(honeyChain, "BatchAlreadyExists");
    });

    it("should reject empty batch ID", async function () {
      await expect(
        honeyChain.connect(beekeeper).createBatch(
          "", metadataHash, quantity, harvestTimestamp
        )
      ).to.be.revertedWithCustomError(honeyChain, "InvalidBatchId");
    });

    it("should reject zero quantity", async function () {
      await expect(
        honeyChain.connect(beekeeper).createBatch(
          batchId, metadataHash, 0, harvestTimestamp
        )
      ).to.be.revertedWithCustomError(honeyChain, "InvalidQuantity");
    });

    it("should reject creation from unauthorized address", async function () {
      await expect(
        honeyChain.connect(unauthorized).createBatch(
          batchId, metadataHash, quantity, harvestTimestamp
        )
      ).to.be.reverted;
    });

    it("should reject creation from non-beekeeper role", async function () {
      await expect(
        honeyChain.connect(processor).createBatch(
          batchId, metadataHash, quantity, harvestTimestamp
        )
      ).to.be.reverted;
    });

    it("should record initial supply chain event", async function () {
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, quantity, harvestTimestamp
      );

      const history = await honeyChain.getBatchHistory(batchId);
      expect(history.length).to.equal(1);
      expect(history[0].stage).to.equal(0); // Harvest
      expect(history[0].actor).to.equal(beekeeper.address);
    });
  });

  describe("Hive Data Recording", function () {
    const batchId = "HC-2026-000001";

    beforeEach(async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
    });

    it("should record hive data", async function () {
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes("iot-data"));
      const tx = await honeyChain.connect(beekeeper).recordHiveData(
        batchId, 3420, 6700, 38400, dataHash
      );
      await expect(tx).to.emit(honeyChain, "HiveDataRecorded");
    });

    it("should store hive data history", async function () {
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes("iot-data"));
      await honeyChain.connect(beekeeper).recordHiveData(
        batchId, 3420, 6700, 38400, dataHash
      );

      const history = await honeyChain.getHiveDataHistory(batchId);
      expect(history.length).to.equal(1);
      expect(history[0].temperature).to.equal(3420);
      expect(history[0].humidity).to.equal(6700);
      expect(history[0].weight).to.equal(38400);
    });

    it("should reject hive data for nonexistent batch", async function () {
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes("iot-data"));
      await expect(
        honeyChain.connect(beekeeper).recordHiveData(
          "FAKE-001", 3420, 6700, 38400, dataHash
        )
      ).to.be.revertedWithCustomError(honeyChain, "BatchNotFound");
    });
  });

  describe("Quality Verification", function () {
    const batchId = "HC-2026-000001";

    beforeEach(async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
    });

    it("should submit passing quality test", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report"));
      const tx = await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, true);
      await expect(tx).to.emit(honeyChain, "QualityVerified");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.qualityPassed).to.be.true;
      expect(batch.qualityReportHash).to.equal(reportHash);
      expect(batch.status).to.equal(3); // QualityTested
    });

    it("should submit failing quality test", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("fail-report"));
      await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, false);

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.qualityPassed).to.be.false;
    });

    it("should reject quality test from non-lab", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("fake-report"));
      await expect(
        honeyChain.connect(beekeeper).submitQualityTest(batchId, reportHash, true)
      ).to.be.reverted;
    });

    it("should add lab testing event to supply chain history", async function () {
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report"));
      await honeyChain.connect(lab).submitQualityTest(batchId, reportHash, true);

      const history = await honeyChain.getBatchHistory(batchId);
      expect(history.length).to.equal(2); // Harvest + LabTesting
      expect(history[1].stage).to.equal(3); // LabTesting
      expect(history[1].actor).to.equal(lab.address);
    });
  });

  describe("Batch Transfer (two-step escrow)", function () {
    const batchId = "HC-2026-000001";

    beforeEach(async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
    });

    it("should transfer batch to processor via initiate + accept", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(
        batchId, processor.address, 2 // Processing
      );
      const tx = await honeyChain.connect(processor).acceptTransfer(batchId);
      await expect(tx).to.emit(honeyChain, "BatchTransferred");

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(processor.address);
      expect(batch.status).to.equal(2); // Processing
    });

    it("should allow chain of transfers", async function () {
      // Beekeeper → Processor
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);
      // Processor → Distributor
      await honeyChain.connect(processor).initiateTransfer(batchId, distributor.address, 4);
      await honeyChain.connect(distributor).acceptTransfer(batchId);
      // Distributor → Retailer
      await honeyChain.connect(distributor).initiateTransfer(batchId, retailer.address, 5);
      await honeyChain.connect(retailer).acceptTransfer(batchId);

      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(retailer.address);
      expect(batch.status).to.equal(5); // Retail
    });

    it("should reject transfer initiated by non-owner", async function () {
      await expect(
        honeyChain.connect(processor).initiateTransfer(
          batchId, distributor.address, 4
        )
      ).to.be.revertedWithCustomError(honeyChain, "NotBatchOwner");
    });

    it("should reject acceptance by address other than pending owner", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, processor.address, 2);
      await expect(
        honeyChain.connect(distributor).acceptTransfer(batchId)
      ).to.be.revertedWithCustomError(honeyChain, "NotPendingOwner");
    });

    it("should block a second transfer while one is pending", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, processor.address, 2);
      await expect(
        honeyChain.connect(beekeeper).initiateTransfer(batchId, distributor.address, 4)
      ).to.be.revertedWithCustomError(honeyChain, "TransferAlreadyPending");
    });

    it("should reject transfer for nonexistent batch", async function () {
      await expect(
        honeyChain.connect(beekeeper).initiateTransfer(
          "FAKE-001", processor.address, 2
        )
      ).to.be.revertedWithCustomError(honeyChain, "BatchNotFound");
    });

    it("should record supply chain events for transfers", async function () {
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);
      await honeyChain.connect(processor).initiateTransfer(batchId, distributor.address, 4);
      await honeyChain.connect(distributor).acceptTransfer(batchId);

      const history = await honeyChain.getBatchHistory(batchId);
      expect(history.length).to.equal(3); // Harvest + Processing + Distribution
    });
  });

  describe("Batch Verification", function () {
    const batchId = "HC-2026-000001";
    const originalMetadata = "test-metadata-original";
    let metadataHash;

    beforeEach(async function () {
      metadataHash = ethers.keccak256(ethers.toUtf8Bytes(originalMetadata));
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
    });

    it("should verify matching hash", async function () {
      const currentHash = ethers.keccak256(ethers.toUtf8Bytes(originalMetadata));
      const [verified, onChainHash] = await honeyChain.verifyBatch(batchId, currentHash);
      expect(verified).to.be.true;
      expect(onChainHash).to.equal(metadataHash);
    });

    it("should detect tampered data", async function () {
      const tamperedHash = ethers.keccak256(ethers.toUtf8Bytes("tampered-metadata"));
      const [verified] = await honeyChain.verifyBatch(batchId, tamperedHash);
      expect(verified).to.be.false;
    });

    it("should reject verification for nonexistent batch", async function () {
      await expect(
        honeyChain.verifyBatch("FAKE-001", metadataHash)
      ).to.be.revertedWithCustomError(honeyChain, "BatchNotFound");
    });
  });

  describe("Batch Queries", function () {
    it("should check batch existence", async function () {
      expect(await honeyChain.doesBatchExist("HC-2026-000001")).to.be.false;

      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        "HC-2026-000001", metadataHash, 18500, Math.floor(Date.now() / 1000)
      );

      expect(await honeyChain.doesBatchExist("HC-2026-000001")).to.be.true;
    });

    it("should return all batch IDs", async function () {
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await honeyChain.connect(beekeeper).createBatch(
        "HC-2026-000001", metadataHash, 18500, Math.floor(Date.now() / 1000)
      );
      await honeyChain.connect(beekeeper).createBatch(
        "HC-2026-000002", metadataHash, 25000, Math.floor(Date.now() / 1000)
      );

      const ids = await honeyChain.getAllBatchIds();
      expect(ids.length).to.equal(2);
      expect(ids[0]).to.equal("HC-2026-000001");
      expect(ids[1]).to.equal("HC-2026-000002");
    });

    it("should reject getBatch for nonexistent batch", async function () {
      await expect(
        honeyChain.getBatch("FAKE-001")
      ).to.be.revertedWithCustomError(honeyChain, "BatchNotFound");
    });
  });

  describe("Full Supply Chain Flow", function () {
    it("should complete entire Harvest → Lab → Distribute → Retail flow", async function () {
      const batchId = "HC-2026-FULL";
      const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("full-flow-meta"));
      const reportHash = ethers.keccak256(ethers.toUtf8Bytes("lab-report-full"));

      // 1. Beekeeper creates batch
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, 18500, Math.floor(Date.now() / 1000)
      );

      // 2. Record hive data
      const iotHash = ethers.keccak256(ethers.toUtf8Bytes("iot-snapshot"));
      await honeyChain.connect(beekeeper).recordHiveData(
        batchId, 3420, 6700, 38400, iotHash
      );

      // 3. Transfer to processor (two-step escrow)
      await honeyChain.connect(beekeeper).initiateTransfer(
        batchId, processor.address, 2 // Processing
      );
      await honeyChain.connect(processor).acceptTransfer(batchId);

      // 4. Lab verifies quality
      await honeyChain.connect(lab).submitQualityTest(
        batchId, reportHash, true
      );

      // 5. Processor transfers to distributor
      await honeyChain.connect(processor).initiateTransfer(
        batchId, distributor.address, 4 // Distribution
      );
      await honeyChain.connect(distributor).acceptTransfer(batchId);

      // 6. Distributor transfers to retailer
      await honeyChain.connect(distributor).initiateTransfer(
        batchId, retailer.address, 5 // Retail
      );
      await honeyChain.connect(retailer).acceptTransfer(batchId);

      // Verify final state
      const batch = await honeyChain.getBatch(batchId);
      expect(batch.currentOwner).to.equal(retailer.address);
      expect(batch.qualityPassed).to.be.true;
      expect(batch.status).to.equal(5); // Retail

      // Verify supply chain history
      const history = await honeyChain.getBatchHistory(batchId);
      expect(history.length).to.equal(5);
      // Harvest → Processing → LabTesting → Distribution → Retail

      // Verify tamper detection still works
      const [verified] = await honeyChain.verifyBatch(batchId, metadataHash);
      expect(verified).to.be.true;

      // Verify IoT data was recorded
      const hiveData = await honeyChain.getHiveDataHistory(batchId);
      expect(hiveData.length).to.equal(1);
    });
  });

  describe("Packaging & Merkle Unit Branching", function () {
    const batchId = "HC-2026-MERKLE";
    const rawHoneyQuantity = 18500; // 18.5 KG in grams
    const unitWeight = 1000; // 1 KG per jar
    const totalJars = 18; // 18 jars = 18,000 grams <= 18,500 grams
    const metadataHash = ethers.keccak256(ethers.toUtf8Bytes("merkle-batch-metadata"));
    const packagingDataHash = ethers.keccak256(ethers.toUtf8Bytes("packaging-lot-A1"));

    let jarSerials = [];
    let jarLeaves = [];
    let merkleTree;

    // Helper: Sort and hash pair as OpenZeppelin MerkleProof expects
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
      const root = current[0];

      function getProof(idx) {
        let proof = [];
        for (let l = 0; l < levels.length - 1; l++) {
          const level = levels[l];
          const isRight = idx % 2 === 1;
          const siblingIdx = isRight ? idx - 1 : idx + 1;
          if (siblingIdx < level.length) {
            proof.push(level[siblingIdx]);
          }
          idx = Math.floor(idx / 2);
        }
        return proof;
      }

      return { root, getProof };
    }

    beforeEach(async function () {
      // Beekeeper creates batch
      await honeyChain.connect(beekeeper).createBatch(
        batchId, metadataHash, rawHoneyQuantity, Math.floor(Date.now() / 1000)
      );
      // Transfer to processor
      await honeyChain.connect(beekeeper).initiateTransfer(batchId, processor.address, 2);
      await honeyChain.connect(processor).acceptTransfer(batchId);

      // Generate 18 child jar serials and leaves
      jarSerials = [];
      jarLeaves = [];
      for (let i = 1; i <= totalJars; i++) {
        const serial = `HC-MERKLE-J${String(i).padStart(3, "0")}`;
        jarSerials.push(serial);
        const leaf = ethers.solidityPackedKeccak256(
          ["bytes32", "string", "uint256"],
          [metadataHash, serial, unitWeight]
        );
        jarLeaves.push(leaf);
      }
      merkleTree = buildMerkleTree(jarLeaves);
    });

    it("should compute identical leaf hash on contract and off-chain", async function () {
      const serial = jarSerials[0];
      const offChainLeaf = jarLeaves[0];
      const onChainLeaf = await honeyChain.computeJarLeaf(metadataHash, serial, unitWeight);
      expect(onChainLeaf).to.equal(offChainLeaf);
    });

    it("should record packaging and anchor Merkle root", async function () {
      const tx = await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );
      await expect(tx).to.emit(honeyChain, "PackagingRecorded")
        .withArgs(batchId, processor.address, totalJars, unitWeight, merkleTree.root, packagingDataHash, await getBlockTimestamp());

      const pkg = await honeyChain.getPackagingInfo(batchId);
      expect(pkg.isPackaged).to.be.true;
      expect(pkg.totalUnits).to.equal(totalJars);
      expect(pkg.unitWeightGrams).to.equal(unitWeight);
      expect(pkg.merkleRoot).to.equal(merkleTree.root);
      expect(pkg.processor).to.equal(processor.address);
    });

    it("should reject packaging exceeding harvested quantity (Reconciliation Ceiling)", async function () {
      // 19 jars * 1000g = 19,000g > 18,500g harvest
      const excessiveJars = 19;
      await expect(
        honeyChain.connect(processor).recordPackaging(
          batchId, excessiveJars, unitWeight, merkleTree.root, packagingDataHash
        )
      ).to.be.revertedWithCustomError(honeyChain, "ReconciliationLimitExceeded");
    });

    it("should reject duplicate packaging calls", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );
      await expect(
        honeyChain.connect(processor).recordPackaging(
          batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
        )
      ).to.be.revertedWithCustomError(honeyChain, "BatchAlreadyPackaged");
    });

    it("should reject packaging from unauthorized non-processor caller", async function () {
      await expect(
        honeyChain.connect(unauthorized).recordPackaging(
          batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
        )
      ).to.be.revertedWithCustomError(honeyChain, "NotAuthorizedProcessor");
    });

    it("should verify valid serialized child jar using Merkle proof", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );

      // Verify Jar #1
      const proof1 = merkleTree.getProof(0);
      const isValid1 = await honeyChain.verifyJarUnit(batchId, jarSerials[0], unitWeight, proof1);
      expect(isValid1).to.be.true;

      // Verify Jar #18
      const proof18 = merkleTree.getProof(17);
      const isValid18 = await honeyChain.verifyJarUnit(batchId, jarSerials[17], unitWeight, proof18);
      expect(isValid18).to.be.true;
    });

    it("should reject counterfeit jar with altered serial or invalid proof", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );

      const proof1 = merkleTree.getProof(0);

      // Cloned / Fake serial with proof of Jar 1
      const isValidFake = await honeyChain.verifyJarUnit(batchId, "HC-FAKE-SERIAL", unitWeight, proof1);
      expect(isValidFake).to.be.false;

      // Jar 2 with Jar 1 proof
      const isSwappedProof = await honeyChain.verifyJarUnit(batchId, jarSerials[1], unitWeight, proof1);
      expect(isSwappedProof).to.be.false;
    });

    it("should consume single-use jar seal and burn serial against duplicate reuse", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );

      const targetSerial = jarSerials[0];
      const proof = merkleTree.getProof(0);

      expect(await honeyChain.isJarConsumed(batchId, targetSerial)).to.be.false;

      const tx = await honeyChain.connect(unauthorized).consumeJarSeal(
        batchId, targetSerial, unitWeight, proof
      );
      await expect(tx).to.emit(honeyChain, "JarSealConsumed")
        .withArgs(batchId, targetSerial, unauthorized.address, await getBlockTimestamp());

      expect(await honeyChain.isJarConsumed(batchId, targetSerial)).to.be.true;

      // Attempting to consume the same jar seal again must revert (Photocopy / Replay attack blocked)
      await expect(
        honeyChain.connect(unauthorized).consumeJarSeal(batchId, targetSerial, unitWeight, proof)
      ).to.be.revertedWithCustomError(honeyChain, "JarAlreadyConsumed");
    });

    it("should reject consuming jar seal with invalid proof", async function () {
      await honeyChain.connect(processor).recordPackaging(
        batchId, totalJars, unitWeight, merkleTree.root, packagingDataHash
      );

      const fakeProof = [ethers.ZeroHash];
      await expect(
        honeyChain.connect(unauthorized).consumeJarSeal(batchId, jarSerials[0], unitWeight, fakeProof)
      ).to.be.revertedWithCustomError(honeyChain, "InvalidMerkleProof");
    });
  });

  // Helper to get approximate block timestamp
  async function getBlockTimestamp() {
    const block = await ethers.provider.getBlock("latest");
    return block.timestamp;
  }
});
