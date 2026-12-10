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
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { ListAgencyCrms } from '@/modules/organizations/application/list-agency-crms'
import { CurrentAgencyAccess } from './access/current-access.decorators'
import { RequirePermission } from './access/permission.guard'
import type { AgencyRequestAccess } from './access/workspace-request'
import { AgencyRoute } from './access/workspace-routes'
import { toAgencyCrmSummary, toAgencyWorkspace } from './workspace.presenter'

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
