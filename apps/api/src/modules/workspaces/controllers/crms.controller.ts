import {
  type ConvertToAgency,
  convertToAgencySchema,
  type CrmWorkspace,
  type WorkspaceRef,
  crmWorkspaceSchema,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { CurrentCrmAccess } from '@/modules/workspaces/decorators/current-access.decorator'
import { RequirePermission } from '@/modules/workspaces/decorators/require-permission.decorator'
import { CrmRoute } from '@/modules/workspaces/decorators/workspace-routes.decorator'
import { toCrmWorkspace } from '@/modules/workspaces/responses/workspace.response'
import { AgenciesService } from '@/modules/workspaces/services/agencies.service'
import type { CrmRequestAccess } from '@/modules/workspaces/types/workspace-request.types'

@CrmRoute()
@ApiTags('CRMs')
@Controller('crms/:crmId')
class CrmsController {
  constructor(private readonly agencies: AgenciesService) {}

  @ApiContract({ summary: 'Get a CRM workspace', response: crmWorkspaceSchema })
  @Get()
  detail(@CurrentCrmAccess() access: CrmRequestAccess): CrmWorkspace {
    return toCrmWorkspace(access)
  }

  @ApiContract({ summary: 'Turn a CRM into an agency', response: workspaceRefSchema })
  @Post('convert-to-agency')
  @HttpCode(200)
  @RequirePermission('crm:settings:manage')
  async convert(
    @CurrentUserId() userId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: convertToAgencySchema }) body: ConvertToAgency,
  ): Promise<WorkspaceRef> {
    const agency = await this.agencies.convertCrm({ userId, crm: access.organization, agencyName: body.name })
    return { kind: 'agency', id: agency.id }
  }
}

export { CrmsController }
