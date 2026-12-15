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
import { ConvertCrmToAgency } from '@/modules/workspaces/application/convert-crm-to-agency'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { CurrentCrmAccess } from '@/modules/workspaces/http/current-access.decorators'
import { RequirePermission } from '@/modules/workspaces/http/permission.guard'
import type { CrmRequestAccess } from '@/modules/workspaces/http/workspace-request'
import { CrmRoute } from '@/modules/workspaces/http/workspace-routes'
import { toCrmWorkspace } from '@/modules/workspaces/http/workspace.presenter'

@CrmRoute()
@ApiTags('CRMs')
@Controller('crms/:crmId')
export class CrmsController {
  constructor(private readonly convertCrmToAgency: ConvertCrmToAgency) {}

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
    const agency = await this.convertCrmToAgency.execute({ userId, crm: access.organization, agencyName: body.name })
    return { kind: 'agency', id: agency.id }
  }
}
