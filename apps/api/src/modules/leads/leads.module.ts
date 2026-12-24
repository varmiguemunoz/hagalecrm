import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { CrmPeopleService } from '@/modules/leads/services/crm-people.service'
import { LeadsExportController } from '@/modules/leads/controllers/leads-export.controller'
import { LeadsExportService } from '@/modules/leads/services/leads-export.service'
import { LeadHistory } from '@/modules/leads/services/lead-history.service'
import { LeadStatsRepository } from '@/modules/leads/repositories/lead-stats.repository'
import { LeadStatusService } from '@/modules/leads/services/lead-status.service'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import { LEAD_MODEL, LeadSchema } from '@/modules/leads/schemas/lead.schema'
import { LeadsController } from '@/modules/leads/controllers/leads.controller'
import { LeadsService } from '@/modules/leads/services/leads.service'
import { PipelineController } from '@/modules/leads/controllers/pipeline.controller'
import { PipelineService } from '@/modules/leads/services/pipeline.service'
import { PipelinesModule } from '@/modules/pipelines/pipelines.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { LeadCrmEventsSubscriber } from '@/modules/leads/subscribers/lead-crm-events.subscriber'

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
    LeadCrmEventsSubscriber,
    LeadRepository,
    LeadStatsRepository,
    LeadsService,
    LeadStatusService,
    LeadHistory,
    CrmPeopleService,
    PipelineService,
    LeadsExportService,
  ],
  exports: [LeadRepository, LeadStatsRepository, LeadsService, LeadHistory, CrmPeopleService],
})
class LeadsModule {}

export { LeadsModule }
