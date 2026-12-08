import { Module, StandardSchemaValidationPipe } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core'
import { MongooseModule } from '@nestjs/mongoose'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { HealthModule } from '@/modules/health/infrastructure/health.module'
import { ActivitiesModule } from '@/modules/activities/infrastructure/activities.module'
import { DashboardsModule } from '@/modules/dashboards/infrastructure/dashboards.module'
import { DirectoryModule } from '@/modules/directory/infrastructure/directory.module'
import { IntakeModule } from '@/modules/intake/infrastructure/intake.module'
import { NotificationsModule } from '@/modules/notifications/infrastructure/notifications.module'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { OnboardingModule } from '@/modules/onboarding/infrastructure/onboarding.module'
import { TeamModule } from '@/modules/team/infrastructure/team.module'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { AuditModule } from '@/shared/infrastructure/audit/audit.module'
import { EmailModule } from '@/shared/infrastructure/email/email.module'
import { env } from '@/shared/infrastructure/config/env'
import { DomainErrorFilter } from '@/shared/infrastructure/http/domain-error.filter'
import { OutboxModule } from '@/shared/infrastructure/outbox/outbox.module'
import { PersistenceModule } from '@/shared/infrastructure/persistence/persistence.module'
import { RedisModule } from '@/shared/infrastructure/redis/redis.module'
import { RedisThrottlerStorage } from '@/shared/infrastructure/redis/redis-throttler.storage'

const ONE_MINUTE = 60_000
const REQUESTS_PER_MINUTE = 120

@Module({
  imports: [
    MongooseModule.forRoot(env.MONGODB_URI, { dbName: env.MONGODB_DB_NAME }),
    PersistenceModule,
    OutboxModule,
    RedisModule,
    AuditModule,
    EmailModule,
    ThrottlerModule.forRootAsync({
      inject: [RedisThrottlerStorage],
      useFactory: (storage: RedisThrottlerStorage) => ({
        throttlers: [{ ttl: ONE_MINUTE, limit: REQUESTS_PER_MINUTE }],
        storage,
      }),
    }),
    AuthModule,
    OrganizationsModule,
    OnboardingModule,
    TeamModule,
    LeadsModule,
    ActivitiesModule,
    IntakeModule,
    DirectoryModule,
    NotificationsModule,
    DashboardsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
    { provide: APP_FILTER, useClass: DomainErrorFilter },
  ],
})
export class AppModule {}
