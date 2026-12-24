import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { DashboardLayoutController } from '@/modules/dashboards/controllers/dashboard-layout.controller'
import { DashboardLayoutRepository } from '@/modules/dashboards/repositories/dashboard-layout.repository'
import { DASHBOARD_LAYOUT_MODEL, DashboardLayoutSchema } from '@/modules/dashboards/schemas/dashboard-layout.schema'
import { DashboardLayoutService } from '@/modules/dashboards/services/dashboard-layout.service'
import { AgencyDashboardController } from '@/modules/dashboards/controllers/agency-dashboard.controller'
import { AgencyDashboardService } from '@/modules/dashboards/services/agency-dashboard.service'
import { CrmDashboardController } from '@/modules/dashboards/controllers/crm-dashboard.controller'
import { CrmDashboardService } from '@/modules/dashboards/services/crm-dashboard.service'
import { CrmMetricsService } from '@/modules/dashboards/services/crm-metrics.service'
import { IntakeModule } from '@/modules/intake/intake.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { PipelinesModule } from '@/modules/pipelines/pipelines.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { DashboardCrmEventsSubscriber } from '@/modules/dashboards/subscribers/dashboard-crm-events.subscriber'

@Module({
  imports: [
    MongooseModule.forFeature([{ name: DASHBOARD_LAYOUT_MODEL, schema: DashboardLayoutSchema }]),
    LeadsModule,
    PipelinesModule,
    IntakeModule,
    WorkspacesModule,
    ActivityStoreModule,
    AuthModule,
  ],
  controllers: [AgencyDashboardController, CrmDashboardController, DashboardLayoutController],
  providers: [
    DashboardCrmEventsSubscriber,
    AgencyDashboardService,
    CrmDashboardService,
    CrmMetricsService,
    DashboardLayoutService,
    DashboardLayoutRepository,
  ],
})
class DashboardsModule {}

export { DashboardsModule }
