import {
  type AgencyCrmDetail,
  type CrmAgreement,
  crmAgreementSchema,
  type SavedCrmAgreement,
  type UpdateAgencyCrm as UpdateAgencyCrmBody,
  updateAgencyCrmSchema,
  agencyCrmDetailSchema,
  savedCrmAgreementSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, Param, Patch, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { CurrentAgencyAccess } from '@/modules/workspaces/decorators/current-access.decorator'
import { RequirePermission } from '@/modules/workspaces/decorators/require-permission.decorator'
import { AgencyRoute } from '@/modules/workspaces/decorators/workspace-routes.decorator'
import { toAgencyCrmDetail, toSavedAgreement } from '@/modules/workspaces/responses/workspace.response'
import { CrmAgreementsService } from '@/modules/workspaces/services/crm-agreements.service'
import { CrmsService } from '@/modules/workspaces/services/crms.service'
import type { AgencyRequestAccess } from '@/modules/workspaces/types/workspace-request.types'

@AgencyRoute()
@ApiTags('Agency CRMs')
@Controller('agencies/:agencyId/crms/:crmId')
class AgencyCrmsController {
  constructor(
    private readonly crms: CrmsService,
    private readonly agreements: CrmAgreementsService,
  ) {}

  @ApiContract({ summary: 'Get a client CRM', response: agencyCrmDetailSchema })
  @Get()
  @RequirePermission('agency:crms:read')
  async detail(@CurrentAgencyAccess() access: AgencyRequestAccess, @Param('crmId') crmId: string): Promise<AgencyCrmDetail> {
    return toAgencyCrmDetail(await this.crms.findForAgency(access.organization.id, crmId))
  }

  @ApiContract({ summary: 'Update a client CRM', response: agencyCrmDetailSchema })
  @Patch()
  @RequirePermission('agency:crms:manage')
  async update(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('crmId') crmId: string,
    @Body({ schema: updateAgencyCrmSchema }) changes: UpdateAgencyCrmBody,
  ): Promise<AgencyCrmDetail> {
    const agencyId = access.organization.id
    await this.crms.updateForAgency({ actorId, agencyId, crmId, changes })
    return toAgencyCrmDetail(await this.crms.findForAgency(agencyId, crmId))
  }

  @ApiContract({ summary: 'Save the agreement with a client', response: savedCrmAgreementSchema })
  @Put('agreement')
  @RequirePermission('agency:crms:manage')
  async saveAgreement(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Param('crmId') crmId: string,
    @Body({ schema: crmAgreementSchema }) terms: CrmAgreement,
  ): Promise<SavedCrmAgreement> {
    const agreement = await this.agreements.save({ actorId, agencyId: access.organization.id, crmId, terms })
    return toSavedAgreement(agreement)
  }
}

export { AgencyCrmsController }
