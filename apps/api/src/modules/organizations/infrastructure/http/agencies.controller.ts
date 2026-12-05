import { type AgencyCrmPage, type AgencyCrmsQuery, agencyCrmsQuerySchema, type AgencyWorkspace } from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ListAgencyCrms } from '@/modules/organizations/application/list-agency-crms'
import { CurrentAgencyAccess } from './access/current-access.decorators'
import { RequirePermission } from './access/permission.guard'
import type { AgencyRequestAccess } from './access/workspace-request'
import { AgencyRoute } from './access/workspace-routes'
import { toAgencyCrmSummary, toAgencyWorkspace } from './workspace.presenter'

@AgencyRoute()
@Controller('agencies/:agencyId')
export class AgenciesController {
  constructor(private readonly listAgencyCrms: ListAgencyCrms) {}

  @Get()
  detail(@CurrentAgencyAccess() access: AgencyRequestAccess): AgencyWorkspace {
    return toAgencyWorkspace(access)
  }

  @Get('crms')
  @RequirePermission('agency:crms:read')
  async crms(
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Query({ schema: agencyCrmsQuerySchema }) query: AgencyCrmsQuery,
  ): Promise<AgencyCrmPage> {
    const { items, total } = await this.listAgencyCrms.execute(access.organization.id, query)
    return { items: items.map(toAgencyCrmSummary), page: query.page, pageSize: query.pageSize, total }
  }
}
