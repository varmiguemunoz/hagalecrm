import { Module } from '@nestjs/common'
import { GetAgencyDashboard } from '@/modules/dashboards/application/get-agency-dashboard'
import { GetCrmDashboard } from '@/modules/dashboards/application/get-crm-dashboard'
import { RepositoryDashboardSources } from '@/modules/dashboards/adapters/dashboard-sources.repositories'
import { DASHBOARD_SOURCES } from '@/modules/dashboards/ports/dashboard-sources'
import { AgencyDashboardController } from '@/modules/dashboards/http/agency-dashboard.controller'
import { CrmDashboardController } from '@/modules/dashboards/http/crm-dashboard.controller'
import { LeadsModule } from '@/modules/leads/leads.module'
import { IntakeModule } from '@/modules/intake/intake.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [LeadsModule, IntakeModule, WorkspacesModule],
  controllers: [AgencyDashboardController, CrmDashboardController],
  providers: [GetAgencyDashboard, GetCrmDashboard, { provide: DASHBOARD_SOURCES, useClass: RepositoryDashboardSources }],
})
export class DashboardsModule {}
