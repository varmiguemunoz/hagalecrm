import { Inject, Injectable, Logger } from '@nestjs/common'
import type { ThrottlerStorage } from '@nestjs/throttler'
import type { Redis } from 'ioredis'
import { isRedisReady, REDIS_CLIENT } from '@/core/cache/redis.client'

const NOT_LIMITED = { totalHits: 0, timeToExpire: 0, isBlocked: false, timeToBlockExpire: 0 }

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(RedisThrottlerStorage.name)

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async increment(key: string, ttlMs: number, limit: number, blockDurationMs: number, throttlerName: string) {
    if (!isRedisReady(this.redis)) return NOT_LIMITED

    try {
      return await this.record(key, ttlMs, limit, blockDurationMs, throttlerName)
    } catch (error) {
      this.logger.error(`Requests are not limited: ${String(error)}`)
      return NOT_LIMITED
    }
  }

  private async record(key: string, ttlMs: number, limit: number, blockDurationMs: number, throttlerName: string) {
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
