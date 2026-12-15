import { type AgencyDashboard, type DashboardQuery, dashboardQuerySchema, agencyDashboardSchema } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { GetAgencyDashboard } from '@/modules/dashboards/application/get-agency-dashboard'
import { CurrentAgencyAccess, RequirePermission, type AgencyRequestAccess, AgencyRoute } from '@/modules/workspaces'
import { toAgencyDashboard } from '@/modules/dashboards/http/dashboards.presenter'
import { requestOf } from '@/modules/dashboards/http/dashboard-request'

@AgencyRoute()
@ApiTags('Dashboards')
@Controller('agencies/:agencyId/dashboard')
export class AgencyDashboardController {
  constructor(private readonly getAgencyDashboard: GetAgencyDashboard) {}

  @ApiContract({
    summary: 'Get the dashboard of an agency',
    description: 'Totals across every client CRM of the agency.',
    response: agencyDashboardSchema,
  })
  @Get()
  @RequirePermission('agency:crms:read')
  async dashboard(
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Query({ schema: dashboardQuerySchema }) query: DashboardQuery,
  ): Promise<AgencyDashboard> {
    return toAgencyDashboard(await this.getAgencyDashboard.execute(access.organization.id, requestOf(query)))
  }
}
