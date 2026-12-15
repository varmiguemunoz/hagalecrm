import { type CrmDashboard, can, type DashboardQuery, dashboardQuerySchema, crmDashboardSchema } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { GetCrmDashboard } from '@/modules/dashboards/application/get-crm-dashboard'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { toCrmDashboard } from '@/modules/dashboards/http/dashboards.presenter'
import { requestOf } from '@/modules/dashboards/http/dashboard-request'

@CrmRoute()
@ApiTags('Dashboards')
@Controller('crms/:crmId/dashboard')
export class CrmDashboardController {
  constructor(private readonly getCrmDashboard: GetCrmDashboard) {}

  @ApiContract({ summary: 'Get the dashboard of a CRM', response: crmDashboardSchema })
  @Get()
  @RequirePermission('crm:read')
  async dashboard(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: dashboardQuerySchema }) query: DashboardQuery,
  ): Promise<CrmDashboard> {
    const result = await this.getCrmDashboard.execute(access.organization.id, requestOf(query))
    return toCrmDashboard(result, can(access.role, 'crm:guarantee:read'))
  }
}
