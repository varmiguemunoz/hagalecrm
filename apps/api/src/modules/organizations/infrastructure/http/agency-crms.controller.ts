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
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { FindAgencyCrm } from '@/modules/organizations/application/find-agency-crm'
import { SaveCrmAgreement } from '@/modules/organizations/application/save-crm-agreement'
import { UpdateAgencyCrm } from '@/modules/organizations/application/update-agency-crm'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { CurrentAgencyAccess } from './access/current-access.decorators'
import { RequirePermission } from './access/permission.guard'
import type { AgencyRequestAccess } from './access/workspace-request'
import { AgencyRoute } from './access/workspace-routes'
import { toAgencyCrmDetail, toSavedAgreement } from './workspace.presenter'

@AgencyRoute()
@ApiTags('Agency CRMs')
@Controller('agencies/:agencyId/crms/:crmId')
export class AgencyCrmsController {
  constructor(
    private readonly findAgencyCrm: FindAgencyCrm,
    private readonly updateAgencyCrm: UpdateAgencyCrm,
    private readonly saveCrmAgreement: SaveCrmAgreement,
  ) {}

  @ApiContract({ summary: 'Get a client CRM', response: agencyCrmDetailSchema })
  @Get()
  @RequirePermission('agency:crms:read')
  async detail(@CurrentAgencyAccess() access: AgencyRequestAccess, @Param('crmId') crmId: string): Promise<AgencyCrmDetail> {
    return toAgencyCrmDetail(await this.findAgencyCrm.execute(access.organization.id, crmId))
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
    await this.updateAgencyCrm.execute({ actorId, agencyId, crmId, changes })
    return toAgencyCrmDetail(await this.findAgencyCrm.execute(agencyId, crmId))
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
    const agreement = await this.saveCrmAgreement.execute({ actorId, agencyId: access.organization.id, crmId, terms })
    return toSavedAgreement(agreement)
  }
}
