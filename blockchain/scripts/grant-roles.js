require("dotenv").config();

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const ALLOWED_ROLES = new Set(["BEEKEEPER", "PROCESSOR", "LAB", "DISTRIBUTOR", "RETAILER"]);

async function main() {
  const { RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, PARTICIPANT_ADDRESS, PARTICIPANT_NAME, PARTICIPANT_ROLE } = process.env;
  if (!RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS || !PARTICIPANT_ADDRESS || !PARTICIPANT_ROLE) {
    throw new Error("Set RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, PARTICIPANT_ADDRESS and PARTICIPANT_ROLE in blockchain/.env.");
  }
  if (!ALLOWED_ROLES.has(PARTICIPANT_ROLE)) {
    throw new Error(`PARTICIPANT_ROLE must be one of: ${[...ALLOWED_ROLES].join(", ")}`);
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  const artifactPath = path.join(__dirname, "../artifacts/contracts/HoneyChain.sol/HoneyChain.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, wallet);
  const role = ethers.keccak256(ethers.toUtf8Bytes(`${PARTICIPANT_ROLE}_ROLE`));

  const tx = await contract.registerParticipant(PARTICIPANT_ADDRESS, role, PARTICIPANT_NAME || PARTICIPANT_ROLE);
  console.log("Transaction sent:", tx.hash);
  await tx.wait();
  console.log(`${PARTICIPANT_ROLE}_ROLE granted successfully.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
