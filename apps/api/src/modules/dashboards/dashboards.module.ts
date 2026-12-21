import { Module } from '@nestjs/common'
import { AgencyDashboardController } from '@/modules/dashboards/controllers/agency-dashboard.controller'
import { AgencyDashboardService } from '@/modules/dashboards/services/agency-dashboard.service'
import { CrmDashboardController } from '@/modules/dashboards/controllers/crm-dashboard.controller'
import { CrmDashboardService } from '@/modules/dashboards/services/crm-dashboard.service'
import { CrmMetricsService } from '@/modules/dashboards/services/crm-metrics.service'
import { IntakeModule } from '@/modules/intake/intake.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { PipelinesModule } from '@/modules/pipelines/pipelines.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [LeadsModule, PipelinesModule, IntakeModule, WorkspacesModule],
  controllers: [AgencyDashboardController, CrmDashboardController],
  providers: [AgencyDashboardService, CrmDashboardService, CrmMetricsService],
})
class DashboardsModule {}

export { DashboardsModule }
