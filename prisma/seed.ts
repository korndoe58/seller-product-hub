import { PrismaClient, OrgType, MembershipRole, MembershipStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // 1. Create 1 user
  const user = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      fullName: 'John Doe',
      phone: '+66-81-234-5678',
    },
  });
  console.log('✅ Created user:', user.email);

  // 2. Create 2 organizations
  const org1 = await prisma.organization.create({
    data: {
      name: 'Acme Corporation',
      type: OrgType.SELLER,
      taxId: '1234567890123',
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      name: 'Global Trading Co.',
      type: OrgType.BOTH,
      taxId: '9876543210987',
    },
  });
  console.log('✅ Created organizations:', org1.name, org2.name);

  // 3. Create memberships so the user belongs to both orgs
  const membership1 = await prisma.orgMembership.create({
    data: {
      userId: user.id,
      orgId: org1.id,
      role: MembershipRole.ADMIN,
      status: MembershipStatus.ACTIVE,
      isDefault: true, // First org is default
    },
  });

  const membership2 = await prisma.orgMembership.create({
    data: {
      userId: user.id,
      orgId: org2.id,
      role: MembershipRole.STAFF,
      status: MembershipStatus.ACTIVE,
      isDefault: false,
    },
  });
  console.log('✅ Created memberships for user');

  // 4. For each organization: create exactly 1 merchant
  const merchant1 = await prisma.merchant.create({
    data: {
      orgId: org1.id,
      merchantCode: 'ACME001',
      displayName: 'Acme Merchant',
    },
  });

  const merchant2 = await prisma.merchant.create({
    data: {
      orgId: org2.id,
      merchantCode: 'GTC001',
      displayName: 'Global Trading Merchant',
    },
  });
  console.log('✅ Created merchants:', merchant1.merchantCode, merchant2.merchantCode);

  // 5. For each merchant: create 2 branches (+ address if included)
  
  // Addresses for merchant1 branches
  const address1_1 = await prisma.address.create({
    data: {
      line1: '123 Main Street',
      subdistrict: 'Sukhumvit',
      district: 'Watthana',
      province: 'Bangkok',
      postcode: '10110',
      phone: '+66-2-123-4567',
    },
  });

  const address1_2 = await prisma.address.create({
    data: {
      line1: '456 Business Park',
      subdistrict: 'Bang Na',
      district: 'Bang Na',
      province: 'Bangkok',
      postcode: '10260',
      phone: '+66-2-234-5678',
    },
  });

  // Branches for merchant1
  const branch1_1 = await prisma.merchantBranch.create({
    data: {
      merchantId: merchant1.id,
      branchCode: 'ACME-B001',
      branchName: 'Acme Main Branch',
      addressId: address1_1.id,
      active: true,
    },
  });

  const branch1_2 = await prisma.merchantBranch.create({
    data: {
      merchantId: merchant1.id,
      branchCode: 'ACME-B002',
      branchName: 'Acme Warehouse Branch',
      addressId: address1_2.id,
      active: true,
    },
  });

  // Addresses for merchant2 branches
  const address2_1 = await prisma.address.create({
    data: {
      line1: '789 Trade Center',
      subdistrict: 'Sathorn',
      district: 'Sathorn',
      province: 'Bangkok',
      postcode: '10120',
      phone: '+66-2-345-6789',
    },
  });

  const address2_2 = await prisma.address.create({
    data: {
      line1: '321 Export Hub',
      subdistrict: 'Lat Krabang',
      district: 'Lat Krabang',
      province: 'Bangkok',
      postcode: '10520',
      phone: '+66-2-456-7890',
    },
  });

  // Branches for merchant2
  const branch2_1 = await prisma.merchantBranch.create({
    data: {
      merchantId: merchant2.id,
      branchCode: 'GTC-B001',
      branchName: 'Global Trading HQ',
      addressId: address2_1.id,
      active: true,
    },
  });

  const branch2_2 = await prisma.merchantBranch.create({
    data: {
      merchantId: merchant2.id,
      branchCode: 'GTC-B002',
      branchName: 'Global Trading Distribution',
      addressId: address2_2.id,
      active: true,
    },
  });

  console.log('✅ Created branches for merchants');
  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
