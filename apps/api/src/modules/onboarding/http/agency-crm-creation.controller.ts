import {
  type AgencyCrmDetail,
  type CreateAgencyCrm as CreateAgencyCrmBody,
  createAgencyCrmSchema,
  agencyCrmDetailSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import {
  CreateAgencyCrm,
  CurrentAgencyAccess,
  RequirePermission,
  type AgencyRequestAccess,
  AgencyRoute,
  toAgencyCrmDetail,
} from '@/modules/workspaces'
import { SeedPipeline } from '@/modules/pipelines'
import { CurrentUserId } from '@/core/http/auth.decorators'

@AgencyRoute()
@ApiTags('Agency CRMs')
@Controller('agencies/:agencyId/crms')
export class AgencyCrmCreationController {
  constructor(
    private readonly createAgencyCrm: CreateAgencyCrm,
    private readonly seedPipeline: SeedPipeline,
  ) {}

  @ApiContract({ summary: 'Create a CRM for a client of the agency', response: agencyCrmDetailSchema })
  @Post()
  @RequirePermission('agency:crms:manage')
  async create(
    @CurrentUserId() actorId: string,
    @CurrentAgencyAccess() access: AgencyRequestAccess,
    @Body({ schema: createAgencyCrmSchema }) body: CreateAgencyCrmBody,
  ): Promise<AgencyCrmDetail> {
    const created = await this.createAgencyCrm.execute({
      actorId,
      agencyId: access.organization.id,
      name: body.name,
      agreement: body.agreement,
    })
    await this.seedPipeline.execute({ crmId: created.crm.id, template: body.pipelineTemplate, language: body.language })
    return toAgencyCrmDetail(created)
  }
}
