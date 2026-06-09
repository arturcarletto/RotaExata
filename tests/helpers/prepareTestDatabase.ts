import { execFileSync } from 'node:child_process';
import path from 'node:path';

import dotenv from 'dotenv';

process.env.NODE_ENV = 'test';

dotenv.config({
  path: path.resolve(process.cwd(), '.env.test'),
  override: true,
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL must be defined for integration tests.');
}

const parsedDatabaseUrl = new URL(databaseUrl);

if (parsedDatabaseUrl.searchParams.get('schema') !== 'test') {
  throw new Error('Refusing to prepare test database without schema=test in DATABASE_URL.');
}

const prismaCliPath = path.resolve(process.cwd(), 'node_modules', 'prisma', 'build', 'index.js');

execFileSync(process.execPath, [prismaCliPath, 'db', 'push', '--force-reset', '--skip-generate'], {
  stdio: 'inherit',
  env: process.env,
});
