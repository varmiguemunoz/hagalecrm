import { Module } from '@nestjs/common'
import { GetWebhookIntegration } from '@/modules/intake/application/get-webhook-integration'
import { ImportLeads } from '@/modules/intake/application/import-leads'
import { ListIntakeEvents } from '@/modules/intake/application/list-intake-events'
import { ReceiveLead } from '@/modules/intake/application/receive-lead'
import { RotateIntakeKey } from '@/modules/intake/application/rotate-intake-key'
import { SaveWebhookSettings } from '@/modules/intake/application/save-webhook-settings'
import { MongoIntakeEventRepository } from '@/modules/intake/adapters/intake-event.repository.mongo'
import { INTAKE_EVENT_REPOSITORY } from '@/modules/intake/ports/intake-event.repository'
import { CryptoIntakeKeys } from '@/modules/intake/adapters/intake-keys.crypto'
import { INTAKE_KEYS } from '@/modules/intake/ports/intake-keys'
import { MongoIntegrationRepository } from '@/modules/intake/adapters/integration.repository.mongo'
import { INTEGRATION_REPOSITORY } from '@/modules/intake/ports/integration.repository'
import { CreateLeadIntake } from '@/modules/intake/adapters/lead-intake.create-lead'
import { LEAD_INTAKE } from '@/modules/intake/ports/lead-intake'
import { INTAKE_EVENT_MODEL, IntakeEventSchema } from '@/modules/intake/adapters/intake-event.schema'
import { INTEGRATION_MODEL, IntegrationSchema } from '@/modules/intake/adapters/integration.schema'
import { IntakeController } from '@/modules/intake/http/intake.controller'
import { IntegrationsController } from '@/modules/intake/http/integrations.controller'
import { LeadsModule } from '@/modules/leads/leads.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { MongooseModule } from '@nestjs/mongoose'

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
    GetWebhookIntegration,
    ImportLeads,
    ListIntakeEvents,
    ReceiveLead,
    RotateIntakeKey,
    SaveWebhookSettings,
    { provide: INTAKE_EVENT_REPOSITORY, useClass: MongoIntakeEventRepository },
    { provide: INTAKE_KEYS, useClass: CryptoIntakeKeys },
    { provide: INTEGRATION_REPOSITORY, useClass: MongoIntegrationRepository },
    { provide: LEAD_INTAKE, useClass: CreateLeadIntake },
  ],
  exports: [INTAKE_EVENT_REPOSITORY, INTEGRATION_REPOSITORY],
})
export class IntakeModule {}
