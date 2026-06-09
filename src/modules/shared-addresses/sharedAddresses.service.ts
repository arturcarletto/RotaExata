import type { Address } from '@prisma/client';

import { env } from '../../config/env';
import { addressesRepository } from '../addresses/addresses.repository';
import { AppError } from '../../shared/errors/AppError';
import { signAddressShareToken, verifyAddressShareToken } from '../../shared/utils/jwt';
import type { CreateSharedAddressInput } from './sharedAddresses.schemas';

type SharedAddressUrlResponse = {
  url: string;
  expiresInSeconds: number;
};

type SharedAddressResponse = Omit<Address, 'userId'>;

class SharedAddressesService {
  async createShareUrl(
    userId: string,
    addressId: string,
    data: CreateSharedAddressInput,
  ): Promise<SharedAddressUrlResponse> {
    const address = await addressesRepository.findByIdAndUserId(addressId, userId);

    if (!address) {
      throw new AppError('Address not found', 404, 'ADDRESS_NOT_FOUND');
    }

    const token = signAddressShareToken(
      {
        addressId,
        ownerId: userId,
        purpose: 'address-share',
      },
      data.expiresInSeconds,
    );

    return {
      url: `${this.getAppUrl()}/shared/${token}`,
      expiresInSeconds: data.expiresInSeconds,
    };
  }

  async getSharedAddress(token: string): Promise<SharedAddressResponse> {
    const payload = verifyAddressShareToken(token);
    const address = await addressesRepository.findById(payload.addressId);

    if (!address || address.userId !== payload.ownerId) {
      throw new AppError('Shared address not found', 404, 'SHARED_ADDRESS_NOT_FOUND');
    }

    return this.toSharedAddressResponse(address);
  }

  private getAppUrl(): string {
    return env.APP_URL.replace(/\/$/, '');
  }

  private toSharedAddressResponse(address: Address): SharedAddressResponse {
    const { userId: _userId, ...sharedAddress } = address;

    return sharedAddress;
  }
}

export const sharedAddressesService = new SharedAddressesService();
