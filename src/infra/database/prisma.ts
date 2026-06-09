import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

type PrismaClientTransactionMethods =
  | '$connect'
  | '$disconnect'
  | '$on'
  | '$transaction'
  | '$use'
  | '$extends';

export type DatabaseClient = Omit<PrismaClient, PrismaClientTransactionMethods>;
