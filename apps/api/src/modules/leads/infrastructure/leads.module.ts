import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { DeleteLead, DiscardLead, RestoreLead } from '@/modules/leads/application/discard-lead'
import { ExportLeads } from '@/modules/leads/application/export-leads'
import { GetBoard } from '@/modules/leads/application/get-board'
import { MoveLead } from '@/modules/leads/application/move-lead'
import { SaveStages } from '@/modules/leads/application/save-stages'
import { GetLead, ListLeads } from '@/modules/leads/application/lead-queries'
import { UpdateLead } from '@/modules/leads/application/update-lead'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/domain/crm-people'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/domain/lead.repository'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import { WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { ActivityPersistenceModule } from '@/modules/activities/infrastructure/activity-persistence.module'
import { LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import { ActivityLeadTimeline } from './activity-lead-timeline'
import {
  COMPANY_REPOSITORY,
  type CompanyRepository,
  CONTACT_REPOSITORY,
  type ContactRepository,
} from '@/modules/directory/domain/directory'
import { DirectoryPersistenceModule } from '@/modules/directory/infrastructure/directory-persistence.module'
import { LEAD_DIRECTORY, type LeadDirectory } from '@/modules/leads/domain/lead-directory'
import { RepositoryLeadDirectory } from './repository-lead.directory'
import { LEAD_NOTIFIER, type LeadNotifier } from '@/modules/leads/domain/lead-notifier'
import { LEAD_STATS } from '@/modules/leads/domain/lead-stats'
import { NotificationsCoreModule } from '@/modules/notifications/infrastructure/notifications-core.module'
import { MongoLeadStats } from './persistence/mongo-lead.stats'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines/domain/stage.repository'
import { PipelinesModule } from '@/modules/pipelines/infrastructure/pipelines.module'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { LeadsController } from './http/leads.controller'
import { LeadsExportController } from './http/leads-export.controller'
import { PipelineController } from './http/pipeline.controller'
import { MembershipCrmPeople } from './membership-crm.people'
import { LEAD_MODEL, LeadSchema } from './persistence/lead.schema'
import { MongoLeadRepository } from './persistence/mongo-lead.repository'
import { StageRepositoryPipelineStages } from './stage-repository.pipeline-stages'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: LEAD_MODEL, schema: LeadSchema }]),
    OrganizationsModule,
    AuthModule,
    PipelinesModule,
    ActivityPersistenceModule,
    DirectoryPersistenceModule,
    NotificationsCoreModule,
  ],
  controllers: [LeadsController, PipelineController, LeadsExportController],
  providers: [
    { provide: LEAD_REPOSITORY, useClass: MongoLeadRepository },
    { provide: LEAD_STATS, useClass: MongoLeadStats },
    {
      provide: LEAD_DIRECTORY,
      inject: [CONTACT_REPOSITORY, COMPANY_REPOSITORY],
      useFactory: (contacts: ContactRepository, companies: CompanyRepository) => new RepositoryLeadDirectory(contacts, companies),
    },
    {
      provide: LEAD_TIMELINE,
      inject: [ACTIVITY_REPOSITORY],
      useFactory: (activities: ActivityRepository) => new ActivityLeadTimeline(activities),
    },
    {
      provide: CRM_PEOPLE,
      inject: [WORKSPACE_MEMBERS, USER_REPOSITORY],
      useFactory: (members: WorkspaceMembers, users: UserRepository) => new MembershipCrmPeople(members, users),
    },
    {
      provide: PIPELINE_STAGES,
      inject: [STAGE_REPOSITORY],
      useFactory: (stages: StageRepository) => new StageRepositoryPipelineStages(stages),
    },
    {
      provide: CreateLead,
      inject: [LEAD_REPOSITORY, PIPELINE_STAGES, CRM_PEOPLE, AUDIT_LOG, LEAD_TIMELINE, LEAD_DIRECTORY, LEAD_NOTIFIER, UNIT_OF_WORK],
      useFactory: (
        leads: LeadRepository,
        stages: PipelineStages,
        people: CrmPeople,
        auditLog: AuditLog,
        timeline: LeadTimeline,
        directory: LeadDirectory,
        notifier: LeadNotifier,
        unitOfWork: UnitOfWork,
      ) => new CreateLead({ leads, stages, people, auditLog, timeline, directory, notifier, unitOfWork }),
    },
    {
      provide: UpdateLead,
      inject: [LEAD_REPOSITORY, CRM_PEOPLE, AUDIT_LOG, LEAD_TIMELINE, LEAD_DIRECTORY, LEAD_NOTIFIER, UNIT_OF_WORK],
      useFactory: (
        leads: LeadRepository,
        people: CrmPeople,
        auditLog: AuditLog,
        timeline: LeadTimeline,
        directory: LeadDirectory,
        notifier: LeadNotifier,
        unitOfWork: UnitOfWork,
      ) => new UpdateLead({ leads, people, auditLog, timeline, directory, notifier, unitOfWork }),
    },
    { provide: GetLead, inject: [LEAD_REPOSITORY], useFactory: (leads: LeadRepository) => new GetLead(leads) },
    { provide: ListLeads, inject: [LEAD_REPOSITORY], useFactory: (leads: LeadRepository) => new ListLeads(leads) },
    {
      provide: DiscardLead,
      inject: [LEAD_REPOSITORY, AUDIT_LOG, LEAD_TIMELINE, UNIT_OF_WORK],
      useFactory: (leads: LeadRepository, auditLog: AuditLog, timeline: LeadTimeline, unitOfWork: UnitOfWork) =>
        new DiscardLead(leads, auditLog, timeline, unitOfWork),
    },
    {
      provide: RestoreLead,
      inject: [LEAD_REPOSITORY, PIPELINE_STAGES, AUDIT_LOG, LEAD_TIMELINE, UNIT_OF_WORK],
      useFactory: (leads: LeadRepository, stages: PipelineStages, auditLog: AuditLog, timeline: LeadTimeline, unitOfWork: UnitOfWork) =>
        new RestoreLead(leads, stages, auditLog, timeline, unitOfWork),
    },
    {
      provide: DeleteLead,
      inject: [LEAD_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (leads: LeadRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) => new DeleteLead(leads, auditLog, unitOfWork),
    },
    {
      provide: ExportLeads,
      inject: [LEAD_REPOSITORY, PIPELINE_STAGES, CRM_PEOPLE],
      useFactory: (leads: LeadRepository, stages: PipelineStages, people: CrmPeople) => new ExportLeads(leads, stages, people),
    },
    {
      provide: GetBoard,
      inject: [LEAD_REPOSITORY, PIPELINE_STAGES],
      useFactory: (leads: LeadRepository, stages: PipelineStages) => new GetBoard(leads, stages),
    },
    {
      provide: MoveLead,
      inject: [LEAD_REPOSITORY, PIPELINE_STAGES, AUDIT_LOG, LEAD_TIMELINE, UNIT_OF_WORK],
      useFactory: (leads: LeadRepository, stages: PipelineStages, auditLog: AuditLog, timeline: LeadTimeline, unitOfWork: UnitOfWork) =>
        new MoveLead({ leads, stages, auditLog, timeline, unitOfWork }),
    },
    {
      provide: SaveStages,
      inject: [STAGE_REPOSITORY, LEAD_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (stages: StageRepository, leads: LeadRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new SaveStages({ stages, leads, auditLog, unitOfWork }),
    },
  ],
  exports: [LEAD_REPOSITORY, CRM_PEOPLE, LEAD_TIMELINE, LEAD_STATS, CreateLead, MoveLead, PIPELINE_STAGES],
})
export class LeadsModule {}
