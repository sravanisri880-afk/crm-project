import { PrismaClient } from '@prisma/client';

function runtimeDatabaseUrl(): string | undefined {
  const databaseUrl = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
  if (!databaseUrl) {
    return undefined;
  }

  const url = new URL(databaseUrl);
  url.searchParams.set('pgbouncer', 'true');
  url.searchParams.set('connection_limit', '1');
  return url.toString();
}

export const prisma = new PrismaClient({
  datasourceUrl: runtimeDatabaseUrl(),
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
