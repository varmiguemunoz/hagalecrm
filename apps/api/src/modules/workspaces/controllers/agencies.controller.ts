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
import { CurrentAgencyAccess } from '@/modules/workspaces/decorators/current-access.decorator'
import { RequirePermission } from '@/modules/workspaces/decorators/require-permission.decorator'
import { AgencyRoute } from '@/modules/workspaces/decorators/workspace-routes.decorator'
import { toAgencyCrmSummary, toAgencyWorkspace } from '@/modules/workspaces/responses/workspace.response'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import type { AgencyRequestAccess } from '@/modules/workspaces/types/workspace-request.types'

@AgencyRoute()
@ApiTags('Agencies')
@Controller('agencies/:agencyId')
class AgenciesController {
  constructor(private readonly crmsService: CrmsService) {}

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
    const { items, total } = await this.crmsService.listForAgency(access.organization.id, query)
    return { items: items.map(toAgencyCrmSummary), page: query.page, pageSize: query.pageSize, total }
  }
}

export { AgenciesController }
