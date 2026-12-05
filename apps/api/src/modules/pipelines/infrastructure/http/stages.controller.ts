import type { StageList } from '@hagalecrm/shared'
import { Controller, Get, Inject } from '@nestjs/common'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines/domain/stage.repository'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'

@CrmRoute()
@Controller('crms/:crmId/stages')
export class StagesController {
  constructor(@Inject(STAGE_REPOSITORY) private readonly stages: StageRepository) {}

  @Get()
  @RequirePermission('crm:read')
  async list(@CurrentCrmAccess() access: CrmRequestAccess): Promise<StageList> {
    const stages = await this.stages.listByCrm(access.organization.id)
    return { stages: stages.map(({ id, name, order, category }) => ({ id, name, order, category })) }
  }
}
