import type { Health } from '@hagalecrm/shared'
import { Controller, Get, ServiceUnavailableException } from '@nestjs/common'
import { InjectConnection } from '@nestjs/mongoose'
import { SkipThrottle } from '@nestjs/throttler'
import type { Connection } from 'mongoose'
import { Public } from '@/shared/infrastructure/http/auth.decorators'

@Public()
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  @Get()
  async check(): Promise<Health> {
    const isDatabaseUp = await this.pingDatabase()
    if (!isDatabaseUp) throw new ServiceUnavailableException({ status: 'down', database: 'down' } satisfies Health)

    return { status: 'ok', database: 'up' }
  }

  private async pingDatabase() {
    try {
      await this.connection.db?.admin().ping()
      return this.connection.readyState === 1
    } catch {
      return false
    }
  }
}
