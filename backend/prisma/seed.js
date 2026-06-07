const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Hash passwords
  const adminPasswordHash = await bcrypt.hash('AdminPassword123!', 10);
  const ownerPasswordHash = await bcrypt.hash('OwnerPassword123!', 10);
  const normalPasswordHash = await bcrypt.hash('NormalPassword123!', 10);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@storerating.com' },
    update: {},
    create: {
      name: 'System Administrator User', // Min 20 characters
      email: 'admin@storerating.com',
      password: adminPasswordHash,
      address: 'System Administration Headquarters, New York',
      role: 'Admin'
    }
  });
  console.log('Admin seeded:', admin.email);

  // 2. Create Owners
  const owner1 = await prisma.user.upsert({
    where: { email: 'owner1@storerating.com' },
    update: {},
    create: {
      name: 'Store Owner Anurag Sharma',
      email: 'owner1@storerating.com',
      password: ownerPasswordHash,
      address: 'Owner Address Noida Sector 62',
      role: 'Owner'
    }
  });
  const owner2 = await prisma.user.upsert({
    where: { email: 'owner2@storerating.com' },
    update: {},
    create: {
      name: 'Store Owner Rohit Verma',
      email: 'owner2@storerating.com',
      password: ownerPasswordHash,
      address: 'Owner Address Delhi Lajpat Nagar',
      role: 'Owner'
    }
  });
  console.log('Owners seeded:', owner1.email, owner2.email);

  // 3. Create Normal Users
  const normal1 = await prisma.user.upsert({
    where: { email: 'normal1@storerating.com' },
    update: {},
    create: {
      name: 'Normal User Amit Kumar',
      email: 'normal1@storerating.com',
      password: normalPasswordHash,
      address: 'Normal User Address Ghaziabad',
      role: 'Normal'
    }
  });
  const normal2 = await prisma.user.upsert({
    where: { email: 'normal2@storerating.com' },
    update: {},
    create: {
      name: 'Normal User Rahul Singh',
      email: 'normal2@storerating.com',
      password: normalPasswordHash,
      address: 'Normal User Address Gurgaon',
      role: 'Normal'
    }
  });
  console.log('Normal users seeded:', normal1.email, normal2.email);

  // 4. Create Stores
  const store1 = await prisma.store.upsert({
    where: { email: 'pizza@storerating.com' },
    update: {},
    create: {
      name: 'Pizza Palace Corner Shop Delhi',
      email: 'pizza@storerating.com',
      address: 'Pizza Palace Corner Shop Delhi NCR',
      ownerId: owner1.id
    }
  });
  const store2 = await prisma.store.upsert({
    where: { email: 'techhub@storerating.com' },
    update: {},
    create: {
      name: 'Tech Hub Solutions Noida',
      email: 'techhub@storerating.com',
      address: 'Tech Hub Building Sector 63 Noida',
      ownerId: owner2.id
    }
  });
  const store3 = await prisma.store.upsert({
    where: { email: 'groceries@storerating.com' },
    update: {},
    create: {
      name: 'Supermart Groceries Mall',
      email: 'groceries@storerating.com',
      address: 'Supermart Commercial Complex Delhi',
      ownerId: null
    }
  });
  console.log('Stores seeded:', store1.name, store2.name, store3.name);

  // 5. Seed some initial ratings
  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: normal1.id,
        storeId: store1.id
      }
    },
    update: {},
    create: {
      userId: normal1.id,
      storeId: store1.id,
      rating: 5
    }
  });
  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: normal2.id,
        storeId: store1.id
      }
    },
    update: {},
    create: {
      userId: normal2.id,
      storeId: store1.id,
      rating: 4
    }
  });
  await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId: normal1.id,
        storeId: store2.id
      }
    },
    update: {},
    create: {
      userId: normal1.id,
      storeId: store2.id,
      rating: 3
    }
  });
  console.log('Ratings seeded.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
