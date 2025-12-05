import { z } from 'zod';

const envSchema = z.object({
  PORT: z
    .string()
    .default('3002')
    .transform((val) => parseInt(val, 10)),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  TEMPORAL_ADDRESS: z.string().default('localhost:7233'),
  TEMPORAL_NAMESPACE: z.string().default('default'),
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
