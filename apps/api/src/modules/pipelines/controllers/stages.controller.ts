import { type StageList, stageListSchema } from '@hagalecrm/shared'
import { Controller, Get } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { StagesService } from '@/modules/pipelines/services/stages.service'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'

@CrmRoute()
@ApiTags('Pipeline')
@Controller('crms/:crmId/stages')
class StagesController {
  constructor(private readonly stages: StagesService) {}

  @ApiContract({ summary: 'List the stages of a CRM', response: stageListSchema })
  @Get()
  @RequirePermission('crm:read')
  async list(@CurrentCrmAccess() access: CrmRequestAccess): Promise<StageList> {
    const stages = await this.stages.list(access.organization.id)
    return { stages: stages.map(({ id, name, order, category }) => ({ id, name, order, category })) }
  }
}

export { StagesController }
