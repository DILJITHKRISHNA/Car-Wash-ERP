/**
 * Creates the first branch + OWNER user so there's someone who can log in
 * before any /branches or user-management API exists. Safe to re-run —
 * upserts by unique key instead of failing on a second run.
 *
 * Usage: npm run prisma:seed
 * Override credentials via SEED_OWNER_PHONE / SEED_OWNER_PASSWORD env vars.
 */
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaClient, Role } from '../src/generated/prisma/client';

const prisma = new PrismaClient();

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

  console.log('Seeded branch:', branch.name);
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
