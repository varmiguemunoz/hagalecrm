import { type DependencyStatus, type Health, healthSchema } from '@hagalecrm/shared'
import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { InjectConnection } from '@nestjs/mongoose'
import { SkipThrottle } from '@nestjs/throttler'
import type { Redis } from 'ioredis'
import type { Connection } from 'mongoose'
import { Public } from '@/shared/infrastructure/http/auth.decorators'
import { isRedisReady, REDIS_CLIENT } from '@/shared/infrastructure/redis/redis.client'

@Public()
@SkipThrottle()
@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(
    @InjectConnection() private readonly connection: Connection,
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
  ) {}

  @ApiContract({ summary: 'Check that the API, the database and the cache are up', response: healthSchema, isPublic: true })
  @Get()
  async check(): Promise<Health> {
    const [database, cache] = await Promise.all([this.databaseStatus(), this.cacheStatus()])
    const isHealthy = database === 'up' && cache === 'up'
    const health: Health = { status: isHealthy ? 'ok' : 'down', database, cache }

    if (!isHealthy) throw new ServiceUnavailableException(health)
    return health
  }

  private async databaseStatus(): Promise<DependencyStatus> {
    try {
      await this.connection.db?.admin().ping()
      return this.connection.readyState === 1 ? 'up' : 'down'
    } catch {
      return 'down'
    }
  }

  private async cacheStatus(): Promise<DependencyStatus> {
    if (!isRedisReady(this.redis)) return 'down'

    try {
      await this.redis.ping()
      return 'up'
    } catch {
      return 'down'
    }
  }
}
