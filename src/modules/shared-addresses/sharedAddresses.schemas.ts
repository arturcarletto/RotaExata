import { z } from 'zod';

export const createSharedAddressParamsSchema = z.object({
  id: z.string().uuid('Address id must be a valid UUID'),
});

export const createSharedAddressSchema = z.object({
  expiresInSeconds: z
    .number({
      required_error: 'Expiration time is required',
      invalid_type_error: 'Expiration time must be a number',
    })
    .int('Expiration time must be an integer')
    .min(5, 'Expiration time must be at least 5 seconds')
    .max(604800, 'Expiration time must be at most 604800 seconds'),
});

export const getSharedAddressParamsSchema = z.object({
  token: z.string().trim().min(1, 'Share token is required'),
});

export type CreateSharedAddressInput = z.infer<typeof createSharedAddressSchema>;
