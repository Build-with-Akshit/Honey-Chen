# Honey Chain — Architecture Document

## System Overview

Honey Chain is a blockchain-based honey traceability and smart beekeeping management system. It combines blockchain (Solidity/Ethereum), IoT sensor monitoring, and AI analytics to provide end-to-end transparency from hive to consumer.

## Core Principles

1. **Blockchain stores hashes, not data** — Only batch IDs, metadata hashes, ownership, and event hashes go on-chain. All large/detailed data lives in PostgreSQL.
2. **Tamper detection via canonical hash comparison** — Keccak-256 of a versioned canonical metadata payload is stored on-chain at creation. Any later modification to protected fields produces a different hash → tamper detected.
3. **IoT architecture-agnostic** — The simulator and real ESP32 hardware POST to the same API endpoint. The frontend doesn't know or care which is the data source.
4. **AI predictions are labeled honestly** — All AI outputs are described as "AI-assisted predictions/indicators", not certified diagnoses.
5. **Layered Verification & Traceability (Role-Agnostic Access)**:
   - **Public Consumer (`/trace/bottle/[token]`)** — No login needed. Scanned from individual retail honey bottles. Verifies Merkle tree leaf inclusion, botanical floral origin, harvest details, and quality pass status.
   - **Factory & Processing Floor (`/trace/[code]`)** — Public quick-lookup (no login needed). Used by factory workers and processing plant handlers scanning raw bulk drums to immediately check batch processing status (Harvested? Lab Tested: Pass/Fail? Packaging readiness?).
   - **Internal Stakeholder & Auditor Ledger (`/verify/[batchId]`)** — Authentication required. Comprehensive cryptographic audit ledger for KVIC officials, certification auditors, and authorized stakeholders to inspect on-chain signatures, Keccak-256 metadata roots, and raw compliance reports.

## Data Flow

```
Beekeeper (MetaMask)
    │
    ├── Creates Hive (Database)
    ├── IoT Simulator/ESP32 → POST /api/iot/readings → Database
    ├── AI Service analyzes readings → Health/Risk/Productivity
    │
    └── Creates Honey Batch
         ├── Metadata → Database
         ├── Keccak-256(canonical metadata) → Blockchain (via MetaMask tx)
         │
         └── Supply Chain Flow:
              Beekeeper → Collection → Processor → Lab → Packaging → Distributor → Retailer
              │
              ├── [1] Bulk Drum Tag → Factory Workers Scan:
              │    └── /trace/[code] (Public, No Login Required)
              │         ├── Checks Batch Processing Status on the floor
              │         └── Shows Lab Test Verdict (PASS/FAIL) & Packaging State
              │
              ├── [2] Serialized Jar Label → Public Consumer Scans:
              │    └── /trace/bottle/[token] (Public, No Login Required)
              │         ├── Validates Merkle Proof against on-chain Merkle Root
              │         └── Shows Authenticity Verdict ✓, Provenance Passport & Floral Origin
              │
              └── [3] Quality/KVIC Inspector → Audit Inspection:
                   └── /verify/[batchId] (Protected, Login Required)
                        ├── Authenticated Audit Ledger with Full Event Trail
                        ├── Raw Hashes, Cryptographic Signatures & IPFS Lab Reports
                        └── Full Multi-party Custody Chain
```

## Smart Contract: HoneyChain.sol

### Roles (OpenZeppelin AccessControl)
- `DEFAULT_ADMIN_ROLE` — Platform admin
- `BEEKEEPER_ROLE` — Creates batches, records hive data
- `PROCESSOR_ROLE` — Receives and processes honey
- `LAB_ROLE` — Submits quality test results
- `DISTRIBUTOR_ROLE` — Distribution logistics
- `RETAILER_ROLE` — Final point of sale

### On-Chain Data
- Batch ID
- Beekeeper address
- Quantity
- Harvest timestamp
- Metadata hash (Keccak-256 of canonical metadata)
- Current owner address
- Status enum
- Quality report hash
- Supply chain event history

### Key Events
- BatchCreated, HarvestRecorded, QualityVerified
- BatchTransferred, ProcessingCompleted, BatchReceived

## Database Schema

All detailed data lives in PostgreSQL via Prisma ORM:
- users, clusters, hives, sensor_readings
- honey_batches, quality_tests, supply_chain_events, ai_predictions

## Unified Serverless Architecture (Next.js App Router)

Honey Chain abandons the traditional Express.js monolithic server in favor of a modern **Serverless API Architecture** using the Next.js App Router (`apps/web/app/api/*`). 

**Why this approach for Production Scalability?**
1. **Deployment Efficiency (Vercel):** Seamless deployment where each API route becomes an isolated, automatically scaling serverless function without managing servers.
2. **Type Safety:** Shared Prisma schema and TypeScript interfaces tightly bind frontend and backend.
3. **Reduced Latency:** Frontend UI and backend APIs are co-located in the same execution environment.

## Serverless API Endpoints

| Route | Purpose | Access Control |
|-------|---------|----------------|
| `/api/auth` | Wallet-based & JWT auth | Public |
| `/api/users` | User profiles | Authenticated |
| `/api/clusters` | KVIC cluster management | Authenticated |
| `/api/hives` | Hive CRUD | Authenticated |
| `/api/iot` | Sensor readings & telemetry | Device Key (`x-device-key`) |
| `/api/batches` | Honey batch management & harvest | Authenticated (`BEEKEEPER`, `ADMIN`) |
| `/api/quality` | Lab test results & IPFS upload | Authenticated (`LAB`) |
| `/api/supply-chain` | Transfer events & handshakes | Authenticated |
| `/api/ai` | AI analytics & agronomy advice | Authenticated |
| `/api/trace/[batchId]` | Public drum & batch status (Factory floor) | Public (No Login) |
| `/api/bottles/trace/[traceToken]` | Public consumer bottle provenance & Merkle verification | Public (No Login) |
| `/api/verify/[batchId]` | Technical stakeholder audit ledger | Authenticated (Stakeholder/Auditor) |
