import { type StageList, stageListSchema } from '@hagalecrm/shared'
import { Controller, Get, Inject } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines/ports/stage.repository'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'

@CrmRoute()
@ApiTags('Pipeline')
@Controller('crms/:crmId/stages')
export class StagesController {
  constructor(@Inject(STAGE_REPOSITORY) private readonly stages: StageRepository) {}

  @ApiContract({ summary: 'List the stages of a CRM', response: stageListSchema })
  @Get()
  @RequirePermission('crm:read')
  async list(@CurrentCrmAccess() access: CrmRequestAccess): Promise<StageList> {
    const stages = await this.stages.listByCrm(access.organization.id)
    return { stages: stages.map(({ id, name, order, category }) => ({ id, name, order, category })) }
  }
}
