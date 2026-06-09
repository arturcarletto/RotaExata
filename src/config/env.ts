import 'dotenv/config';

import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid URL'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must contain at least 32 characters'),
  JWT_EXPIRES_IN: z.string().min(1, 'JWT_EXPIRES_IN is required'),
  JWT_SHARE_SECRET: z.string().min(32, 'JWT_SHARE_SECRET must contain at least 32 characters'),
  APP_URL: z.string().url('APP_URL must be a valid URL'),
  CORS_ORIGIN: z.string().min(1, 'CORS_ORIGIN is required').default('*'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const errors = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');

  throw new Error(`Invalid environment variables: ${errors}`);
}

export const env = parsedEnv.data;
