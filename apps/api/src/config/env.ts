import { z } from 'zod'

loadDotEnvFileIfPresent()

const envFields = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  FRONTEND_URL: z.url(),
  MONGODB_URI: z.string().min(1),
  MONGODB_DB_NAME: z.string().min(1).default('hagalecrm'),
  REDIS_URL: z.string().min(1),
  CLERK_SECRET_KEY: z.string().startsWith('sk_'),
  CLERK_WEBHOOK_SIGNING_SECRET: z.string().min(1),
  RESEND_API_KEY: z.preprocess(emptyAsMissing, z.string().startsWith('re_').optional()),
  EMAIL_FROM: z.string().min(3).default('HágaleCRM <noreply@alimunozadvisory.com>'),
  WASENDER_API_KEY: z.preprocess(emptyAsMissing, z.string().min(1).optional()),
  REPORT_TIMEZONE: z.string().min(1).default('America/Bogota'),
  ALERT_EMAILS: z.preprocess(emptyAsMissing, z.string().min(3).optional()),
  DOCS_USER: z.preprocess(emptyAsMissing, z.string().min(1).optional()),
  DOCS_PASSWORD: z.preprocess(emptyAsMissing, z.string().min(12).optional()),
  SECRETS_KEY: z.preprocess(
    emptyAsMissing,
    z
      .string()
      .regex(/^[A-Za-z0-9+/]{43}=$/, 'SECRETS_KEY must be 32 bytes in base64')
      .optional(),
  ),
})

export const envSchema = envFields.refine((value) => value.NODE_ENV !== 'production' || value.RESEND_API_KEY !== undefined, {
  message: 'RESEND_API_KEY is required in production, otherwise emails are only logged',
  path: ['RESEND_API_KEY'],
})

export const env = parseEnv()

function emptyAsMissing(value: unknown) {
  return value === '' ? undefined : value
}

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
