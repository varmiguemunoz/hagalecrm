import {
  CRM_TYPES,
  type AgencyCrmDetail,
  type CreateAgencyCrm as CreateAgencyCrmBody,
  createAgencyCrmSchema,
  agencyCrmDetailSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import {
  CrmsService,
  CurrentAgencyAccess,
  RequirePermission,
  type AgencyRequestAccess,
  AgencyRoute,
  toAgencyCrmDetail,
} from '@/modules/workspaces'
import { PipelineSeedService } from '@/modules/pipelines'
import { CurrentUserId } from '@/core/http/auth.decorators'

@AgencyRoute()
@ApiTags('Agency CRMs')
@Controller('agencies/:agencyId/crms')
class AgencyCrmCreationController {
  constructor(
    private readonly crms: CrmsService,
    private readonly pipelineSeed: PipelineSeedService,
  ) {}

  @ApiContract({ summary: 'Create a CRM for a client of the agency', response: agencyCrmDetailSchema })
  @Post()
  @RequirePermission('agency:crms:manage')
  async create(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: createAgencyCrmSchema }) body: CreateAgencyCrmBody,
  ): Promise<AgencyCrmDetail> {
    const created = await this.crms.createForAgency({
      actorId,
      agencyId: access.organization.id,
      name: body.name,
      crmType: body.crmType,
      agreement: body.agreement,
    })
    const template = body.pipelineTemplate ?? CRM_TYPES[body.crmType].pipelineTemplate
    await this.pipelineSeed.seed({ crmId: created.crm.id, template, language: body.language })
    return toAgencyCrmDetail(created)
  }
}

export { AgencyCrmCreationController }
