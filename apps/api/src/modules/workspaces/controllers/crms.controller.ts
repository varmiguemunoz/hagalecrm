import {
  type ChangeCrmType,
  changeCrmTypeSchema,
  type ConvertToAgency,
  convertToAgencySchema,
  type CrmWorkspace,
  type WorkspaceRef,
  crmWorkspaceSchema,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Patch, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { CurrentCrmAccess } from '@/modules/workspaces/decorators/current-access.decorator'
import { RequirePermission } from '@/modules/workspaces/decorators/require-permission.decorator'
import { CrmRoute } from '@/modules/workspaces/decorators/workspace-routes.decorator'
import { toCrmWorkspace } from '@/modules/workspaces/responses/workspace.response'
import { AgenciesService } from '@/modules/workspaces/services/agencies.service'
import { CrmDeletionService } from '@/modules/workspaces/services/crm-deletion.service'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import type { CrmRequestAccess } from '@/modules/workspaces/types/workspace-request.types'

@CrmRoute()
@ApiTags('CRMs')
@Controller('crms/:crmId')
class CrmsController {
  constructor(
    private readonly agencies: AgenciesService,
    private readonly crms: CrmsService,
    private readonly crmDeletion: CrmDeletionService,
  ) {}

  @ApiContract({ summary: 'Get a CRM workspace', response: crmWorkspaceSchema })
  @Get()
  detail(@CurrentCrmAccess() access: CrmRequestAccess): CrmWorkspace {
    return toCrmWorkspace(access)
  }

  @ApiContract({ summary: 'Change the business type of a CRM', response: crmWorkspaceSchema })
  @Patch('type')
  @RequirePermission('crm:settings:manage')
  async changeType(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: changeCrmTypeSchema }) body: ChangeCrmType,
  ): Promise<CrmWorkspace> {
    const crm = await this.crms.changeType({ actorId, crm: access.organization, crmType: body.crmType })
    return toCrmWorkspace({ ...access, organization: crm })
  }

  @ApiContract({
    summary: 'Delete a CRM and everything in it',
    description:
      'Removes its leads, pipeline, activity, capture, settings and team access. A client CRM can only be deleted by its agency.',
  })
  @Delete()
  @HttpCode(204)
  @RequirePermission('crm:delete')
  async delete(@CurrentUserId() actorId: string, @CurrentCrmAccess() access: CrmRequestAccess): Promise<void> {
    await this.crmDeletion.delete({ actorId, crm: access.organization })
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
