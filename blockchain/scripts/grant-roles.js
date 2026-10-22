require("dotenv").config();

const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const ALLOWED_ROLES = new Set(["BEEKEEPER", "PROCESSOR", "LAB", "DISTRIBUTOR", "RETAILER"]);

async function main() {
  const rpcUrl = process.env.RPC_URL || process.env.ALCHEMY_API_URL;
  const { PRIVATE_KEY, CONTRACT_ADDRESS, PARTICIPANT_ADDRESS, PARTICIPANT_NAME, PARTICIPANT_ROLE } = process.env;

  if (!rpcUrl || !PRIVATE_KEY || !CONTRACT_ADDRESS || !PARTICIPANT_ADDRESS || !PARTICIPANT_ROLE) {
    throw new Error("Missing required config. Set RPC_URL (or ALCHEMY_API_URL), PRIVATE_KEY, CONTRACT_ADDRESS, PARTICIPANT_ADDRESS, and PARTICIPANT_ROLE in blockchain/.env.");
  }
  if (!ALLOWED_ROLES.has(PARTICIPANT_ROLE)) {
    throw new Error(`PARTICIPANT_ROLE must be one of: ${[...ALLOWED_ROLES].join(", ")}`);
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

  // Load contract ABI dynamically
  let abi;
  const artifactPath = path.join(__dirname, "../artifacts/contracts/HoneyChain.sol/HoneyChain.json");
  const deploymentPath = path.join(__dirname, "../deployments/HoneyChain.json");
  const webAbiPath = path.join(__dirname, "../../apps/web/lib/contractABI.json");

  if (fs.existsSync(deploymentPath)) {
    abi = JSON.parse(fs.readFileSync(deploymentPath, "utf8")).abi;
  } else if (fs.existsSync(webAbiPath)) {
    abi = JSON.parse(fs.readFileSync(webAbiPath, "utf8"));
  } else if (fs.existsSync(artifactPath)) {
    abi = JSON.parse(fs.readFileSync(artifactPath, "utf8")).abi;
  } else {
    throw new Error("Contract ABI not found. Run 'npx hardhat compile' or 'deploy.js' first.");
  }

  const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);
  const role = ethers.keccak256(ethers.toUtf8Bytes(`${PARTICIPANT_ROLE}_ROLE`));

  console.log(`Granting ${PARTICIPANT_ROLE}_ROLE to: ${PARTICIPANT_ADDRESS}...`);
  const tx = await contract.registerParticipant(PARTICIPANT_ADDRESS, role, PARTICIPANT_NAME || PARTICIPANT_ROLE);
  console.log("Transaction sent:", tx.hash);
  await tx.wait(1);
  console.log(`✅ ${PARTICIPANT_ROLE}_ROLE granted successfully on-chain!`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
