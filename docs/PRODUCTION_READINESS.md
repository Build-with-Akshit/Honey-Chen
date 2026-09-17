# Honey Chain production readiness runbook

This runbook separates changes that can be made in code from actions that
require ownership of the deployed blockchain, Vercel/Render projects, database
and physical IoT devices.

## 1. Incident response: exposed signing key

Do this before the next public demonstration or deployment.

1. Treat every key that was committed in `blockchain/scripts` as compromised.
2. Create a new wallet offline; do not reuse an old private key.
3. Fund it only with the minimum Sepolia ETH needed for administration.
4. Using the current on-chain admin, grant `DEFAULT_ADMIN_ROLE` to the new
   wallet, test one role grant, then revoke the old wallet's admin role.
5. If the old wallet cannot safely be removed, deploy a fresh contract and
   migrate only verified batches; update `contractAddress.json` through the
   deployment script.
6. Set the rotated `PRIVATE_KEY` only in the blockchain local `.env` and
   Vercel's `ADMIN_PRIVATE_KEY` only if a server-side admin action is truly
   required. Never store either in a `NEXT_PUBLIC_` variable.
7. Use GitHub secret scanning / push protection and rewrite public history if
   repository governance permits it. Rotation is still mandatory after a
   rewrite.

## 2. Required production environment variables

Set these in Vercel/Render, not in Git:

- `DATABASE_URL`, `DIRECT_URL`
- `JWT_SECRET` (unique high-entropy secret)
- `IOT_DEVICE_KEY` and optional `IOT_DEVICE_HIVE_CODES`
- `AI_SERVICE_URL`, `GEMINI_API_KEY`
- `PINATA_API_KEY`, `PINATA_SECRET_API_KEY` when report upload is enabled
- `NEXT_PUBLIC_RPC_URL`, `NEXT_PUBLIC_CHAIN_ID`

Remove `NEXT_PUBLIC_GEMINI_API_KEY` from local and hosted environments: any
`NEXT_PUBLIC_` value is shipped to browser JavaScript.

## 3. Blockchain release procedure

1. Run `cd blockchain && npm test`.
2. Deploy the contract using an environment-only wallet; record address,
   network, deploy transaction, admin address and ABI version.
3. Update the web app contract address/ABI from the deployment export.
4. Create a batch in a test account and confirm `/api/batches/sync` accepts it
   only after it finds the matching `BatchCreated` event on the configured
   contract.
5. Test failed transaction, wrong contract, wrong batch ID and wrong metadata
   hash: each must return 422 and must not update the database.

## 4. IoT device provisioning

1. Generate a random device ingestion key and configure it only in the ESP32
   secure build settings and Vercel environment.
2. Configure `IOT_DEVICE_HIVE_CODES` to the hives assigned to that key.
3. Calibrate load-cell values and send **kilograms** consistently; temperature
   is Celsius, humidity/battery are percentages, activity is 0–1.
4. Test authentication rejection, invalid ranges, unknown hive rejection and
   a valid reading before connecting the actual hive.
5. Run a supervised pilot with 2–5 hives; capture false alerts and field
   outcomes before claiming disease-detection accuracy.

## 5. Database and deployment

Prisma is the sole schema authority. Create a checked-in migration for every
schema change, run `prisma migrate deploy` in production, and rehearse a
backup restore. Do not use `database/schema.sql` to provision a production DB.

## 6. Demonstration acceptance checklist

- Batch metadata hash and `BatchCreated` event match.
- A fake transaction hash cannot be synchronized.
- An unprovisioned IoT request is rejected.
- A lab quality failure is visibly retained in the trace.
- A copied QR/jar secret is flagged without exposing consumer PII.
- Consumer verification distinguishes on-chain verification from any offline
  database fallback.
