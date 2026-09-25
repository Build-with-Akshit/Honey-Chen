const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { ethers } = require("ethers");
const { PrismaClient } = require("../../apps/web/node_modules/@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Synchronizing all database users to Sepolia HoneyChain...\n");

  const rpcUrl = process.env.ALCHEMY_API_URL || "https://eth-sepolia.g.alchemy.com/v2/alch_NjOgwXx5A-WCqKXRTXSfP";
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) throw new Error("PRIVATE_KEY missing in .env");

  const contractAddressPath = path.join(__dirname, "../../apps/web/lib/contractAddress.json");
  const { HoneyChain: contractAddress } = JSON.parse(fs.readFileSync(contractAddressPath, "utf8"));
  console.log("Contract Address:", contractAddress);

  const contractABIPath = path.join(__dirname, "../../apps/web/lib/contractABI.json");
  const abi = JSON.parse(fs.readFileSync(contractABIPath, "utf8"));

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
