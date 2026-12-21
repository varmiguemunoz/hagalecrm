import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common'
import type { Redis } from 'ioredis'
import { Cache } from '@/core/cache/cache'
import { env } from '@/config/env'
import { createRedisClient, REDIS_CLIENT } from '@/core/cache/redis.client'
import { RedisThrottlerStorage } from '@/core/cache/throttler-storage.redis'

@Global()
@Module({
  providers: [{ provide: REDIS_CLIENT, useFactory: () => createRedisClient(env.REDIS_URL) }, Cache, RedisThrottlerStorage],
  exports: [REDIS_CLIENT, Cache, RedisThrottlerStorage],
})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  onModuleDestroy() {
    this.redis.disconnect()
  }
}
