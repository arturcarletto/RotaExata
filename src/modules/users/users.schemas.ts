import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Email must be valid').toLowerCase(),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
