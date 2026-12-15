import { Inject, Injectable } from '@nestjs/common'
import type { ThrottlerStorage } from '@nestjs/throttler'
import type { Redis } from 'ioredis'
import { REDIS_CLIENT } from '@/core/cache/redis.client'

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async increment(key: string, ttlMs: number, limit: number, blockDurationMs: number, throttlerName: string) {
    const hitsKey = `throttle:${throttlerName}:${key}:hits`
    const blockKey = `throttle:${throttlerName}:${key}:blocked`

    const { totalHits, hitsExpireInMs } = await this.countHit(hitsKey, ttlMs)
    if (totalHits > limit) await this.redis.set(blockKey, '1', 'PX', blockDurationMs, 'NX')
    const blockExpiresInMs = await this.redis.pttl(blockKey)

    return {
      totalHits,
      timeToExpire: toSeconds(hitsExpireInMs),
      isBlocked: blockExpiresInMs > 0,
      timeToBlockExpire: toSeconds(blockExpiresInMs),
    }
  }

  private async countHit(hitsKey: string, ttlMs: number) {
    const results = await this.redis.multi().incr(hitsKey).pexpire(hitsKey, ttlMs, 'NX').pttl(hitsKey).exec()
    const [incrResult, , pttlResult] = results ?? []

    return { totalHits: Number(incrResult?.[1] ?? 0), hitsExpireInMs: Number(pttlResult?.[1] ?? 0) }
  }
}

function toSeconds(milliseconds: number) {
  return Math.max(0, Math.ceil(milliseconds / 1000))
}
