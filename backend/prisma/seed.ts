/**
 * Creates the first branch + OWNER user so there's someone who can log in
 * before any /branches or user-management API exists, plus a starter
 * services catalog. Safe to re-run — upserts by unique key instead of
 * failing on a second run, and never overwrites a service that's already
 * there (so prices edited later are kept).
 *
 * Usage: npm run prisma:seed
 * Override credentials via SEED_OWNER_PHONE / SEED_OWNER_PASSWORD env vars.
 */
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import {
  PrismaClient,
  Role,
  ServiceCategory,
} from '../src/generated/prisma/client';

const prisma = new PrismaClient();

// Starter catalog — mirrors the services the UI showed before it had a backend.
const STARTER_SERVICES = [
  { name: 'Express Exterior Wash', category: ServiceCategory.EXTERIOR, price: 249, estimatedMinutes: 20, requiredStaff: 1 },
  { name: 'Foam Wash', category: ServiceCategory.EXTERIOR, price: 349, estimatedMinutes: 30, requiredStaff: 1 },
  { name: 'Underbody Wash', category: ServiceCategory.EXTERIOR, price: 199, estimatedMinutes: 15, requiredStaff: 1 },
  { name: 'Interior Vacuum', category: ServiceCategory.INTERIOR, price: 199, estimatedMinutes: 15, requiredStaff: 1 },
  { name: 'Dashboard Polish', category: ServiceCategory.INTERIOR, price: 149, estimatedMinutes: 10, requiredStaff: 1 },
  { name: 'Seat Shampoo', category: ServiceCategory.INTERIOR, price: 599, estimatedMinutes: 40, requiredStaff: 2 },
  { name: 'Full Detailing', category: ServiceCategory.DETAILING, price: 1899, estimatedMinutes: 120, requiredStaff: 2 },
  { name: 'Ceramic Coating', category: ServiceCategory.DETAILING, price: 6999, estimatedMinutes: 240, requiredStaff: 2 },
  { name: 'Engine Bay Cleaning', category: ServiceCategory.DETAILING, price: 799, estimatedMinutes: 35, requiredStaff: 1, active: false },
  { name: 'Headlight Restoration', category: ServiceCategory.ADD_ON, price: 449, estimatedMinutes: 25, requiredStaff: 1 },
  { name: 'Tyre Shine & Dressing', category: ServiceCategory.ADD_ON, price: 99, estimatedMinutes: 8, requiredStaff: 1 },
  { name: 'Air Freshener', category: ServiceCategory.ADD_ON, price: 79, estimatedMinutes: 3, requiredStaff: 1 },
];

async function main() {
  const branch = await prisma.branch.upsert({
    where: { id: 'seed-main-branch' },
    update: {},
    create: {
      id: 'seed-main-branch',
      name: 'Main Branch',
      address: 'HQ',
    },
  });

  const phone = process.env.SEED_OWNER_PHONE ?? '9999999999';
  const password = process.env.SEED_OWNER_PASSWORD ?? 'ChangeMe123!';
  const passwordHash = await bcrypt.hash(password, 12);

  const owner = await prisma.user.upsert({
    where: { phone },
    update: {},
    create: {
      branchId: branch.id,
      name: 'Owner',
      phone,
      passwordHash,
      role: Role.OWNER,
    },
  });

  for (const service of STARTER_SERVICES) {
    await prisma.serviceItem.upsert({
      where: { branchId_name: { branchId: branch.id, name: service.name } },
      update: {}, // keep whatever is already there
      create: { ...service, branchId: branch.id },
    });
  }

  console.log('Seeded branch:', branch.name);
  console.log('Seeded services catalog:', STARTER_SERVICES.length, 'services');
  console.log('Seeded OWNER user:', owner.phone, '(password from SEED_OWNER_PASSWORD or default)');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
