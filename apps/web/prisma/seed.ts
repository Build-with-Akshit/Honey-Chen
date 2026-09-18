import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding ...')

  // Demo passwords are hashed (bcrypt, cost 12) — login route bcrypt.compares.
  const demoPasswordHash = bcrypt.hashSync('password123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@honeychain.gov.in' },
    update: {},
    create: {
      email: 'admin@honeychain.gov.in',
      password: demoPasswordHash,
      walletAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
      name: 'Admin Officer (KVIC)',
      role: 'ADMIN',
      phone: '+91 98123 45670',
      isVerified: true,
    },
  })

  const beekeeper = await prisma.user.upsert({
    where: { email: 'ramesh.sonipat@gmail.com' },
    update: {},
    create: {
      email: 'ramesh.sonipat@gmail.com',
      password: demoPasswordHash,
      walletAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
      name: 'Ramesh Kumar',
      role: 'BEEKEEPER',
      phone: '+91 98765 43210',
      isVerified: true,
    },
  })

  const processor = await prisma.user.upsert({
    where: { email: 'contact@abchoney.in' },
    update: {},
    create: {
      email: 'contact@abchoney.in',
      password: demoPasswordHash,
      walletAddress: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
      name: 'ABC Honey Processing Unit',
      role: 'PROCESSOR',
      phone: '+91 98222 33445',
      isVerified: true,
    },
  })

  const lab = await prisma.user.upsert({
    where: { email: 'lab.verify@fssai-approved.gov.in' },
    update: {},
    create: {
      email: 'lab.verify@fssai-approved.gov.in',
      password: demoPasswordHash,
      walletAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
      name: 'National Quality Testing Lab',
      role: 'LAB',
      phone: '+91 98333 44556',
      isVerified: true,
    },
  })

  const retailer = await prisma.user.upsert({
    where: { email: 'store@freshmart.in' },
    update: {},
    create: {
      email: 'store@freshmart.in',
      password: demoPasswordHash,
      walletAddress: '0x9965507D1a55bcC2695C58ba16FB37d819B0A4df',
      name: 'Fresh Mart Organics Retail',
      role: 'RETAILER',
      phone: '+91 98555 66778',
      isVerified: true,
    },
  })

  const distributor = await prisma.user.upsert({
    where: { email: 'distributor@honeychain.in' },
    update: {},
    create: {
      email: 'distributor@honeychain.in',
      password: demoPasswordHash,
      walletAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
      name: 'Apex Logistics & Honey Distribution',
      role: 'DISTRIBUTOR',
      phone: '+91 98444 55667',
      isVerified: true,
    },
  })

  const wholesaler = await prisma.user.upsert({
    where: { email: 'wholesaler@honeychain.in' },
    update: {},
    create: {
      email: 'wholesaler@honeychain.in',
      password: demoPasswordHash,
      walletAddress: '0x976EA74026E726554dB657fA54763abd0C3a0aa9',
      name: 'National Honey Wholesalers',
      role: 'WHOLESALER',
      phone: '+91 98666 77889',
      isVerified: true,
    },
  })

  const khadi = await prisma.user.upsert({
    where: { email: 'retail@khadiindia.gov.in' },
    update: {},
    create: {
      email: 'retail@khadiindia.gov.in',
      password: demoPasswordHash,
      walletAddress: '0x2546BcD3c84621e976D8185a91A922aE77ECEc30',
      name: 'Khadi India State Emporium',
      role: 'RETAILER',
      phone: '+91 98111 22334',
      isVerified: true,
    },
  })

  // Seed All 6 KVIC Clusters
  const clustersData = [
    { name: 'Sonipat Honey Cluster', district: 'Sonipat', state: 'Haryana', totalBeekeepers: 84, totalHives: 1200 },
    { name: 'Kashmir Valley Apiary Cluster', district: 'Pulwama', state: 'Jammu & Kashmir', totalBeekeepers: 62, totalHives: 950 },
    { name: 'Kangra & Shimla Valley Cluster', district: 'Shimla', state: 'Himachal Pradesh', totalBeekeepers: 75, totalHives: 1100 },
    { name: 'Muzaffarpur Litchi Honey Cluster', district: 'Muzaffarpur', state: 'Bihar', totalBeekeepers: 110, totalHives: 1600 },
    { name: 'Ramnagar Forest Apiary Cluster', district: 'Nainital', state: 'Uttarakhand', totalBeekeepers: 48, totalHives: 720 },
    { name: 'Sundarbans Bio-Reserve Cluster', district: 'South 24 Parganas', state: 'West Bengal', totalBeekeepers: 95, totalHives: 1450 },
  ]

  const clusterMap: Record<string, number> = {}
  for (const c of clustersData) {
    const existing = await prisma.cluster.findFirst({ where: { name: c.name } })
    if (existing) {
      clusterMap[c.name] = existing.id
    } else {
      const created = await prisma.cluster.create({ data: c })
      clusterMap[c.name] = created.id
    }
  }

  // Seed / Map Authentic Hives
  const hivesData = [
    { hiveCode: 'HIVE-007', cluster: 'Sonipat Honey Cluster', location: 'Ganaur Field 4, Sonipat, Haryana', flower: 'Mustard Flower (Sarson)' },
    { hiveCode: 'HC-HIVE-06', cluster: 'Sonipat Honey Cluster', location: 'Murthal Sector 14, Sonipat, Haryana', flower: 'Eucalyptus / Mustard' },
    { hiveCode: 'HC-HIVE-07', cluster: 'Sonipat Honey Cluster', location: 'Rai Agro Zone, Sonipat, Haryana', flower: 'Multi-Flora Forest' },
    { hiveCode: 'HC-HIVE-08', cluster: 'Sonipat Honey Cluster', location: 'Gohana Organic Farm, Sonipat, Haryana', flower: 'Clover & Mustard' },
    { hiveCode: 'Hive-001', cluster: 'Kangra & Shimla Valley Cluster', location: 'Kangra Valley Apiary Node #2, Himachal Pradesh', flower: 'Wild Himalayan Flora' },
    { hiveCode: 'HC-HIVE-7776', cluster: 'Muzaffarpur Litchi Honey Cluster', location: 'Shahi Litchi Orchards, Muzaffarpur, Bihar', flower: 'Litchi Blossom' },
    { hiveCode: 'HIVE-003', cluster: 'Sundarbans Bio-Reserve Cluster', location: 'Sundarbans Bio-Reserve Apiary Node #1, West Bengal', flower: 'Mangrove Khalisa' },
  ]

  for (const h of hivesData) {
    const clusterId = clusterMap[h.cluster]
    await prisma.hive.upsert({
      where: { hiveCode: h.hiveCode },
      update: {
        clusterId,
        beekeeperId: beekeeper.id,
        location: h.location,
        flowerSource: h.flower,
      },
      create: {
        hiveCode: h.hiveCode,
        beekeeperId: beekeeper.id,
        clusterId,
        location: h.location,
        flowerSource: h.flower,
      },
    })
  }

  console.log('Seeding finished successfully with 6 KVIC clusters, official users, and genuine hives.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
