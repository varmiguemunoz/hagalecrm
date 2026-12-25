import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { IntakeController } from '@/modules/intake/controllers/intake.controller'
import { IntegrationsController } from '@/modules/intake/controllers/integrations.controller'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { INTAKE_EVENT_MODEL, IntakeEventSchema } from '@/modules/intake/schemas/intake-event.schema'
import { INTEGRATION_MODEL, IntegrationSchema } from '@/modules/intake/schemas/integration.schema'
import { IntakeEventsService } from '@/modules/intake/services/intake-events.service'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import { LeadImportService } from '@/modules/intake/services/lead-import.service'
import { IntakeAlarmService } from '@/modules/intake/services/intake-alarm.service'
import { IntakeRetryQueue } from '@/modules/intake/services/intake-retry-queue.service'
import { LeadIntakeService } from '@/modules/intake/services/lead-intake.service'
import { WebhookIntegrationService } from '@/modules/intake/services/webhook-integration.service'
import { IntakeLeadEventsSubscriber } from '@/modules/intake/subscribers/intake-lead-events.subscriber'
import { LeadsModule } from '@/modules/leads/leads.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { IntakeCrmEventsSubscriber } from '@/modules/intake/subscribers/intake-crm-events.subscriber'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: INTAKE_EVENT_MODEL, schema: IntakeEventSchema },
      { name: INTEGRATION_MODEL, schema: IntegrationSchema },
    ]),
    LeadsModule,
    WorkspacesModule,
    ActivityStoreModule,
  ],
  controllers: [IntakeController, IntegrationsController],
  providers: [
    IntakeCrmEventsSubscriber,
    IntakeEventRepository,
    IntegrationRepository,
    IntakeLeadsService,
    LeadIntakeService,
    IntakeAlarmService,
    IntakeRetryQueue,
    LeadImportService,
    IntakeEventsService,
    WebhookIntegrationService,
    IntakeLeadEventsSubscriber,
  ],
  exports: [IntakeEventRepository, IntegrationRepository, LeadIntakeService],
})
class IntakeModule {}

export { IntakeModule }
