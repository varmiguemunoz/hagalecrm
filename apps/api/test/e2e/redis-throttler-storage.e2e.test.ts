import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { RedisThrottlerStorage } from '@/shared/infrastructure/redis/redis-throttler.storage'
import { closeTestApp, createTestApp } from '@test/support/test-app'

const ONE_MINUTE = 60_000
const LIMIT = 2

describe('RedisThrottlerStorage', () => {
  let app: INestApplication
  let storage: RedisThrottlerStorage

  beforeAll(async () => {
    app = await createTestApp()
    storage = app.get(RedisThrottlerStorage)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('counts hits inside the window without blocking', async () => {
    await storage.increment('client-a', ONE_MINUTE, LIMIT, ONE_MINUTE, 'default')
    const record = await storage.increment('client-a', ONE_MINUTE, LIMIT, ONE_MINUTE, 'default')

    expect(record).toMatchObject({ totalHits: 2, isBlocked: false })
    expect(record.timeToExpire).toBeGreaterThan(0)
  })

  it('blocks a client that goes over the limit', async () => {
    for (let hit = 0; hit < LIMIT; hit++) {
      await storage.increment('client-b', ONE_MINUTE, LIMIT, ONE_MINUTE, 'default')
    }

    const record = await storage.increment('client-b', ONE_MINUTE, LIMIT, ONE_MINUTE, 'default')

    expect(record.isBlocked).toBe(true)
    expect(record.timeToBlockExpire).toBeGreaterThan(0)
  })

  it('keeps separate counters per client', async () => {
    const record = await storage.increment('client-c', ONE_MINUTE, LIMIT, ONE_MINUTE, 'default')

    expect(record.totalHits).toBe(1)
  })
})
