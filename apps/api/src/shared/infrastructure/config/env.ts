import { z } from 'zod'

loadDotEnvFileIfPresent()

const envSchema = z.object({
  PORT: z.coerce.number().int().default(3000),
  FRONTEND_URL: z.url(),
  MONGODB_URI: z.string().min(1),
  MONGODB_DB_NAME: z.string().min(1).default('hagalecrm'),
  REDIS_URL: z.string().min(1),
  CLERK_SECRET_KEY: z.string().startsWith('sk_'),
  CLERK_WEBHOOK_SIGNING_SECRET: z.string().min(1),
})

export const env = parseEnv()

function loadDotEnvFileIfPresent() {
  try {
    process.loadEnvFile()
  } catch {
    return
  }
}

function parseEnv() {
  const result = envSchema.safeParse(process.env)
  if (result.success) return result.data

  console.error('Invalid environment variables:\n' + z.prettifyError(result.error))
  process.exit(1)
}
