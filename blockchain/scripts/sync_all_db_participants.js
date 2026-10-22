const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { ethers } = require("ethers");
const { PrismaClient } = require("../../apps/web/node_modules/@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Synchronizing all database users to Sepolia HoneyChain...\n");

  const rpcUrl = process.env.ALCHEMY_API_URL || process.env.RPC_URL;
  if (!rpcUrl) throw new Error("ALCHEMY_API_URL or RPC_URL missing in blockchain/.env");
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) throw new Error("PRIVATE_KEY missing in blockchain/.env");

  const contractAddressPath = path.join(__dirname, "../../apps/web/lib/contractAddress.json");
  const contractAddress =
    process.env.CONTRACT_ADDRESS ||
    (fs.existsSync(contractAddressPath) ? JSON.parse(fs.readFileSync(contractAddressPath, "utf8")).HoneyChain : null);
  if (!contractAddress) throw new Error("CONTRACT_ADDRESS missing in .env and apps/web/lib/contractAddress.json");
  console.log("Contract Address:", contractAddress);

  let abi;
  const contractABIPath = path.join(__dirname, "../../apps/web/lib/contractABI.json");
  const deploymentABIPath = path.join(__dirname, "../deployments/HoneyChain.json");
  if (fs.existsSync(contractABIPath)) {
    abi = JSON.parse(fs.readFileSync(contractABIPath, "utf8"));
  } else if (fs.existsSync(deploymentABIPath)) {
    abi = JSON.parse(fs.readFileSync(deploymentABIPath, "utf8")).abi;
  } else {
    throw new Error("Contract ABI not found in apps/web/lib/ or blockchain/deployments/");
  }

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const adminWallet = new ethers.Wallet(privateKey, provider);
  console.log("Admin Wallet:", adminWallet.address);

  const contract = new ethers.Contract(contractAddress, abi, adminWallet);

  const roles = {
    BEEKEEPER: ethers.keccak256(ethers.toUtf8Bytes("BEEKEEPER_ROLE")),
    PROCESSOR: ethers.keccak256(ethers.toUtf8Bytes("PROCESSOR_ROLE")),
    LAB: ethers.keccak256(ethers.toUtf8Bytes("LAB_ROLE")),
    DISTRIBUTOR: ethers.keccak256(ethers.toUtf8Bytes("DISTRIBUTOR_ROLE")),
    WHOLESALER: ethers.keccak256(ethers.toUtf8Bytes("DISTRIBUTOR_ROLE")),
    RETAILER: ethers.keccak256(ethers.toUtf8Bytes("RETAILER_ROLE")),
  };

  const users = await prisma.user.findMany({
    where: {
      walletAddress: { not: null },
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      walletAddress: true,
    },
    orderBy: { id: "asc" },
  });

  console.log(`Found ${users.length} users with wallets in DB.\n`);

  for (const user of users) {
    if (user.role === "ADMIN") {
      console.log(`⏩ Skipping Admin (${user.email}) - deployer holds admin role.`);
      continue;
    }

    const roleHash = roles[user.role];
    if (!roleHash) {
      console.log(`⏩ Skipping ${user.name} (${user.role}) - role not an on-chain participant.`);
      continue;
    }

    const checksumAddress = ethers.getAddress(user.walletAddress.trim());
    const alreadyHas = await contract.hasRole(roleHash, checksumAddress);

    if (alreadyHas) {
      console.log(`✅ ${user.name} (${user.role}) already has role on-chain: ${checksumAddress}`);
      continue;
    }

    console.log(`⏳ Registering ${user.name} (${user.role}) on Sepolia: ${checksumAddress}...`);
    try {
      const tx = await contract.registerParticipant(checksumAddress, roleHash, user.name);
      console.log(`   Tx broadcast: ${tx.hash}`);
      await tx.wait(1);
      console.log(`   ✅ Confirmed on-chain!\n`);
    } catch (err) {
      console.error(`   ❌ Failed to register ${user.name}:`, err.message || err);
    }
  }

  console.log("\n🎉 All participants synchronized to Sepolia successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
