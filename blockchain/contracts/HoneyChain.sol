// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/**
 * @title HoneyChain
 * @dev Blockchain-based honey traceability and smart beekeeping management
 * @notice HoneyChain: Decentralized Apiculture Traceability & Verification Protocol
 *
 * Strict Supply-Chain Flow:
 *   Harvest (Bulk Drum) → Collection → Processing → LabTesting → Packaging (Honey Bottles) → Distribution → Retail → Completed
 *
 * Pre-packaging stage: Bulk drums transferred from Beekeeper to Collection Centre to Processor.
 * Post-packaging stage: Processor packages bulk drums into serialized honey bottles anchored via Merkle Tree.
 *
 * Ownership-transfer stages (2-step handshake via initiateTransfer / acceptTransfer):
 *   Collection, Processing, Distribution, Retail
 *
 * Non-transfer operations (performed by authorised role, no custody change):
 *   LabTesting  → submitQualityTest()  by LAB_ROLE
 *   Packaging   → recordPackaging()    by PROCESSOR_ROLE / currentOwner
 */
contract HoneyChain is AccessControl {
    // ─── Roles ───────────────────────────────────────────────────────────
    bytes32 public constant BEEKEEPER_ROLE = keccak256("BEEKEEPER_ROLE");
    bytes32 public constant PROCESSOR_ROLE = keccak256("PROCESSOR_ROLE");
    bytes32 public constant LAB_ROLE = keccak256("LAB_ROLE");
    bytes32 public constant DISTRIBUTOR_ROLE = keccak256("DISTRIBUTOR_ROLE");
    bytes32 public constant RETAILER_ROLE = keccak256("RETAILER_ROLE");

    // ─── Enums ───────────────────────────────────────────────────────────

    /// @dev Batch lifecycle status — strict linear progression
    enum BatchStatus {
        Created,        // 0 — Batch created by beekeeper (harvest recorded)
        Collected,      // 1 — Transferred to collection centre
        Processing,     // 2 — Transferred to processor
        QualityTested,  // 3 — Lab test PASSED
        QualityFailed,  // 4 — Lab test FAILED  (dead-end — batch rejected)
        Packaged,       // 5 — Processor completed packaging (Merkle root anchored)
        Distributed,    // 6 — Transferred to distributor
        Retail,         // 7 — Transferred to retailer
        Completed       // 8 — Final consumer sale recorded (permanently locked)
    }

    /// @dev Supply-chain stage — used in transfers and history events
    enum SupplyChainStage {
        Harvest,       // 0
        Collection,    // 1
        Processing,    // 2
        LabTesting,    // 3
        Packaging,     // 4
        Distribution,  // 5
        Retail         // 6
    }

    // ─── Structs ─────────────────────────────────────────────────────────
    struct HoneyBatch {
        string batchId;
        address beekeeper;
        uint256 quantity;          // in grams (18500 = 18.5 KG)
        uint256 harvestTimestamp;
        bytes32 metadataHash;     // Keccak-256 of off-chain metadata
        address currentOwner;
        BatchStatus status;
        bytes32 qualityReportHash;
        bool qualityPassed;
        uint256 createdAt;
        uint256 lastUpdated;

        // Two-Step Transfer Fields
        address pendingOwner;
        SupplyChainStage pendingStage;
        bool isTransferPending;
    }

    struct SupplyChainEvent {
        SupplyChainStage stage;
        address actor;
        uint256 timestamp;
        bytes32 dataHash;         // Hash of off-chain event details
    }

    struct PackagingInfo {
        uint256 totalUnits;          // Total retail units/bottles packaged
        uint256 unitWeightGrams;     // Net weight per unit in grams (e.g., 1000g)
        bytes32 merkleRoot;          // Merkle tree root of all serialized child bottle leaf hashes
        bytes32 packagingDataHash;   // Hash of off-chain packaging facility, batch run, lot details
        uint256 packagingTimestamp;  // Block timestamp when packaging occurred
        address processor;           // Address of processor recording packaging
        bool isPackaged;             // Flag indicating packaging completed
    }

    struct BottleScanRecord {
        uint256 scanCount;          // Total number of scans
        uint256 firstScanTimestamp; // Timestamp of first scan
        uint256 lastScanTimestamp;  // Timestamp of latest scan
        string lastLocation;        // GPS coordinates / location of latest scan
    }

    /// @dev On-chain custody record for an individual bottle
    struct BottleCustody {
        address currentOwner;       // Current custodian of this bottle
        uint256 transferCount;      // Number of times ownership changed
        uint256 lastTransferTime;   // Timestamp of last custody change
    }

    // ─── State ───────────────────────────────────────────────────────────
    mapping(string => HoneyBatch) private batches;
    mapping(string => SupplyChainEvent[]) private supplyChainHistory;
    mapping(string => PackagingInfo) public packagingRecords;
    mapping(string => mapping(string => BottleScanRecord)) public bottleScans;
    mapping(string => bool) private batchExists;
    mapping(address => string) public participantNames;

    /// @dev Bottle-level custody: batchId => bottleSerial => BottleCustody
    mapping(string => mapping(string => BottleCustody)) public bottleCustody;

    uint256 public totalBatches;

    // ─── Events ──────────────────────────────────────────────────────────
    event ParticipantRegistered(
        address indexed participant,
        bytes32 indexed role,
        string name
    );

    event BatchCreated(
        string indexed batchId,
        address indexed beekeeper,
        uint256 quantity,
        bytes32 metadataHash,
        uint256 timestamp
    );

    event HarvestRecorded(
        string indexed batchId,
        uint256 quantity,
        uint256 timestamp
    );

    event QualityVerified(
        string indexed batchId,
        address indexed lab,
        bool passed,
        bytes32 reportHash,
        uint256 timestamp
    );

    event BatchTransferred(
        string indexed batchId,
        address indexed from,
        address indexed to,
        SupplyChainStage stage,
        uint256 timestamp
    );

    event TransferInitiated(
        string indexed batchId,
        address indexed from,
        address indexed pendingTo,
        SupplyChainStage pendingStage,
        uint256 timestamp
    );

    event TransferRejected(
        string indexed batchId,
        address indexed from,
        address indexed pendingTo,
        uint256 timestamp
    );

    event ProcessingCompleted(
        string indexed batchId,
        address indexed processor,
        uint256 timestamp
    );

    event BatchReceived(
        string indexed batchId,
        address indexed receiver,
        SupplyChainStage stage,
        uint256 timestamp
    );

    event ConsumerSaleCompleted(
        string indexed batchId,
        bytes32 billHash,
        uint256 timestamp
    );

    event PackagingRecorded(
        string indexed batchId,
        address indexed processor,
        uint256 totalUnits,
        uint256 unitWeightGrams,
        bytes32 merkleRoot,
        bytes32 packagingDataHash,
        uint256 timestamp
    );

    event BottleScanned(
        string indexed batchId,
        string bottleSerial,
        address indexed scanner,
        string location,
        uint256 scanCount,
        uint256 timestamp
    );

    /// @dev Emitted when one or more serialized bottles are transferred to a new custodian
    event BottlesTransferred(
        address indexed from,
        address indexed to,
        uint256 bottleCount,
        bytes32 transferDataHash,
        uint256 timestamp
    );

    // ─── Custom Errors ───────────────────────────────────────────────────
    error BatchAlreadyExists(string batchId);
    error BatchNotFound(string batchId);
    error NotBatchOwner(string batchId, address caller);
    error InvalidQuantity();
    error InvalidBatchId();
    error InvalidTransition(BatchStatus current, BatchStatus target);
    error QualityNotVerified(string batchId);
    error BatchClosed(string batchId);
    error BatchRejected(string batchId);
    error TransferAlreadyPending(string batchId);
    error NoTransferPending(string batchId);
    error NotPendingOwner(string batchId, address caller);
    error BatchAlreadyPackaged(string batchId);
    error BatchNotPackaged(string batchId);
    error ReconciliationLimitExceeded(uint256 requestedQuantity, uint256 availableQuantity);
    error InvalidMerkleProof(string batchId, string bottleSerial);
    error NotAuthorizedProcessor(string batchId, address caller);
    error QualityAlreadyTested(string batchId);
    error NotRegisteredParticipant(address participant);
    error InvalidTransferStage(SupplyChainStage stage);
    error InvalidStageProgression(BatchStatus currentStatus, SupplyChainStage requestedStage);
    error InvalidRecipient();
    error TransferStillPending(string batchId);
    error BottleTransferLengthMismatch();
    error NotBottleOwner(string batchId, string bottleSerial, address caller);

    // ─── Modifiers ───────────────────────────────────────────────────────

    /// @dev Blocks any operation on batches that are Completed or QualityFailed
    modifier notCompleted(string calldata batchId) {
        BatchStatus s = batches[batchId].status;
        if (s == BatchStatus.Completed) revert BatchClosed(batchId);
        if (s == BatchStatus.QualityFailed) revert BatchRejected(batchId);
        _;
    }

    // ─── Constructor ─────────────────────────────────────────────────────
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        participantNames[msg.sender] = "Admin";
    }

    // ─── Admin Functions ─────────────────────────────────────────────────

    /**
     * @dev Register a participant with a specific role
     * @param participant Address of the participant
     * @param role Role to assign (use role constants)
     * @param name Display name of the participant
     */
    function registerParticipant(
        address participant,
        bytes32 role,
        string calldata name
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _grantRole(role, participant);
        participantNames[participant] = name;
        emit ParticipantRegistered(participant, role, name);
    }

    /**
     * @dev Remove a participant's role
     */
    function removeParticipant(
        address participant,
        bytes32 role
    ) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(role, participant);
    }

    // ─── Beekeeper Functions ─────────────────────────────────────────────

    /**
     * @dev Create a new honey batch
     * @param batchId Unique batch identifier (e.g., "HC-2026-000127")
     * @param metadataHash Keccak-256 hash of off-chain metadata JSON
     * @param quantity Quantity in grams
     * @param harvestTimestamp Unix timestamp of harvest
     */
    function createBatch(
        string calldata batchId,
        bytes32 metadataHash,
        uint256 quantity,
        uint256 harvestTimestamp
    ) external onlyRole(BEEKEEPER_ROLE) {
        if (bytes(batchId).length == 0) revert InvalidBatchId();
        if (batchExists[batchId]) revert BatchAlreadyExists(batchId);
        if (quantity == 0) revert InvalidQuantity();

        HoneyBatch storage batch = batches[batchId];
        batch.batchId = batchId;
        batch.beekeeper = msg.sender;
        batch.quantity = quantity;
        batch.harvestTimestamp = harvestTimestamp;
        batch.metadataHash = metadataHash;
        batch.currentOwner = msg.sender;
        batch.status = BatchStatus.Created;
        batch.createdAt = block.timestamp;
        batch.lastUpdated = block.timestamp;

        batchExists[batchId] = true;
        totalBatches++;

        // Record initial supply chain event
        supplyChainHistory[batchId].push(SupplyChainEvent({
            stage: SupplyChainStage.Harvest,
            actor: msg.sender,
            timestamp: block.timestamp,
            dataHash: metadataHash
        }));

        emit BatchCreated(batchId, msg.sender, quantity, metadataHash, block.timestamp);
        emit HarvestRecorded(batchId, quantity, harvestTimestamp);
    }

    // ─── Lab Functions ───────────────────────────────────────────────────

    /**
     * @dev Submit quality test results for a batch (ONE-TIME only)
     * @notice FIX #2 + #11: Requires Processing status. Sets QualityTested if passed,
     *         QualityFailed (dead-end) if not. Cannot be called again.
     * @param batchId Batch to verify
     * @param reportHash Keccak-256 hash of lab report
     * @param passed Whether quality test passed
     */
    function submitQualityTest(
        string calldata batchId,
        bytes32 reportHash,
        bool passed
    ) external onlyRole(LAB_ROLE) notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);

        HoneyBatch storage batch = batches[batchId];

        // FIX #11: One-time quality test — must be in Processing or Collected status
        if (batch.status != BatchStatus.Processing && batch.status != BatchStatus.Collected) {
            revert InvalidTransition(batch.status, BatchStatus.QualityTested);
        }

        batch.qualityReportHash = reportHash;
        batch.qualityPassed = passed;
        batch.lastUpdated = block.timestamp;

        // FIX Bug #2: QualityTested (passed) vs QualityFailed (failed / dead-end)
        if (passed) {
            batch.status = BatchStatus.QualityTested;
        } else {
            batch.status = BatchStatus.QualityFailed;
        }

        supplyChainHistory[batchId].push(SupplyChainEvent({
            stage: SupplyChainStage.LabTesting,
            actor: msg.sender,
            timestamp: block.timestamp,
            dataHash: reportHash
        }));

        emit QualityVerified(batchId, msg.sender, passed, reportHash, block.timestamp);
    }

    // ─── Processor & Packaging (Merkle Branching) ─────────────────────────

    /**
     * @dev Processor records packaging & unit serialization by anchoring the Merkle Tree Root
     * @notice Enforces Hard Mathematical Reconciliation Ceiling: totalUnits * unitWeightGrams <= batch.quantity
     *         Requires batch to be QualityTested (quality MUST have passed before packaging).
     *         Sets status to Packaged.
     * @param batchId Master harvest batch ID
     * @param totalUnits Number of bottles packed (e.g. 18)
     * @param unitWeightGrams Net weight of each bottle in grams (e.g. 1000)
     * @param merkleRoot Merkle Tree Root of all child bottle leaf hashes
     * @param packagingDataHash Hash of packaging facility, batch run, lot details
     */
    function recordPackaging(
        string calldata batchId,
        uint256 totalUnits,
        uint256 unitWeightGrams,
        bytes32 merkleRoot,
        bytes32 packagingDataHash
    ) external notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        HoneyBatch storage batch = batches[batchId];

        if (batch.currentOwner != msg.sender && !hasRole(PROCESSOR_ROLE, msg.sender)) {
            revert NotAuthorizedProcessor(batchId, msg.sender);
        }

        // Packaging requires quality test to have PASSED
        if (batch.status != BatchStatus.QualityTested) {
            revert InvalidTransition(batch.status, BatchStatus.Packaged);
        }

        if (packagingRecords[batchId].isPackaged) revert BatchAlreadyPackaged(batchId);
        if (totalUnits == 0 || unitWeightGrams == 0) revert InvalidQuantity();

        // Hard Mathematical Ceiling: Cannot package more honey than was physically harvested
        uint256 totalPackagedGrams = totalUnits * unitWeightGrams;
        if (totalPackagedGrams > batch.quantity) {
            revert ReconciliationLimitExceeded(totalPackagedGrams, batch.quantity);
        }

        packagingRecords[batchId] = PackagingInfo({
            totalUnits: totalUnits,
            unitWeightGrams: unitWeightGrams,
            merkleRoot: merkleRoot,
            packagingDataHash: packagingDataHash,
            packagingTimestamp: block.timestamp,
            processor: msg.sender,
            isPackaged: true
        });

        // Initialize on-chain bottle custody: all bottles start owned by the processor
        for (uint256 i = 0; i < totalUnits; i++) {
            string memory serial = _uintToSerialPadded(i + 1);
            bottleCustody[batchId][serial] = BottleCustody({
                currentOwner: msg.sender,
                transferCount: 0,
                lastTransferTime: block.timestamp
            });
        }

        // FIX: Status → Packaged (was incorrectly set to Processing before)
        batch.status = BatchStatus.Packaged;
        batch.lastUpdated = block.timestamp;

        supplyChainHistory[batchId].push(SupplyChainEvent({
            stage: SupplyChainStage.Packaging,
            actor: msg.sender,
            timestamp: block.timestamp,
            dataHash: merkleRoot
        }));

        emit PackagingRecorded(
            batchId,
            msg.sender,
            totalUnits,
            unitWeightGrams,
            merkleRoot,
            packagingDataHash,
            block.timestamp
        );
    }

    /**
     * @dev Computes the leaf hash for a serialized child bottle unit.
     * Leaf format: keccak256(abi.encodePacked(parentMetadataHash, bottleSerial, unitWeightGrams))
     */
    function computeBottleLeaf(
        bytes32 parentMetadataHash,
        string memory bottleSerial,
        uint256 unitWeightGrams
    ) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(parentMetadataHash, bottleSerial, unitWeightGrams));
    }

    /**
     * @dev Cryptographically verifies a child bottle unit against the parent batch's packaging Merkle root
     * @param batchId Master harvest batch ID
     * @param bottleSerial Child serial number (e.g. "HC-B001-B001" or "0001")
     * @param unitWeightGrams Declared unit weight in grams
     * @param merkleProof Merkle audit path proof
     * @return isValid True if mathematically proven to be part of the parent batch's packaged Merkle tree
     */
    function verifyBottleUnit(
        string calldata batchId,
        string calldata bottleSerial,
        uint256 unitWeightGrams,
        bytes32[] calldata merkleProof
    ) external view returns (bool isValid) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        PackagingInfo storage pkg = packagingRecords[batchId];
        if (!pkg.isPackaged) revert BatchNotPackaged(batchId);

        bytes32 leaf = computeBottleLeaf(batches[batchId].metadataHash, bottleSerial, unitWeightGrams);
        return MerkleProof.verify(merkleProof, pkg.merkleRoot, leaf);
    }

    /**
     * @dev Records a consumer or retailer scan of a honey bottle QR code.
     * Increments the scan counter and logs GPS location/timestamp without irreversibly locking the bottle,
     * allowing shelf verification while detecting counterfeit duplicate QR velocity across locations.
     * @notice Bottle QR is public after packaging.
     *         The Merkle proof embedded in the QR code IS the access control:
     *         only someone with the physical bottle (and its valid proof) can call this.
     *         Pre-packaging calls are blocked by the isPackaged check.
     *         Drum-level (batch) QR remains restricted through role-gated functions.
     * @param batchId Master harvest batch ID
     * @param bottleSerial Child bottle serial number
     * @param unitWeightGrams Declared unit weight in grams
     * @param merkleProof Merkle audit path proof
     * @param location GPS coordinates or city string (e.g. "28.6139, 77.2090" or "New Delhi")
     * @return currentScanCount The updated number of times this bottle has been scanned
     */
    function recordBottleScan(
        string calldata batchId,
        string calldata bottleSerial,
        uint256 unitWeightGrams,
        bytes32[] calldata merkleProof,
        string calldata location
    ) external notCompleted(batchId) returns (uint256 currentScanCount) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        PackagingInfo storage pkg = packagingRecords[batchId];
        if (!pkg.isPackaged) revert BatchNotPackaged(batchId);

        bytes32 leaf = computeBottleLeaf(batches[batchId].metadataHash, bottleSerial, unitWeightGrams);
        if (!MerkleProof.verify(merkleProof, pkg.merkleRoot, leaf)) {
            revert InvalidMerkleProof(batchId, bottleSerial);
        }

        BottleScanRecord storage record = bottleScans[batchId][bottleSerial];
        if (record.scanCount == 0) {
            record.firstScanTimestamp = block.timestamp;
        }
        record.scanCount += 1;
        record.lastScanTimestamp = block.timestamp;
        record.lastLocation = location;

        emit BottleScanned(
            batchId,
            bottleSerial,
            msg.sender,
            location,
            record.scanCount,
            block.timestamp
        );

        return record.scanCount;
    }

    // ─── Transfer Functions ──────────────────────────────────────────────

    /**
     * @dev Step 1: Initiate a transfer to next actor in supply chain
     * @notice FIX #7 + #8 + #9: Enforces strict stage ordering, registered recipient, and non-zero address.
     *
     *   Valid transfers (strict order):
     *     Created   → Collection
     *     Collected → Processing
     *     Packaged  → Distribution
     *     Distributed → Retail
     *
     *   Invalid transfer stages: Harvest, LabTesting, Packaging
     *   (those stages are handled by createBatch, submitQualityTest, recordPackaging respectively)
     */
    function initiateTransfer(
        string calldata batchId,
        address newOwner,
        SupplyChainStage stage
    ) external notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);

        // FIX Bug #8: Prevent transfer to zero address
        if (newOwner == address(0)) revert InvalidRecipient();

        // FIX Bug #7: Only registered participants can receive transfers
        if (
            !hasRole(BEEKEEPER_ROLE, newOwner) &&
            !hasRole(PROCESSOR_ROLE, newOwner) &&
            !hasRole(LAB_ROLE, newOwner) &&
            !hasRole(DISTRIBUTOR_ROLE, newOwner) &&
            !hasRole(RETAILER_ROLE, newOwner) &&
            !hasRole(DEFAULT_ADMIN_ROLE, newOwner)
        ) {
            revert NotRegisteredParticipant(newOwner);
        }

        HoneyBatch storage batch = batches[batchId];
        if (batch.currentOwner != msg.sender) revert NotBatchOwner(batchId, msg.sender);
        if (batch.isTransferPending) revert TransferAlreadyPending(batchId);

        // FIX Bug #9: Disallow non-transfer stages (handled by their own functions)
        if (
            stage == SupplyChainStage.Harvest ||
            stage == SupplyChainStage.LabTesting ||
            stage == SupplyChainStage.Packaging
        ) {
            revert InvalidTransferStage(stage);
        }

        // FIX #9: Enforce valid next-stage based on current batch status
        if (stage == SupplyChainStage.Collection) {
            if (batch.status != BatchStatus.Created) {
                revert InvalidStageProgression(batch.status, stage);
            }
        } else if (stage == SupplyChainStage.Processing) {
            // Allows both direct transfer from Beekeeper (Created) or via Collection Centre (Collected)
            if (batch.status != BatchStatus.Created && batch.status != BatchStatus.Collected) {
                revert InvalidStageProgression(batch.status, stage);
            }
        } else if (stage == SupplyChainStage.Distribution) {
            if (batch.status != BatchStatus.Packaged) {
                revert InvalidStageProgression(batch.status, stage);
            }
        } else if (stage == SupplyChainStage.Retail) {
            if (batch.status != BatchStatus.Distributed) {
                revert InvalidStageProgression(batch.status, stage);
            }
        }

        batch.pendingOwner = newOwner;
        batch.pendingStage = stage;
        batch.isTransferPending = true;
        batch.lastUpdated = block.timestamp;

        emit TransferInitiated(batchId, msg.sender, newOwner, stage, block.timestamp);
    }

    /**
     * @dev Step 2: Accept a pending transfer
     * @notice FIX #1 + #3: Handles ALL valid transfer stages and resets pendingStage
     */
    function acceptTransfer(string calldata batchId) external notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);

        HoneyBatch storage batch = batches[batchId];
        if (!batch.isTransferPending) revert NoTransferPending(batchId);
        if (batch.pendingOwner != msg.sender) revert NotPendingOwner(batchId, msg.sender);

        address previousOwner = batch.currentOwner;
        address newOwner = batch.pendingOwner;
        SupplyChainStage stage = batch.pendingStage;

        // Clear pending state
        batch.currentOwner = newOwner;
        batch.pendingOwner = address(0);
        batch.pendingStage = SupplyChainStage.Harvest; // FIX Bug #3: Reset pendingStage
        batch.isTransferPending = false;
        batch.lastUpdated = block.timestamp;

        // FIX Bug #1: Update status for ALL valid transfer stages
        if (stage == SupplyChainStage.Collection) {
            batch.status = BatchStatus.Collected;
        } else if (stage == SupplyChainStage.Processing) {
            batch.status = BatchStatus.Processing;
            emit ProcessingCompleted(batchId, newOwner, block.timestamp);
        } else if (stage == SupplyChainStage.Distribution) {
            batch.status = BatchStatus.Distributed;
        } else if (stage == SupplyChainStage.Retail) {
            batch.status = BatchStatus.Retail;
        }

        supplyChainHistory[batchId].push(SupplyChainEvent({
            stage: stage,
            actor: newOwner,
            timestamp: block.timestamp,
            dataHash: bytes32(0) // Hash will be captured off-chain if needed
        }));

        emit BatchTransferred(batchId, previousOwner, newOwner, stage, block.timestamp);
        emit BatchReceived(batchId, newOwner, stage, block.timestamp);
    }

    /**
     * @dev Reject/Cancel a pending transfer
     * @notice FIX #3: Also resets pendingStage
     */
    function rejectTransfer(string calldata batchId) external notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);

        HoneyBatch storage batch = batches[batchId];
        if (!batch.isTransferPending) revert NoTransferPending(batchId);

        // Either current owner (cancel) or pending owner (reject) can call this
        if (msg.sender != batch.currentOwner && msg.sender != batch.pendingOwner) {
            revert NotPendingOwner(batchId, msg.sender);
        }

        address pendingTo = batch.pendingOwner;
        batch.pendingOwner = address(0);
        batch.pendingStage = SupplyChainStage.Harvest; // FIX Bug #3: Reset pendingStage
        batch.isTransferPending = false;
        batch.lastUpdated = block.timestamp;

        emit TransferRejected(batchId, batch.currentOwner, pendingTo, block.timestamp);
    }

    /**
     * @dev Retailer records the final consumer sale, locking the batch permanently
     * @notice FIX #10: Cannot complete sale while a transfer is still pending
     * @param batchId Batch that was sold
     * @param billHash Keccak-256 hash of the consumer bill / receipt details
     */
    function completeRetailSale(
        string calldata batchId,
        bytes32 billHash
    ) external onlyRole(RETAILER_ROLE) notCompleted(batchId) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);

        HoneyBatch storage batch = batches[batchId];
        if (batch.currentOwner != msg.sender) revert NotBatchOwner(batchId, msg.sender);
        if (batch.status != BatchStatus.Retail) revert InvalidTransition(batch.status, BatchStatus.Completed);

        // FIX Bug #10: Block sale while a transfer is still pending
        if (batch.isTransferPending) revert TransferStillPending(batchId);

        // Lock the batch
        batch.status = BatchStatus.Completed;
        batch.lastUpdated = block.timestamp;

        // Add final supply chain event
        supplyChainHistory[batchId].push(SupplyChainEvent({
            stage: SupplyChainStage.Retail, // Final stage
            actor: msg.sender,
            timestamp: block.timestamp,
            dataHash: billHash
        }));

        emit ConsumerSaleCompleted(batchId, billHash, block.timestamp);
    }

    // ─── View Functions ──────────────────────────────────────────────────

    /**
     * @dev Get batch details (public — consumer verification)
     */
    function getBatch(string calldata batchId) external view returns (
        string memory _batchId,
        address beekeeper,
        uint256 quantity,
        uint256 harvestTimestamp,
        bytes32 metadataHash,
        address currentOwner,
        BatchStatus status,
        bytes32 qualityReportHash,
        bool qualityPassed,
        uint256 createdAt,
        address pendingOwner,
        bool isTransferPending
    ) {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        HoneyBatch storage batch = batches[batchId];

        return (
            batch.batchId,
            batch.beekeeper,
            batch.quantity,
            batch.harvestTimestamp,
            batch.metadataHash,
            batch.currentOwner,
            batch.status,
            batch.qualityReportHash,
            batch.qualityPassed,
            batch.createdAt,
            batch.pendingOwner,
            batch.isTransferPending
        );
    }

    /**
     * @dev Get supply chain history for a batch
     */
    function getBatchHistory(string calldata batchId)
        external view returns (SupplyChainEvent[] memory)
    {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        return supplyChainHistory[batchId];
    }

    /**
     * @dev Verify batch integrity by comparing metadata hash
     * @param batchId Batch to verify
     * @param currentHash Current computed hash of metadata
     * @return verified Whether hashes match (true = not tampered)
     * @return onChainHash The hash stored on blockchain
     */
    function verifyBatch(string calldata batchId, bytes32 currentHash)
        external view returns (bool verified, bytes32 onChainHash)
    {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        HoneyBatch storage batch = batches[batchId];
        onChainHash = batch.metadataHash;
        verified = (onChainHash == currentHash);
    }

    /**
     * @dev Get packaging information and Merkle root for a batch
     */
    function getPackagingInfo(string calldata batchId)
        external
        view
        returns (
            uint256 totalUnits,
            uint256 unitWeightGrams,
            bytes32 merkleRoot,
            bytes32 packagingDataHash,
            uint256 packagingTimestamp,
            address processor,
            bool isPackaged
        )
    {
        if (!batchExists[batchId]) revert BatchNotFound(batchId);
        PackagingInfo storage pkg = packagingRecords[batchId];
        return (
            pkg.totalUnits,
            pkg.unitWeightGrams,
            pkg.merkleRoot,
            pkg.packagingDataHash,
            pkg.packagingTimestamp,
            pkg.processor,
            pkg.isPackaged
        );
    }

    /**
     * @dev Get scan telemetry for a specific honey bottle
     */
    function getBottleScanInfo(
        string calldata batchId,
        string calldata bottleSerial
    )
        external
        view
        returns (
            uint256 scanCount,
            uint256 firstScanTimestamp,
            uint256 lastScanTimestamp,
            string memory lastLocation
        )
    {
        BottleScanRecord storage record = bottleScans[batchId][bottleSerial];
        return (
            record.scanCount,
            record.firstScanTimestamp,
            record.lastScanTimestamp,
            record.lastLocation
        );
    }

    /**
     * @dev Check if a batch exists
     */
    function doesBatchExist(string calldata batchId) external view returns (bool) {
        return batchExists[batchId];
    }

    // ─── Bottle-Level Custody Transfer ───────────────────────────────────

    /**
     * @dev Transfer custody of multiple bottles (from potentially different batches)
     *      to a new owner in a SINGLE transaction.
     *      Validates each bottle's current on-chain owner matches msg.sender.
     * @param batchIds Array of parent batch IDs (one per bottle)
     * @param bottleSerials Array of bottle serial numbers (parallel to batchIds)
     * @param recipient Address of the new custodian
     * @param transferDataHash Hash of off-chain transfer metadata (notes, invoice, etc.)
     */
    function transferBottles(
        string[] calldata batchIds,
        string[] calldata bottleSerials,
        address recipient,
        bytes32 transferDataHash
    ) external {
        if (batchIds.length != bottleSerials.length) revert BottleTransferLengthMismatch();
        if (batchIds.length == 0) revert InvalidQuantity();
        if (recipient == address(0)) revert InvalidRecipient();

        // Recipient must be a registered participant
        if (
            !hasRole(BEEKEEPER_ROLE, recipient) &&
            !hasRole(PROCESSOR_ROLE, recipient) &&
            !hasRole(LAB_ROLE, recipient) &&
            !hasRole(DISTRIBUTOR_ROLE, recipient) &&
            !hasRole(RETAILER_ROLE, recipient) &&
            !hasRole(DEFAULT_ADMIN_ROLE, recipient)
        ) {
            revert NotRegisteredParticipant(recipient);
        }

        for (uint256 i = 0; i < batchIds.length; i++) {
            string calldata bId = batchIds[i];
            string calldata serial = bottleSerials[i];

            if (!batchExists[bId]) revert BatchNotFound(bId);
            if (!packagingRecords[bId].isPackaged) revert BatchNotPackaged(bId);

            BottleCustody storage custody = bottleCustody[bId][serial];
            // Bottle must have been initialized (owner != address(0))
            // and caller must be the current owner
            if (custody.currentOwner != msg.sender) {
                revert NotBottleOwner(bId, serial, msg.sender);
            }

            // Transfer custody on-chain
            custody.currentOwner = recipient;
            custody.transferCount += 1;
            custody.lastTransferTime = block.timestamp;
        }

        emit BottlesTransferred(
            msg.sender,
            recipient,
            batchIds.length,
            transferDataHash,
            block.timestamp
        );
    }

    /**
     * @dev Get bottle custody info (current owner, transfer count, last transfer time)
     */
    function getBottleCustody(
        string calldata batchId,
        string calldata bottleSerial
    ) external view returns (
        address currentOwner,
        uint256 transferCount,
        uint256 lastTransferTime
    ) {
        BottleCustody storage custody = bottleCustody[batchId][bottleSerial];
        return (custody.currentOwner, custody.transferCount, custody.lastTransferTime);
    }

    // ─── Internal Helpers ────────────────────────────────────────────────

    /**
     * @dev Converts a uint to a zero-padded 4-digit serial string (e.g. 1 → "0001")
     */
    function _uintToSerialPadded(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0000";
        bytes memory digits = new bytes(4);
        for (uint256 i = 4; i > 0; i--) {
            digits[i - 1] = bytes1(uint8(48 + (value % 10)));
            value /= 10;
        }
        return string(digits);
    }

}
