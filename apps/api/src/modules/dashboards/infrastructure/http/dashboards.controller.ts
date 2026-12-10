import {
  type AgencyDashboard,
  type CrmDashboard,
  can,
  type DashboardQuery,
  dashboardQuerySchema,
  agencyDashboardSchema,
  crmDashboardSchema,
} from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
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
