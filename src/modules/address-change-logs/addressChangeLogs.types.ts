import type { AddressChangeOperation, Prisma } from '@prisma/client';

export type CreateAddressChangeLogData = {
  userId: string;
  addressId: string;
  operation: AddressChangeOperation;
  beforeData: Prisma.InputJsonValue;
  afterData?: Prisma.InputJsonValue;
  changedFields?: Prisma.InputJsonValue;
};
