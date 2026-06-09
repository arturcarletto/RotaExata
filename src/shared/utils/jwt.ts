import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';

import { env } from '../../config/env';
import { AppError } from '../errors/AppError';

const accessTokenPayloadSchema = z.object({
  userId: z.string().uuid(),
});

const addressShareTokenPayloadSchema = z.object({
  addressId: z.string().uuid(),
  ownerId: z.string().uuid(),
  purpose: z.literal('address-share'),
});

export type AccessTokenPayload = z.infer<typeof accessTokenPayloadSchema>;
export type AddressShareTokenPayload = z.infer<typeof addressShareTokenPayloadSchema>;

export function signAccessToken(payload: AccessTokenPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decodedToken = jwt.verify(token, env.JWT_SECRET);

    return accessTokenPayloadSchema.parse(decodedToken);
  } catch {
    throw new AppError('Invalid or expired token', 401, 'INVALID_TOKEN');
  }
}

export function signAddressShareToken(
  payload: AddressShareTokenPayload,
  expiresInSeconds: number,
): string {
  const options: SignOptions = {
    expiresIn: expiresInSeconds,
  };

  return jwt.sign(payload, env.JWT_SHARE_SECRET, options);
}

export function verifyAddressShareToken(token: string): AddressShareTokenPayload {
  try {
    const decodedToken = jwt.verify(token, env.JWT_SHARE_SECRET);

    return addressShareTokenPayloadSchema.parse(decodedToken);
  } catch {
    throw new AppError('Invalid or expired shared address token', 401, 'INVALID_SHARE_TOKEN');
  }
}
