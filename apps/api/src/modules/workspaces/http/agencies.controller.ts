import {
  type AgencyCrmPage,
  type AgencyCrmsQuery,
  agencyCrmsQuerySchema,
  type AgencyWorkspace,
  agencyCrmPageSchema,
  agencyWorkspaceSchema,
} from '@hagalecrm/shared'
import { Controller, Get, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { ListAgencyCrms } from '@/modules/workspaces/application/list-agency-crms'
import { CurrentAgencyAccess } from '@/modules/workspaces/http/current-access.decorators'
import { RequirePermission } from '@/modules/workspaces/http/permission.guard'
import type { AgencyRequestAccess } from '@/modules/workspaces/http/workspace-request'
import { AgencyRoute } from '@/modules/workspaces/http/workspace-routes'
import { toAgencyCrmSummary, toAgencyWorkspace } from '@/modules/workspaces/http/workspace.presenter'

@AgencyRoute()
@ApiTags('Agencies')
@Controller('agencies/:agencyId')
export class AgenciesController {
  constructor(private readonly listAgencyCrms: ListAgencyCrms) {}

  @ApiContract({ summary: 'Get an agency workspace', response: agencyWorkspaceSchema })
  @Get()
  detail(@CurrentAgencyAccess() access: AgencyRequestAccess): AgencyWorkspace {
    return toAgencyWorkspace(access)
  }

  @ApiContract({ summary: 'List the client CRMs of an agency', response: agencyCrmPageSchema })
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
