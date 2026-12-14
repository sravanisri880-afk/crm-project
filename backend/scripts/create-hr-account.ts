import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasourceUrl: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
});

async function main() {
  const email = 'qdlpvtltd2026@gmail.com';
  const password = 'Hr123';
  const passwordHash = await hash(password, 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      firstName: 'HR',
      lastName: 'Manager',
      phone: '+91-0000000000',
      designation: 'HR Manager',
      role: 'HR_MANAGER',
      status: 'ACTIVE',
      passwordHash,
    },
    create: {
      userCode: `USR-${randomUUID().replaceAll('-', '').slice(0, 12).toUpperCase()}`,
      firstName: 'HR',
      lastName: 'Manager',
      email,
      phone: '+91-0000000000',
      designation: 'HR Manager',
      role: 'HR_MANAGER',
      status: 'ACTIVE',
      passwordHash,
    },
  });

  console.log(`HR account ready: ${user.email} (${user.role})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
