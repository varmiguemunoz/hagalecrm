import { Inject, Injectable } from '@nestjs/common'
import type { Redis } from 'ioredis'
import { REDIS_CLIENT } from '@/core/cache/redis.client'

const KEY_PREFIX = 'cache:'

@Injectable()
class Cache {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async get<Value>(key: string): Promise<Value | null> {
    const storedValue = await this.redis.get(KEY_PREFIX + key)
    if (storedValue === null) return null
    return JSON.parse(storedValue) as Value
  }

  async set<Value>(key: string, value: Value, ttlSeconds: number) {
    assertValidTtl(ttlSeconds)
    await this.redis.set(KEY_PREFIX + key, JSON.stringify(value), 'EX', ttlSeconds)
  }

  async claim(key: string, ttlSeconds: number) {
    assertValidTtl(ttlSeconds)
    const result = await this.redis.set(KEY_PREFIX + key, '1', 'EX', ttlSeconds, 'NX')
    return result === 'OK'
  }

  async remember<Value>(key: string, ttlSeconds: number, load: () => Promise<Value>) {
    const cachedValue = await this.get<Value>(key)
    if (cachedValue !== null) return cachedValue

    const freshValue = await load()
    await this.set(key, freshValue, ttlSeconds)
    return freshValue
  }

  async forget(key: string) {
    await this.redis.del(KEY_PREFIX + key)
  }
}

function assertValidTtl(ttlSeconds: number) {
  const isPositiveWholeNumber = Number.isInteger(ttlSeconds) && ttlSeconds > 0
  if (!isPositiveWholeNumber) throw new Error('Cache TTL must be a positive whole number of seconds')
}

export { Cache }
