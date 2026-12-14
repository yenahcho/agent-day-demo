import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.url(),
  API_BASE_URL: z.url(),
  READONLY_DATABASE_URL: z.url(),
  GENERATIVE_UI_MODEL: z.string().min(1).default('claude-haiku-5.5'),
});

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  API_BASE_URL: process.env.API_BASE_URL,
  READONLY_DATABASE_URL: process.env.READONLY_DATABASE_URL,
  GENERATIVE_UI_MODEL: process.env.GENERATIVE_UI_MODEL,
});
