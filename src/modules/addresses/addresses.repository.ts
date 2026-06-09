import type { Address, Prisma } from '@prisma/client';

import { prisma, type DatabaseClient } from '../../infra/database/prisma';
import type { CreateAddressInput, UpdateAddressInput } from './addresses.schemas';

type CreateAddressData = CreateAddressInput & {
  userId: string;
};

class AddressesRepository {
  create(data: CreateAddressData, client: DatabaseClient = prisma): Promise<Address> {
    return client.address.create({
      data,
    });
  }

  findManyByUserId(
    userId: string,
    search?: string,
    client: DatabaseClient = prisma,
  ): Promise<Address[]> {
    const where: Prisma.AddressWhereInput = {
      userId,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { zipCode: { contains: search, mode: 'insensitive' } },
        { street: { contains: search, mode: 'insensitive' } },
        { number: { contains: search, mode: 'insensitive' } },
        { complement: { contains: search, mode: 'insensitive' } },
        { neighborhood: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { state: { contains: search, mode: 'insensitive' } },
        { country: { contains: search, mode: 'insensitive' } },
      ];
    }

    return client.address.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  findByIdAndUserId(
    id: string,
    userId: string,
    client: DatabaseClient = prisma,
  ): Promise<Address | null> {
    return client.address.findFirst({
      where: {
        id,
        userId,
      },
    });
  }

  findById(id: string, client: DatabaseClient = prisma): Promise<Address | null> {
    return client.address.findUnique({
      where: {
        id,
      },
    });
  }

  update(id: string, data: UpdateAddressInput, client: DatabaseClient = prisma): Promise<Address> {
    return client.address.update({
      where: {
        id,
      },
      data,
    });
  }

  delete(id: string, client: DatabaseClient = prisma): Promise<Address> {
    return client.address.delete({
      where: {
        id,
      },
    });
  }

  runInTransaction<T>(operation: (client: DatabaseClient) => Promise<T>): Promise<T> {
    return prisma.$transaction((transaction) => operation(transaction));
  }
}

export const addressesRepository = new AddressesRepository();
