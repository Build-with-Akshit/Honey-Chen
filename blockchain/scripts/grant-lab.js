require("dotenv").config();

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

async function main() {
  const { RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS, LAB_WALLET_ADDRESS, LAB_NAME } = process.env;
  if (!RPC_URL || !PRIVATE_KEY || !CONTRACT_ADDRESS || !LAB_WALLET_ADDRESS) {
    throw new Error("Set RPC_URL, PRIVATE_KEY, CONTRACT_ADDRESS and LAB_WALLET_ADDRESS in blockchain/.env.");
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
  const artifactPath = path.join(__dirname, "../artifacts/contracts/HoneyChain.sol/HoneyChain.json");
  const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
  const contract = new ethers.Contract(CONTRACT_ADDRESS, artifact.abi, wallet);
  const labRole = ethers.keccak256(ethers.toUtf8Bytes("LAB_ROLE"));

  const tx = await contract.registerParticipant(LAB_WALLET_ADDRESS, labRole, LAB_NAME || "Quality Testing Lab");
  console.log("Transaction sent:", tx.hash);
  await tx.wait();
  console.log("LAB_ROLE granted successfully.");
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
