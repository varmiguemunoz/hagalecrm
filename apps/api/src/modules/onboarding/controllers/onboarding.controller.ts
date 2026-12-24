import {
  CRM_TYPES,
  type CreateAgency as CreateAgencyBody,
  type CreateCrm,
  createAgencySchema,
  createCrmSchema,
  type WorkspaceRef,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { AgenciesService, CrmsService } from '@/modules/workspaces'
import { PipelineSeedService } from '@/modules/pipelines'
import { CurrentUserId } from '@/core/http/auth.decorators'

@ApiTags('Onboarding')
@Controller('onboarding')
class OnboardingController {
  constructor(
    private readonly agencies: AgenciesService,
    private readonly crms: CrmsService,
    private readonly pipelineSeed: PipelineSeedService,
  ) {}

  @ApiContract({ summary: 'Create my agency', response: workspaceRefSchema })
  @Post('agency')
  async agency(@CurrentUserId() userId: string, @Body({ schema: createAgencySchema }) body: CreateAgencyBody): Promise<WorkspaceRef> {
    const agency = await this.agencies.create({ userId, name: body.name })
    return { kind: 'agency', id: agency.id }
  }

  @ApiContract({ summary: 'Create my own CRM', response: workspaceRefSchema })
  @Post('crm')
  async crm(@CurrentUserId() userId: string, @Body({ schema: createCrmSchema }) body: CreateCrm): Promise<WorkspaceRef> {
    const crm = await this.crms.createStandalone({ userId, name: body.name, crmType: body.crmType })
    const template = body.pipelineTemplate ?? CRM_TYPES[body.crmType].pipelineTemplate
    await this.pipelineSeed.seed({ crmId: crm.id, template, language: body.language })
    return { kind: 'crm', id: crm.id }
  }
}

export { OnboardingController }
