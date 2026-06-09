import { prisma } from '../../src/infra/database/prisma';

function assertSafeTestDatabase(): void {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('Refusing to clean database outside test environment.');
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL must be defined for integration tests.');
  }

  const parsedDatabaseUrl = new URL(databaseUrl);

  if (parsedDatabaseUrl.searchParams.get('schema') !== 'test') {
    throw new Error('Refusing to clean database without schema=test in DATABASE_URL.');
  }
}

export async function cleanDatabase(): Promise<void> {
  assertSafeTestDatabase();

  await prisma.addressChangeLog.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}

export { prisma };
