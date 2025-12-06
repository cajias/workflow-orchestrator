import { z } from 'zod';

const envSchema = z.object({
  PORT: z
    .string()
    .default('3001')
    .transform((val) => parseInt(val, 10)),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  AGENT_TYPE: z.enum(['mock', 'echo', 'claude']).default('mock'),
  TEMPORAL_ADDRESS: z.string().default('localhost:7233'),
  TEMPORAL_NAMESPACE: z.string().default('default'),
  WORKSPACE_DIR: z.string().default('agent-workspace'),
  // Authentication (optional - Claude CLI checks these in priority order)
  CLAUDE_CODE_OAUTH_TOKEN: z.string().optional(), // Subscription (remote containers)
  ANTHROPIC_API_KEY: z.string().optional(), // Pay-per-token (fallback)
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
