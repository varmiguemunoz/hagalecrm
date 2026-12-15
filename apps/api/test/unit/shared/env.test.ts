import { describe, expect, it } from 'vitest'
import { envSchema } from '@/shared/infrastructure/config/env'

const requiredEnv = {
  FRONTEND_URL: 'https://app.example.com',
  MONGODB_URI: 'mongodb://localhost:27017',
  REDIS_URL: 'redis://localhost:6379',
  CLERK_SECRET_KEY: 'sk_test_example',
  CLERK_WEBHOOK_SIGNING_SECRET: 'whsec_example',
}

describe('envSchema', () => {
  it('refuses to run in production without a Resend key', () => {
    const result = envSchema.safeParse({ ...requiredEnv, NODE_ENV: 'production' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['RESEND_API_KEY'])
  })

  it('runs in production with a Resend key', () => {
    const result = envSchema.safeParse({ ...requiredEnv, NODE_ENV: 'production', RESEND_API_KEY: 're_example' })

    expect(result.success).toBe(true)
  })

  it('logs emails in development when there is no Resend key', () => {
    const result = envSchema.safeParse({ ...requiredEnv, NODE_ENV: 'development' })

    expect(result.success).toBe(true)
  })
})
