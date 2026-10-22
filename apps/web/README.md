# 🍯 HoneyChain — Web Application & Serverless API Engine

Production-grade Next.js App Router application providing role-based dashboards, cryptographic QR verification, and serverless API endpoints for the HoneyChain ecosystem.

## 🚀 Key Modules

* **Public Verification Portals:**
  * `/trace/bottle/[token]` — End-consumer single-bottle Merkle root proof validation & honey passport.
  * `/trace/[batchId]` — Public factory floor bulk-drum tag lookup.
  * `/verify/[batchId]` — Internal stakeholder & NABL laboratory audit ledger.
* **Role-Based Portals:**
  * Beekeeper Dashboard (`/dashboard/beekeeper`): IoT digital twin monitoring, AI agronomist chat, harvest tokenization.
  * Supply Chain Portal (`/dashboard/supply-chain`): Multi-party two-step cryptographic custody handshakes.
  * KVIC / Government Admin (`/dashboard/admin`): Geospatial cluster maps, fraud alert center, national registry.

## 🛠️ Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local

# 3. Generate Prisma client & seed
npx prisma generate
npx prisma db push

# 4. Start local development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the portal.

