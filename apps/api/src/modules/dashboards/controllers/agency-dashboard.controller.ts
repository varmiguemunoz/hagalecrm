import { type AgencyDashboard, type DashboardQuery, dashboardQuerySchema, agencyDashboardSchema } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { AgencyDashboardService } from '@/modules/dashboards/services/agency-dashboard.service'
import { CurrentAgencyAccess, RequirePermission, type AgencyRequestAccess, AgencyRoute } from '@/modules/workspaces'
import { toAgencyDashboard } from '@/modules/dashboards/responses/agency-dashboard.response'
import { requestOf } from '@/modules/dashboards/helpers/period.helper'

@AgencyRoute()
@ApiTags('Dashboards')
@Controller('agencies/:agencyId/dashboard')
class AgencyDashboardController {
  constructor(private readonly dashboards: AgencyDashboardService) {}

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
    return toAgencyDashboard(await this.dashboards.get(access.organization.id, requestOf(query)))
  }
}

export { AgencyDashboardController }
