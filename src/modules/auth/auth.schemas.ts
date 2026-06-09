import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Email must be valid').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;
