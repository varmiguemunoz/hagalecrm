import { Global, Inject, Module, type OnModuleDestroy } from '@nestjs/common'
import type { Redis } from 'ioredis'
import { CACHE } from '@/shared/domain/cache'
import { env } from '@/shared/infrastructure/config/env'
import { createRedisClient, REDIS_CLIENT } from './redis.client'
import { RedisCache } from './redis-cache'
import { RedisThrottlerStorage } from './redis-throttler.storage'

@Global()
@Module({
  providers: [
    { provide: REDIS_CLIENT, useFactory: () => createRedisClient(env.REDIS_URL) },
    { provide: CACHE, useClass: RedisCache },
    RedisThrottlerStorage,
  ],
  exports: [REDIS_CLIENT, CACHE, RedisThrottlerStorage],
})
export class RedisModule implements OnModuleDestroy {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  onModuleDestroy() {
    this.redis.disconnect()
  }
}
