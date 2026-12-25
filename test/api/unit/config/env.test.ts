import { describe, expect, it } from 'vitest'
import { envSchema } from '@/config/env'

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

  it('accepts a secrets key of 32 bytes in base64, or none', () => {
    const key = Buffer.alloc(32, 7).toString('base64')

    expect(envSchema.safeParse({ ...requiredEnv, SECRETS_KEY: key }).data?.SECRETS_KEY).toBe(key)
    expect(envSchema.safeParse({ ...requiredEnv, SECRETS_KEY: '' }).success).toBe(true)
  })

  it('refuses a secrets key of another size', () => {
    const result = envSchema.safeParse({ ...requiredEnv, SECRETS_KEY: Buffer.alloc(16, 7).toString('base64') })

    expect(result.error?.issues[0]?.path).toEqual(['SECRETS_KEY'])
  })
})
