import type { INestApplication } from '@nestjs/common'
import type { Redis } from 'ioredis'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { type Cache, CACHE } from '@/shared/domain/cache'
import { REDIS_CLIENT } from '@/shared/infrastructure/redis/redis.client'
import { closeTestApp, createTestApp } from '@test/support/test-app'

describe('RedisCache', () => {
  let app: INestApplication
  let cache: Cache
  let redis: Redis

  beforeAll(async () => {
    app = await createTestApp()
    cache = app.get<Cache>(CACHE)
    redis = app.get<Redis>(REDIS_CLIENT)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('returns what was stored', async () => {
    await cache.set('metrics:crm_1', { leads: 12 }, 60)

    expect(await cache.get('metrics:crm_1')).toEqual({ leads: 12 })
  })

  it('stores every value with an expiration', async () => {
    await cache.set('metrics:crm_2', { leads: 3 }, 60)

    expect(await redis.ttl('cache:metrics:crm_2')).toBeGreaterThan(0)
  })

  it('rejects a value without a valid expiration', async () => {
    await expect(cache.set('metrics:crm_3', { leads: 1 }, 0)).rejects.toThrow('positive whole number')
  })

  it('loads a value once and serves it from the cache afterwards', async () => {
    const load = vi.fn().mockResolvedValue({ leads: 7 })

    await cache.remember('metrics:crm_4', 60, load)
    const secondRead = await cache.remember('metrics:crm_4', 60, load)

    expect(secondRead).toEqual({ leads: 7 })
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('forgets a value', async () => {
    await cache.set('metrics:crm_5', { leads: 9 }, 60)

    await cache.forget('metrics:crm_5')

    expect(await cache.get('metrics:crm_5')).toBeNull()
  })
})
