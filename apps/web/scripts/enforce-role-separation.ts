/**
 * enforce-role-separation.ts
 * 
 * Fixes the database to enforce strict role-wallet separation:
 * 1. Admin (admin@honeychain.gov.in) → wallet 0xB36465... (contract deployer)
 * 2. Beekeeper (Akshitgupta9359@gmail.com) → wallet null (link via MetaMask later)
 * 3. Wholesaler (wholesaler@honeychain.in) → wallet null (remove fake Hardhat address)
 * 4. Khadi Retailer (retail@khadiindia.gov.in) → wallet null (remove fake Hardhat address)
 * 5. Verify no duplicate wallets exist across users
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ADMIN_WALLET = '0xB36465C84c124EF7BBD40952A0A5897f7D7a4ab5';

// Known Hardhat test account addresses that should NEVER appear in production
const HARDHAT_ADDRESSES = [
  '0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266',
  '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
  '0x3c44cdddb6a900fa2b585dd299e03d12fa4293bc',
  '0x90f79bf6eb2c4f870365e785982e1f101e93b906',
  '0x15d34aaf54267db7d7c367839aaf71a00a2c6a65',
  '0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc',
  '0x976ea74026e726554db657fa54763abd0c3a0aa9',
  '0x14dc79964da2c08dda394f47a2f82c6c8b8dd4a3',
  '0x23618e81e3f5cdf7f54c3d65f7fbc0abf5b21e8f',
  '0xa0ee7a142d267c1f36714e4a8f75612f20a79720',
  '0x2546bcd3c84621e976d8185a91a922ae77ecec30',
];

async function main() {
  console.log('═══════════════════════════════════════════');
  console.log('  ENFORCE ROLE-WALLET SEPARATION');
  console.log('═══════════════════════════════════════════\n');

  // Step 1: Unlink any non-admin users currently holding the Admin/deployer wallet
  console.log('Step 1: Unlinking Admin/deployer wallet from non-admin users...');
  const usersWithAdminWallet = await prisma.user.findMany({
    where: {
      walletAddress: { equals: ADMIN_WALLET, mode: 'insensitive' },
      NOT: { email: 'admin@honeychain.gov.in' },
    },
  });
  for (const u of usersWithAdminWallet) {
    await prisma.user.update({
      where: { id: u.id },
      data: { walletAddress: null },
    });
    console.log(`  ✅ Unlinked deployer wallet from "${u.name}" (${u.role}, email: ${u.email})`);
  }

  // Also ensure Beekeeper Akshit has walletAddress: null (so they can link their own separate MetaMask wallet)
  const beekeeper = await prisma.user.findFirst({
    where: { email: { equals: 'Akshitgupta9359@gmail.com', mode: 'insensitive' } },
  });
  if (beekeeper && beekeeper.walletAddress) {
    await prisma.user.update({
      where: { id: beekeeper.id },
      data: { walletAddress: null },
    });
    console.log(`  ✅ Beekeeper "${beekeeper.name}" (id: ${beekeeper.id}) → wallet reset to null for separate linking`);
  }

  // Step 2: Fix Admin wallet to deployer address
  console.log('\nStep 2: Setting Admin wallet to deployer address...');
  const admin = await prisma.user.findFirst({ where: { email: 'admin@honeychain.gov.in' } });
  if (admin) {
    await prisma.user.update({
      where: { id: admin.id },
      data: { walletAddress: ADMIN_WALLET },
    });
    console.log(`  ✅ Admin (id: ${admin.id}) → wallet: ${ADMIN_WALLET}`);
  } else {
    console.log('  ⚠️  Admin user not found — will be created by seed');
  }

  // Step 3: Remove fake Hardhat addresses from ALL users
  console.log('\nStep 3: Scanning for fake Hardhat test addresses...');
  const allUsers = await prisma.user.findMany({
    where: { walletAddress: { not: null } },
    select: { id: true, name: true, role: true, email: true, walletAddress: true },
  });

  let hardhatPurgeCount = 0;
  for (const user of allUsers) {
    if (user.walletAddress && HARDHAT_ADDRESSES.includes(user.walletAddress.toLowerCase())) {
      await prisma.user.update({
        where: { id: user.id },
        data: { walletAddress: null },
      });
      console.log(`  🗑️  Purged Hardhat address from "${user.name}" (${user.role}): ${user.walletAddress} → null`);
      hardhatPurgeCount++;
    }
  }
  if (hardhatPurgeCount === 0) {
    console.log('  ✅ No Hardhat test addresses found — clean!');
  } else {
    console.log(`  ✅ Purged ${hardhatPurgeCount} fake Hardhat address(es)`);
  }

  // Step 4: Verify no duplicate wallets
  console.log('\nStep 4: Checking for duplicate wallet addresses...');
  const usersWithWallets = await prisma.user.findMany({
    where: { walletAddress: { not: null } },
    select: { id: true, name: true, role: true, walletAddress: true },
  });

  const walletMap = new Map<string, typeof usersWithWallets>();
  for (const u of usersWithWallets) {
    const key = u.walletAddress!.toLowerCase();
    if (!walletMap.has(key)) walletMap.set(key, []);
    walletMap.get(key)!.push(u);
  }

  let duplicates = 0;
  for (const [wallet, users] of walletMap) {
    if (users.length > 1) {
      console.log(`  ❌ DUPLICATE wallet ${wallet}:`);
      for (const u of users) {
        console.log(`     - ${u.name} (${u.role}, id: ${u.id})`);
      }
      duplicates++;
    }
  }
  if (duplicates === 0) {
    console.log('  ✅ No duplicate wallets — every role has a unique address');
  }

  // Step 5: Print final state
  console.log('\n═══════════════════════════════════════════');
  console.log('  FINAL USER-WALLET STATE');
  console.log('═══════════════════════════════════════════');
  const finalUsers = await prisma.user.findMany({
    select: { id: true, name: true, role: true, email: true, walletAddress: true },
    orderBy: { id: 'asc' },
  });
  for (const u of finalUsers) {
    const wallet = u.walletAddress || '(not linked)';
    console.log(`  [${u.role.padEnd(12)}] ${u.name.padEnd(30)} → ${wallet}`);
  }

  console.log('\n✅ Role separation enforced successfully!\n');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error('Error:', e);
    prisma.$disconnect();
    process.exit(1);
  });
