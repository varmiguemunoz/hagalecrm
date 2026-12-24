import { type CrmDashboard, can, type DashboardQuery, dashboardQuerySchema, crmDashboardSchema } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CrmDashboardService } from '@/modules/dashboards/services/crm-dashboard.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { toCrmDashboard } from '@/modules/dashboards/responses/crm-dashboard.response'
import { requestOf } from '@/modules/dashboards/helpers/period.helper'

@CrmRoute()
@ApiTags('Dashboards')
@Controller('crms/:crmId/dashboard')
class CrmDashboardController {
  constructor(private readonly dashboards: CrmDashboardService) {}

  @ApiContract({ summary: 'Get the dashboard of a CRM', response: crmDashboardSchema })
  @Get()
  @RequirePermission('crm:read')
  async dashboard(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: dashboardQuerySchema }) query: DashboardQuery,
  ): Promise<CrmDashboard> {
    const result = await this.dashboards.get(access.organization.id, requestOf(query))
    return toCrmDashboard(result, access.role, can(access.role, 'crm:guarantee:read'))
  }
}

export { CrmDashboardController }
