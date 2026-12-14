import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL ?? process.env.DIRECT_URL,
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
