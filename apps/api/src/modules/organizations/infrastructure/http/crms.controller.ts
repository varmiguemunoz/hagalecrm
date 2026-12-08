import {
  type ConvertToAgency,
  convertToAgencySchema,
  type CrmAgreementResponse,
  type CrmWorkspace,
  type WorkspaceRef,
  crmAgreementResponseSchema,
  crmWorkspaceSchema,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { ConvertCrmToAgency } from '@/modules/organizations/application/convert-crm-to-agency'
import { GetCrmAgreement } from '@/modules/organizations/application/get-crm-agreement'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { CurrentCrmAccess } from './access/current-access.decorators'
import { RequirePermission } from './access/permission.guard'
import type { CrmRequestAccess } from './access/workspace-request'
import { CrmRoute } from './access/workspace-routes'
import { toCrmWorkspace, toSavedAgreement } from './workspace.presenter'

@CrmRoute()
@ApiTags('CRMs')
@Controller('crms/:crmId')
export class CrmsController {
  constructor(
    private readonly getCrmAgreement: GetCrmAgreement,
    private readonly convertCrmToAgency: ConvertCrmToAgency,
  ) {}

  @ApiContract({ summary: 'Get a CRM workspace', response: crmWorkspaceSchema })
  @Get()
  detail(@CurrentCrmAccess() access: CrmRequestAccess): CrmWorkspace {
    return toCrmWorkspace(access)
  }

  @ApiContract({ summary: 'Get the agreement of a CRM', response: crmAgreementResponseSchema })
  @Get('agreement')
  @RequirePermission('crm:agreement:read')
  async agreement(@CurrentCrmAccess() access: CrmRequestAccess): Promise<CrmAgreementResponse> {
    const agreement = await this.getCrmAgreement.execute(access.organization.id)
    return { agreement: agreement ? toSavedAgreement(agreement) : null }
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
