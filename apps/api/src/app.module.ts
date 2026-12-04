import { Module, StandardSchemaValidationPipe } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core'
import { MongooseModule } from '@nestjs/mongoose'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { HealthModule } from '@/modules/health/infrastructure/health.module'
import { env } from '@/shared/infrastructure/config/env'
import { DomainErrorFilter } from '@/shared/infrastructure/http/domain-error.filter'

const ONE_MINUTE = 60_000
const REQUESTS_PER_MINUTE = 120

@Module({
  imports: [
    MongooseModule.forRoot(env.MONGODB_URI, { dbName: env.MONGODB_DB_NAME }),
    ThrottlerModule.forRoot([{ ttl: ONE_MINUTE, limit: REQUESTS_PER_MINUTE }]),
    AuthModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
    { provide: APP_FILTER, useClass: DomainErrorFilter },
  ],
})
export class AppModule {}
