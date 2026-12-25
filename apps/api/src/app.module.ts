import { Module, StandardSchemaValidationPipe } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core'
import { MongooseModule } from '@nestjs/mongoose'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { AuthModule } from '@/modules/auth/auth.module'
import { HealthModule } from '@/core/health/health.module'
import { ActivitiesModule } from '@/modules/activities/activities.module'
import { DashboardsModule } from '@/modules/dashboards/dashboards.module'
import { ConversionsModule } from '@/modules/conversions/conversions.module'
import { IntakeModule } from '@/modules/intake/intake.module'
import { NotificationsModule } from '@/modules/notifications/notifications.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { OnboardingModule } from '@/modules/onboarding/onboarding.module'
import { TeamModule } from '@/modules/team/team.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { AuditModule } from '@/core/audit/audit.module'
import { TimeModule } from '@/core/time/time.module'
import { EmailModule } from '@/core/email/email.module'
import { WhatsappModule } from '@/core/whatsapp/whatsapp.module'
import { env } from '@/config/env'
import { DomainErrorFilter } from '@/core/errors/domain-error.filter'
import { OutboxModule } from '@/core/events/outbox.module'
import { PersistenceModule } from '@/core/database/persistence.module'
import { RedisModule } from '@/core/cache/redis.module'
import { AlertsModule } from '@/core/alerts/alerts.module'
import { RedisThrottlerStorage } from '@/core/cache/throttler-storage.redis'

const ONE_MINUTE = 60_000
const REQUESTS_PER_MINUTE = 120
const FIND_DATABASE_WITHIN_MS = 5_000

@Module({
  imports: [
    MongooseModule.forRoot(env.MONGODB_URI, { dbName: env.MONGODB_DB_NAME, serverSelectionTimeoutMS: FIND_DATABASE_WITHIN_MS }),
    PersistenceModule,
    OutboxModule,
    RedisModule,
    AuditModule,
    EmailModule,
    AlertsModule,
    WhatsappModule,
    TimeModule,
    ThrottlerModule.forRootAsync({
      inject: [RedisThrottlerStorage],
      useFactory: (storage: RedisThrottlerStorage) => ({
        throttlers: [{ ttl: ONE_MINUTE, limit: REQUESTS_PER_MINUTE }],
        storage,
      }),
    }),
    AuthModule,
    WorkspacesModule,
    OnboardingModule,
    TeamModule,
    LeadsModule,
    ActivitiesModule,
    IntakeModule,
    ConversionsModule,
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
