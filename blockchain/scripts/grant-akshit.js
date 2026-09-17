require("dotenv").config();

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  const { RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, BEEKEEPER_WALLET_ADDRESS, BEEKEEPER_NAME } = process.env;
  if (!RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS || !BEEKEEPER_WALLET_ADDRESS) {
    throw new Error("Set RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS and BEEKEEPER_WALLET_ADDRESS in blockchain/.env.");
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  const artifactPath = path.join(__dirname, "../artifacts/contracts/HoneyChain.sol/HoneyChain.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, wallet);
  const beekeeperRole = ethers.keccak256(ethers.toUtf8Bytes("BEEKEEPER_ROLE"));

  const tx = await contract.registerParticipant(BEEKEEPER_WALLET_ADDRESS, beekeeperRole, BEEKEEPER_NAME || "Beekeeper");
  console.log("Transaction sent:", tx.hash);
  await tx.wait();
  console.log("BEEKEEPER_ROLE granted successfully.");
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
