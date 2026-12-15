import { Module } from '@nestjs/common'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { DeleteLead } from '@/modules/leads/application/delete-lead'
import { DiscardLead } from '@/modules/leads/application/discard-lead'
import { ExportLeads } from '@/modules/leads/application/export-leads'
import { GetBoard } from '@/modules/leads/application/get-board'
import { GetLead } from '@/modules/leads/application/get-lead'
import { ListLeads } from '@/modules/leads/application/list-leads'
import { MoveLead } from '@/modules/leads/application/move-lead'
import { RestoreLead } from '@/modules/leads/application/restore-lead'
import { SaveStages } from '@/modules/leads/application/save-stages'
import { UpdateLead } from '@/modules/leads/application/update-lead'
import { MembershipCrmPeople } from '@/modules/leads/adapters/crm-people.workspaces'
import { CRM_PEOPLE } from '@/modules/leads/ports/crm-people'
import { OutboxLeadNotifier } from '@/modules/leads/adapters/lead-notifier.outbox'
import { LEAD_NOTIFIER } from '@/modules/leads/ports/lead-notifier'
import { MongoLeadStats } from '@/modules/leads/adapters/lead-stats.mongo'
import { LEAD_STATS } from '@/modules/leads/ports/lead-stats'
import { ActivityLeadTimeline } from '@/modules/leads/adapters/lead-timeline.activities'
import { LEAD_TIMELINE } from '@/modules/leads/ports/lead-timeline'
import { MongoLeadRepository } from '@/modules/leads/adapters/lead.repository.mongo'
import { LEAD_REPOSITORY } from '@/modules/leads/ports/lead.repository'
import { StageRepositoryPipelineStages } from '@/modules/leads/adapters/pipeline-stages.pipelines'
import { PIPELINE_STAGES } from '@/modules/leads/ports/pipeline-stages'
import { LEAD_MODEL, LeadSchema } from '@/modules/leads/adapters/lead.schema'
import { LeadsExportController } from '@/modules/leads/http/leads-export.controller'
import { LeadsController } from '@/modules/leads/http/leads.controller'
import { PipelineController } from '@/modules/leads/http/pipeline.controller'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { PipelinesModule } from '@/modules/pipelines/pipelines.module'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { MongooseModule } from '@nestjs/mongoose'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: LEAD_MODEL, schema: LeadSchema }]),
    WorkspacesModule,
    AuthModule,
    PipelinesModule,
    ActivityStoreModule,
  ],
  controllers: [LeadsExportController, LeadsController, PipelineController],
  providers: [
    CreateLead,
    DeleteLead,
    DiscardLead,
    ExportLeads,
    GetBoard,
    GetLead,
    ListLeads,
    MoveLead,
    RestoreLead,
    SaveStages,
    UpdateLead,
    { provide: CRM_PEOPLE, useClass: MembershipCrmPeople },
    { provide: LEAD_NOTIFIER, useClass: OutboxLeadNotifier },
    { provide: LEAD_STATS, useClass: MongoLeadStats },
    { provide: LEAD_TIMELINE, useClass: ActivityLeadTimeline },
    { provide: LEAD_REPOSITORY, useClass: MongoLeadRepository },
    { provide: PIPELINE_STAGES, useClass: StageRepositoryPipelineStages },
  ],
  exports: [LEAD_REPOSITORY, CRM_PEOPLE, LEAD_TIMELINE, LEAD_STATS, CreateLead, MoveLead, PIPELINE_STAGES],
})
export class LeadsModule {}
