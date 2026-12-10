import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ImportLeads } from '@/modules/intake/application/import-leads'
import {
  GetWebhookIntegration,
  ListIntakeEvents,
  RotateIntakeKey,
  SaveWebhookSettings,
} from '@/modules/intake/application/manage-integration'
import { ReceiveLead } from '@/modules/intake/application/receive-lead'
import { INTAKE_EVENT_REPOSITORY, type IntakeEventRepository } from '@/modules/intake/domain/intake-event'
import { INTAKE_KEYS, type IntakeKeys } from '@/modules/intake/domain/intake-keys'
import { INTEGRATION_REPOSITORY, type IntegrationRepository } from '@/modules/intake/domain/integration'
import { LEAD_INTAKE, type LeadIntake } from '@/modules/intake/domain/lead-intake'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/domain/crm-people'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { ActivityPersistenceModule } from '@/modules/activities/infrastructure/activity-persistence.module'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { CreateLeadIntake } from './create-lead.intake'
import { CryptoIntakeKeys } from './crypto-intake.keys'
import { IntakeController } from './http/intake.controller'
import { IntegrationsController } from './http/integrations.controller'
import { INTAKE_EVENT_MODEL, IntakeEventSchema } from './persistence/intake-event.schema'
import { INTEGRATION_MODEL, IntegrationSchema } from './persistence/integration.schema'
import { MongoIntakeEventRepository, MongoIntegrationRepository } from './persistence/mongo-intake.repositories'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: INTEGRATION_MODEL, schema: IntegrationSchema },
      { name: INTAKE_EVENT_MODEL, schema: IntakeEventSchema },
    ]),
    LeadsModule,
    OrganizationsModule,
    ActivityPersistenceModule,
  ],
  controllers: [IntakeController, IntegrationsController],
  providers: [
    { provide: INTEGRATION_REPOSITORY, useClass: MongoIntegrationRepository },
    { provide: INTAKE_EVENT_REPOSITORY, useClass: MongoIntakeEventRepository },
    { provide: INTAKE_KEYS, useClass: CryptoIntakeKeys },
    {
      provide: LEAD_INTAKE,
      inject: [CreateLead, LEAD_TIMELINE, CRM_PEOPLE, ACTIVITY_REPOSITORY],
      useFactory: (createLead: CreateLead, timeline: LeadTimeline, people: CrmPeople, activities: ActivityRepository) =>
        new CreateLeadIntake({ createLead, timeline, people, activities }),
    },
    {
      provide: ReceiveLead,
      inject: [INTEGRATION_REPOSITORY, INTAKE_EVENT_REPOSITORY, INTAKE_KEYS, LEAD_INTAKE, UNIT_OF_WORK],
      useFactory: (
        integrations: IntegrationRepository,
        events: IntakeEventRepository,
        keys: IntakeKeys,
        leads: LeadIntake,
        unitOfWork: UnitOfWork,
      ) => new ReceiveLead({ integrations, events, keys, leads, unitOfWork }),
    },
    {
      provide: ImportLeads,
      inject: [LEAD_INTAKE, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (leads: LeadIntake, auditLog: AuditLog, unitOfWork: UnitOfWork) => new ImportLeads(leads, auditLog, unitOfWork),
    },
    {
      provide: RotateIntakeKey,
      inject: [INTEGRATION_REPOSITORY, INTAKE_KEYS, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (integrations: IntegrationRepository, keys: IntakeKeys, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new RotateIntakeKey(integrations, keys, auditLog, unitOfWork),
    },
    {
      provide: SaveWebhookSettings,
      inject: [INTEGRATION_REPOSITORY, LEAD_INTAKE, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (integrations: IntegrationRepository, leads: LeadIntake, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new SaveWebhookSettings(integrations, leads, auditLog, unitOfWork),
    },
    {
      provide: GetWebhookIntegration,
      inject: [INTEGRATION_REPOSITORY],
      useFactory: (integrations: IntegrationRepository) => new GetWebhookIntegration(integrations),
    },
    {
      provide: ListIntakeEvents,
      inject: [INTAKE_EVENT_REPOSITORY],
      useFactory: (events: IntakeEventRepository) => new ListIntakeEvents(events),
    },
  ],
  exports: [INTAKE_EVENT_REPOSITORY, INTEGRATION_REPOSITORY],
})
export class IntakeModule {}
