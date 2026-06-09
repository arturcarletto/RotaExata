import { AddressChangeOperation, type Address, type Prisma } from '@prisma/client';

import { addressChangeLogsRepository } from '../address-change-logs/addressChangeLogs.repository';
import { AppError } from '../../shared/errors/AppError';
import type {
  CreateAddressInput,
  ListAddressesQueryInput,
  UpdateAddressInput,
} from './addresses.schemas';
import { addressesRepository } from './addresses.repository';

const ADDRESS_EDITABLE_FIELDS = [
  'title',
  'zipCode',
  'street',
  'number',
  'complement',
  'neighborhood',
  'city',
  'state',
  'country',
] as const satisfies ReadonlyArray<keyof UpdateAddressInput>;

type AddressEditableField = (typeof ADDRESS_EDITABLE_FIELDS)[number];
type JsonObject = Record<string, Prisma.InputJsonValue | null>;

class AddressesService {
  create(userId: string, data: CreateAddressInput): Promise<Address> {
    return addressesRepository.create({
      ...data,
      userId,
    });
  }

  list(userId: string, query: ListAddressesQueryInput): Promise<Address[]> {
    return addressesRepository.findManyByUserId(userId, query.search);
  }

  async update(userId: string, addressId: string, data: UpdateAddressInput): Promise<Address> {
    return addressesRepository.runInTransaction(async (client) => {
      const currentAddress = await this.ensureAddressBelongsToUser(addressId, userId, client);
      const beforeData = this.toAddressSnapshot(currentAddress);
      const changedFields = this.getChangedFields(currentAddress, data);
      const updatedAddress = await addressesRepository.update(addressId, data, client);
      const afterData = this.toAddressSnapshot(updatedAddress);

      await addressChangeLogsRepository.create(
        {
          userId,
          addressId,
          operation: AddressChangeOperation.UPDATE,
          beforeData,
          afterData,
          changedFields,
        },
        client,
      );

      return updatedAddress;
    });
  }

  async delete(userId: string, addressId: string): Promise<void> {
    await addressesRepository.runInTransaction(async (client) => {
      const currentAddress = await this.ensureAddressBelongsToUser(addressId, userId, client);
      const beforeData = this.toAddressSnapshot(currentAddress);

      await addressChangeLogsRepository.create(
        {
          userId,
          addressId,
          operation: AddressChangeOperation.DELETE,
          beforeData,
        },
        client,
      );

      await addressesRepository.delete(addressId, client);
    });
  }

  private async ensureAddressBelongsToUser(
    addressId: string,
    userId: string,
    client?: Parameters<typeof addressesRepository.findByIdAndUserId>[2],
  ): Promise<Address> {
    const address = await addressesRepository.findByIdAndUserId(addressId, userId, client);

    if (!address) {
      throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
    }

    return address;
  }

  private toAddressSnapshot(address: Address): JsonObject {
    return {
      id: address.id,
      userId: address.userId,
      title: address.title,
      zipCode: address.zipCode,
      street: address.street,
      number: address.number,
      complement: address.complement,
      neighborhood: address.neighborhood,
      city: address.city,
      state: address.state,
      country: address.country,
      createdAt: address.createdAt.toISOString(),
      updatedAt: address.updatedAt.toISOString(),
    };
  }

  private getChangedFields(address: Address, data: UpdateAddressInput): JsonObject {
    const changedFields: JsonObject = {};

    for (const field of ADDRESS_EDITABLE_FIELDS) {
      if (!this.hasField(data, field)) {
        continue;
      }

      const beforeValue = address[field];
      const afterValue = data[field];

      if (afterValue !== undefined && beforeValue !== afterValue) {
        changedFields[field] = {
          before: beforeValue,
          after: afterValue,
        };
      }
    }

    return changedFields;
  }

  private hasField(data: UpdateAddressInput, field: AddressEditableField): boolean {
    return Object.prototype.hasOwnProperty.call(data, field);
  }
}

export const addressesService = new AddressesService();
