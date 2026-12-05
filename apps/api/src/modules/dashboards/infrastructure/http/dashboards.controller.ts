import { type AgencyDashboard, type CrmDashboard, can, type DashboardQuery, dashboardQuerySchema } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { GetAgencyDashboard, GetCrmDashboard } from '@/modules/dashboards/application/get-dashboards'
import { CurrentAgencyAccess, CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { AgencyRequestAccess, CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { AgencyRoute, CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { toAgencyDashboard, toCrmDashboard } from './dashboards.presenter'

const requestOf = ({ from, to, timeZone }: DashboardQuery) => ({
  period: { from: new Date(from), to: new Date(to) },
  timeZone,
  now: new Date(),
})

@CrmRoute()
@Controller('crms/:crmId/dashboard')
export class CrmDashboardController {
  constructor(private readonly getCrmDashboard: GetCrmDashboard) {}

  @Get()
  @RequirePermission('crm:read')
  async dashboard(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: dashboardQuerySchema }) query: DashboardQuery,
  ): Promise<CrmDashboard> {
    const result = await this.getCrmDashboard.execute(access.organization.id, requestOf(query))
    return toCrmDashboard(result, can(access.role, 'crm:agreement:read'))
  }
}

@AgencyRoute()
@Controller('agencies/:agencyId/dashboard')
export class AgencyDashboardController {
  constructor(private readonly getAgencyDashboard: GetAgencyDashboard) {}

  @Get()
  @RequirePermission('agency:crms:read')
  async dashboard(
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Query({ schema: dashboardQuerySchema }) query: DashboardQuery,
  ): Promise<AgencyDashboard> {
    return toAgencyDashboard(await this.getAgencyDashboard.execute(access.organization.id, requestOf(query)))
  }
}
