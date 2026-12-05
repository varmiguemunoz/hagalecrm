import { type AgencyCrmDetail, type CreateAgencyCrm as CreateAgencyCrmBody, createAgencyCrmSchema } from '@hagalecrm/shared'
import { Body, Controller, Post } from '@nestjs/common'
import { CreateAgencyCrm } from '@/modules/organizations/application/create-agency-crm'
import { CurrentAgencyAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { AgencyRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { AgencyRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { toAgencyCrmDetail } from '@/modules/organizations/infrastructure/http/workspace.presenter'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'

@AgencyRoute()
@Controller('agencies/:agencyId/crms')
export class AgencyCrmCreationController {
  constructor(
    private readonly createAgencyCrm: CreateAgencyCrm,
    private readonly seedPipeline: SeedPipeline,
  ) {}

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
