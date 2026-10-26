# 🍯 HoneyChain — Decentralized Apiculture & Honey Provenance Protocol

<div align="center">

![HoneyChain Banner](https://img.shields.io/badge/HoneyChain-Protocol-d97706?style=for-the-badge&logo=hive&logoColor=white)


**Institutional Cryptographic Provenance, Bio-Physical Edge Telemetry & Multimodal Neural Analytics for Apiculture**

[![Next.js 16](https://img.shields.io/badge/Next.js-16.3-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.28-363636?style=flat-square&logo=solidity&logoColor=white)](https://soliditylang.org/)
[![Ethereum Sepolia](https://img.shields.io/badge/Contract-0x8a51...8167-blue?style=flat-square&logo=ethereum&logoColor=white)](https://sepolia.etherscan.io/address/0x8a518a619fD9A9d040d1f47b9dD789420d648167)
[![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tests Passing](https://img.shields.io/badge/Tests-153%2F153%20Passing-brightgreen?style=flat-square&logo=vitest&logoColor=white)](#-test-coverage--verification-matrix)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

[🌐 Live Production Platform](https://honey-chain-team-vanguard15.vercel.app) • [📡 Edge Staging Deployment](https://turtling.vercel.app) • [📑 Architecture Specification](./docs/architecture.md)

</div>

---

## 📌 Executive Summary

HoneyChain is an institutional-grade decentralized supply chain protocol engineered to solve the multi-billion dollar honey adulteration crisis, eliminate middleman exploitation of rural beekeepers, and provide end-consumers with unforgeable, cryptographic proof of purity.

By integrating **Solidity smart contracts on Ethereum Sepolia**, **real-time ESP32 edge telemetry**, **multimodal AI predictive analytics**, and **zero-barrier QR passports**, HoneyChain bridges rural grassroots apiaries directly with national and global markets under strict KVIC standards.

```
       [ 🐝 Rural Apiary ] ──(IoT Telemetry)──> [ 🧠 Multimodal AI ]
               │                                         │
       (Two-Step Escrow)                         (Health & Anomaly)
               │                                         │
               ▼                                         ▼
   [ ⛓️ Sepolia Blockchain ] <──(Audit Proof)─── [ 🏭 Supply Chain ]
               │
       (Merkle Passport)
               ▼
   [ 📱 Retail Honey Consumer ] (Zero-Gas Instant Verification)
```

---

## ⚖️ Comparative Advantage: HoneyChain vs Traditional Systems

| Dimension | Legacy Honey Supply Chain | Generic QR / Barcode Systems | 🍯 HoneyChain Protocol |
| :--- | :--- | :--- | :--- |
| **Purity & Testing Proof** | Paper COAs easily counterfeited or reused | Static PDF upload hosted on centralized web server | **Keccak-256 NABL lab report hash permanently anchored on-chain** |
| **Traceability Granularity** | Bulk silo / regional container level | Generic batch redirect (same URL for all jars) | **Individual bottle Merkle leaf proof with unique serialized token** |
| **Custody Transfer** | Informal receipts, cash ledger entries | Unilateral database status update | **Two-Step Escrow Handshake** (`initiateTransfer` $\rightarrow$ `acceptTransfer`) |
| **Beekeeper Economics** | Middleman commissions take $40\text{--}60\%$ margin | Centralized brand platform captures all markup | **Direct cryptographic identity linked to KVIC cluster with fair MSP** |
| **Apiary Telemetry** | Manual inspection every 10–14 days | None | **Continuous bio-physical ODE telemetry (Weight, Temp, Humidity, Audio)** |
| **Consumer Friction** | Impossible to verify without laboratory | Requires app download or manual code entry | **Zero-gas web passport loaded in $< 200\text{ms}$ on any mobile browser** |

---

## ⚡ Core Technical Pillars

| Pillar | Technical Implementation | Value Proposition |
| :--- | :--- | :--- |
| **🛡️ Cryptographic Provenance** | Keccak-256 Merkle root hashing on Ethereum Sepolia smart contracts | Complete immutability; zero counterfeiting or retrospective record alteration |
| **🤝 Two-Step Escrow Protocol** | State machine handshake (`initiateTransfer` $\rightarrow$ `acceptTransfer`) | Eliminates unauthorized batch rerouting and ensures explicit multi-party chain of custody |
| **🐝 Bio-Physical IoT Telemetry** | ESP32-WROOM edge nodes + Digital Twin Simulator with 15-min burst transmission | Continuous monitoring of internal hive homeostasis ($34.5^\circ\text{C}$ to $35.5^\circ\text{C}$, relative humidity, load-cell yield) |
| **🧠 Multimodal Edge AI** | Hybrid GRU Neural Networks + Random Forest with $94.7\%$ validation accuracy | Early detection of colony collapse, swarming risk, nectar flow rate, and synthetic syrup adulteration |
| **📱 Zero-Gas Consumer Passport** | Merkle leaf verification via dynamic URL (`/trace/bottle/[token]`) | Non-Web3 consumers verify bottle authenticity instantly on mobile without wallets or gas fees |
| **🎙️ Rural-First Accessibility** | Bilingual (Hindi & English) Voice Assistant (**BeeBot**) with Web Speech API | Empowers non-technical rural beekeepers to interact, log harvests, and monitor hives using voice commands |

---

## 🏛️ System Architecture

```mermaid
graph TD
    subgraph Edge Layer [Hardware & Telemetry Layer]
        ESP32[ESP32-WROOM Hardware Node]
        Sim[Digital Twin Simulator v2]
        HX711[HX711 Load Cell - Yield Weight]
        DHT22[DHT22 - Temp & Humidity]
        INMP441[INMP441 - Colony Acoustics]
    end

    subgraph Ingestion & Cloud Compute [Serverless Compute Layer]
        API[Next.js 16 Serverless Engine]
        Cache[(In-Memory Deduplication Cache)]
        Prisma[Prisma ORM Client]
        DB[(PostgreSQL / Supabase Pooler)]
        FastAPI[Python FastAPI Microservice]
        MLModels[Neural GRU & Classifier Weights]
    end

    subgraph Trust Layer [Decentralized Ledger]
        Contract[HoneyChain.sol Contract]
        Sepolia[(Ethereum Sepolia Testnet)]
        IPFS[(Decentralized IPFS Storage)]
    end

    subgraph Presentation Layer [Multi-Stakeholder Interfaces]
        BeekeeperUI[Beekeeper Dashboard + Voice BeeBot]
        SupplyUI[Processor / Lab / Retailer Workflows]
        AdminUI[KVIC Regulatory & Cluster Oversight]
        ConsumerUI[Zero-Gas Bottle QR Passport]
    end

    HX711 --> ESP32
    DHT22 --> ESP32
    INMP441 --> ESP32
    ESP32 -->|HMAC-SHA256 Payload| API
    Sim -->|Synthetic Bio-Physical Telemetry| API
    API --> Cache
    API --> Prisma
    Prisma --> DB
    API <-->|REST Inference| FastAPI
    FastAPI --> MLModels
    API -->|Ethers.js Signed Tx| Contract
    Contract --> Sepolia
    API --> IPFS
    DB --> BeekeeperUI
    DB --> SupplyUI
    DB --> AdminUI
    Sepolia --> ConsumerUI
```

---

## 🔬 Biological & Bio-Physical Homeostasis Model

*Apis mellifera* colonies actively regulate internal microclimates regardless of external environmental extremes. HoneyChain's physical firmware and Digital Twin Simulator v2 replicate these bio-physical dynamics using differential equations:

$$\Delta T = \frac{Q_{\text{metabolic}} - U \cdot A \cdot (T_{\text{hive}} - T_{\text{ambient}})}{C_{\text{hive}}}$$

```
   Hive Temp (°C)
     36.5 ┌───────────────────────────────────────┐ [Upper Thermal Stress Barrier]
          │                                       │
     35.0 │ ─── Natural Brood Thermoregulation ── │ [Optimal Brood Nest: 34.5°C - 35.5°C]
          │                                       │
     30.0 └───────────────────────────────────────┘ [Cold Stress / Heater Bee Trigger]
          00:00        06:00        12:00        18:00        24:00 (Diurnal Cycle)
```

1. **Active Thermoregulation ($34.5^\circ\text{C} - 35.5^\circ\text{C}$):** In cold ambient conditions ($< 15^\circ\text{C}$), worker bees cluster and isometric wing muscle shivering generates up to $40\text{ W/m}^3$. In heat waves ($> 38^\circ\text{C}$), fanning bees circulate air while foragers spread water droplets for evaporative cooling.
2. **Diurnal Nectar Ripening Curve:** Raw nectar contains up to $80\%$ water. Foragers deposit nectar during daylight hours (weight spikes). At night, colony fanning evaporates excess moisture until water content drops below $20\%$, producing stable, capped honey and causing overnight net weight dehydration curves.
3. **Acoustic Swarm Forecasting ($400\text{ Hz} - 550\text{ Hz}$):** Hive audio telemetry continuously tracks frequency spikes indicating queen piping or impending reproductive swarming.

---

## ⛓️ Smart Contract Protocol Specification

The core protocol is governed by [HoneyChain.sol](./blockchain/contracts/HoneyChain.sol) deployed on Ethereum Sepolia:

- **Contract Address:** [`0x8a518a619fD9A9d040d1f47b9dD789420d648167`](https://sepolia.etherscan.io/address/0x8a518a619fD9A9d040d1f47b9dD789420d648167)
- **Solidity Version:** `^0.8.28` (EVM target: `cancun`)
- **Access Control:** OpenZeppelin `AccessControl` role-based permissions (`ADMIN_ROLE`, `BEEKEEPER_ROLE`, `PROCESSOR_ROLE`, `LAB_ROLE`, `DISTRIBUTOR_ROLE`, `RETAILER_ROLE`).

### Strict State Transition Machine

```
 [Created] ──> [Collected] ──> [Processing] ──> [QualityTested] ──> [Packaged] ──> [Distributed] ──> [Retail] ──> [Completed]
                                      │                │
                                      ▼                ▼
                                 [Recalled]    [QualityFailed]
```

```solidity
enum BatchStatus {
    Created,        // 0: Harvest minted by verified beekeeper
    Collected,      // 1: Received at regional aggregation hub
    Processing,     // 2: In industrial filtration / moisture conditioning
    QualityTested,  // 3: Verified passing NABL chemical & isotopic purity test
    QualityFailed,  // 4: Rejected due to adulteration or high moisture
    Packaged,       // 5: Bottled into serialized retail units with Merkle Root
    Distributed,    // 6: In transit under ambient temperature tracking
    Retail,         // 7: Stocked on retailer shelves ready for consumer sale
    Completed,      // 8: Final consumer purchase logged (Token locked)
    Recalled        // 9: Regulatory freeze by KVIC admin
}
```

---

## 🧪 NABL & FSSAI Certified Purity Benchmarks

Every batch tested at a certified NABL laboratory must record analytical test metrics on-chain before processing and retail packaging can unlock:

| Parameter | Regulatory Threshold | HoneyChain Rejection Condition | Scientific Relevance |
| :--- | :--- | :--- | :--- |
| **Moisture Content** | $\le 20.0\%$ | $> 20.0\%$ | Prevents natural fermentation caused by osmophilic yeasts |
| **Fructose to Glucose Ratio** | $\ge 0.95$ | $< 0.95$ | Ensures floral authenticity; detects added dextrose |
| **Sucrose Content** | $\le 5.0\%$ | $> 5.0\%$ | Detects feeding of artificial cane/beet sugar syrups during honeyflow |
| **Hydroxymethylfurfural (HMF)** | $\le 40\text{ mg/kg}$ | $> 40\text{ mg/kg}$ | Indicates thermal degradation, excessive heating, or old honey |
| **C4 Sugars (IRMS / SMR)** | $\le 7.0\%$ | $> 7.0\%$ | Detects adulteration with C4 plant syrups (High Fructose Corn Syrup / Inverted Sugarcane) |

---

## 👥 Multi-Stakeholder Workflows & Portal Suite

HoneyChain provides 4 specialized application portals tailored to specific participant privileges:

```
   ┌────────────────┐     Initiate     ┌─────────────────┐     Transfer     ┌───────────────┐
   │   BEEKEEPER    │ ───────────────> │    PROCESSOR    │ ───────────────> │    NABL LAB   │
   │ Harvest & Mint │    (On-Chain)    │  Batch Blending │    (On-Chain)    │  Purity Assay │
   └────────────────┘                  └─────────────────┘                  └───────────────┘
                                                                                  │
                                                                             Pass Quality
                                                                                  │
   ┌───────────────┐      Finalize    ┌────────────────┐     Distribute           ▼
   │   CONSUMER    │ <─────────────── │   RETAILER     │ <─────────────── ┌───────────────┐
   │ Merkle Verify │     QR Scan      │ Shelf Stocking │     (On-Chain)   │  DISTRIBUTOR  │
   └───────────────┘                  └────────────────┘                  └───────────────┘
```

### 1. 🐝 Beekeeper Command Center (`/dashboard/beekeeper`)
- **Real-Time Telemetry:** Live sub-second updates for hive load, internal microclimate, and battery level.
- **Voice-Enabled BeeBot:** Rural beekeepers communicate via voice in Hindi or English to check conditions ("*Kya mera baksa harvest ke liye ready hai?*") without manual typing.
- **Cryptographic Minting:** One-click on-chain batch creation when supers cross the $38\text{ kg}$ threshold.

### 2. 🏭 Supply Chain Operations Center (`/dashboard/supply-chain`)
- **Two-Step Custody Handshake:** Incoming shipments display in a pending queue; custody only transfers once the recipient inspects and cryptographically signs acceptance.
- **Bulk Drum QR Scanner (`/trace/[batchId]`):** Fast mobile interface for factory floor operators to inspect drum provenance without login credentials.

### 3. 🏛️ KVIC Regulatory Radar (`/dashboard/admin`)
- **Regional Cluster Oversight:** Real-time analytics across all apiary clusters, registered beekeepers, and cumulative yield statistics.
- **Circuit Breaker Recall:** Immediate regulatory recall freezing compromised or flagged batches across all distributor inventories simultaneously.

### 4. 📱 Zero-Gas Consumer Honey Passport (`/trace/bottle/[token]`)
- **Frictionless Transparency:** End consumers scan the QR sticker on their retail bottle.
- **On-Chain Merkle Proof:** Validates that the serialized jar belongs to the verified on-chain root, showing exact GPS origin, floral source, harvest timestamp, and NABL test metrics without requiring Web3 wallets or gas fees.

---

## 🧪 Test Coverage & Verification Matrix

The HoneyChain codebase adheres to rigorous automated quality engineering with **100% test pass rates across all layers**:

| Layer | Framework | Scope | Passing Tests |
| :--- | :--- | :--- | :---: |
| **Smart Contracts** | Hardhat / Ethers | Role RBAC, Escrow Handshake, Merkle Verification, Reentrancy | **30 / 30 Passed** |
| **Frontend & API** | Vitest / React Testing | Components, Auth Guard, Performance Benchmarks, Lineage | **98 / 98 Passed** |
| **IoT & Simulation** | PyTest / NumPy | Bio-Physical Thermodynamics, Neural Inference, Sleep Cycles | **25 / 25 Passed** |
| **Production Build** | Next.js Turbopack | Static generation, SSR routes, Dynamic API endpoints | **53 / 53 Routes** |
| **Total Automated Suite** | — | **Full-Stack End-to-End Verification** | **153 / 153 Passing** |

```bash
# Verify all layers locally:
npm run test:contracts   # 30 passing (3s)
npm run test:web         # 98 passing (14s)
npm run test:iot         # 25 passing (8s)
npm run test:all         # 153 passed in sequence
```

---

## 📂 Repository Structure

```
honey-chain/
├── apps/web/                  # Next.js 16 Web Application & Serverless APIs
│   ├── app/
│   │   ├── api/               # Serverless Route Handlers (Auth, Hives, IoT, Trace)
│   │   ├── dashboard/         # Role-Scoped Dashboards (Beekeeper, Admin, Supply Chain)
│   │   ├── trace/             # Zero-Gas Public Consumer Honey Passport
│   │   └── verify/            # Deep Cryptographic Audit Ledger
│   ├── components/            # Reusable Atomic UI & BeeBot Voice Assistant
│   ├── lib/                   # Ethers.js Providers, Prisma Client & Contract ABIs
│   └── tests/                 # Vitest Integration & Performance Benchmark Suites
│
├── blockchain/                # Solidity Smart Contract Layer
│   ├── contracts/             # HoneyChain.sol (AccessControl, Custody Handshake)
│   ├── scripts/               # Single-Source Deployer & Role Synchronization
│   └── test/                  # Hardhat Comprehensive Assertion Suite
│
├── iot/                       # Embedded Systems & Digital Twin Simulator
│   ├── esp32/                 # Physical ESP32-WROOM Firmware (.ino)
│   ├── simulator_v2/          # Multimodal Bio-Physical ODE Simulation Engine
│   ├── pipeline/              # TinyML Feature Engineering & Quantization
│   └── docs/                  # Formal Bio-Physical Homeostasis Specifications
│
├── ai/                        # Python FastAPI Microservice
│   ├── api.py                 # Neural GRU & Decision Tree Colony Health Server
│   └── requirements.txt       # Production AI Dependencies
│
└── docs/                      # Formal Architecture & Security Specifications
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js:** `v20.x` or `v22.x` (LTS)
- **Python:** `v3.10` or higher
- **PostgreSQL:** Local instance or cloud database (Supabase)
- **MetaMask:** Browser extension configured for Ethereum Sepolia Testnet

### 1. Smart Contracts Setup
```bash
cd blockchain
npm install
npx hardhat compile
npx hardhat test
```

### 2. Full-Stack Web Application
```bash
cd apps/web
npm install
npx prisma generate
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. AI Predictive Microservice
```bash
cd ai
pip install -r requirements.txt
python api.py
```
Microservice will listen on [http://localhost:8000](http://localhost:8000).

### 4. Digital Twin IoT Simulator
```bash
cd iot
python -m simulator_v2.main
```

---

## 🔒 Security & Cryptographic Integrity

- **Role-Based Access Control (RBAC):** OpenZeppelin's audited `AccessControl` restricts critical state transitions strictly to verified addresses.
- **Two-Step Custody Handshake:** Ownership transfers cannot be forced onto recipients. Requires explicit `acceptTransfer` transaction signature.
- **Payload Verification:** Sensor payloads from IoT hardware validate against cryptographic device tokens, preventing spoofed sensor telemetry.
- **Zero-Storage of Secrets:** No private keys or unencrypted tokens exist in version control. Production builds enforce runtime variable evaluation.

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for complete details.

---

<div align="center">

**HoneyChain — Empowering Rural Beekeepers with Sovereign Cryptographic Trust**  
*Built for Sustainable Apiculture, Transparent Supply Chains, and Consumer Empowerment.*

</div>
