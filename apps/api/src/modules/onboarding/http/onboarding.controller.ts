import {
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
import { CreateAgency, CreateStandaloneCrm } from '@/modules/workspaces'
import { SeedPipeline } from '@/modules/pipelines'
import { CurrentUserId } from '@/core/http/auth.decorators'

@ApiTags('Onboarding')
@Controller('onboarding')
export class OnboardingController {
  constructor(
    private readonly createAgency: CreateAgency,
    private readonly createStandaloneCrm: CreateStandaloneCrm,
    private readonly seedPipeline: SeedPipeline,
  ) {}

  @ApiContract({ summary: 'Create my agency', response: workspaceRefSchema })
  @Post('agency')
  async agency(@CurrentUserId() userId: string, @Body({ schema: createAgencySchema }) body: CreateAgencyBody): Promise<WorkspaceRef> {
    const agency = await this.createAgency.execute({ userId, name: body.name })
    return { kind: 'agency', id: agency.id }
  }

  @ApiContract({ summary: 'Create my own CRM', response: workspaceRefSchema })
  @Post('crm')
  async crm(@CurrentUserId() userId: string, @Body({ schema: createCrmSchema }) body: CreateCrm): Promise<WorkspaceRef> {
    const crm = await this.createStandaloneCrm.execute({ userId, name: body.name })
    await this.seedPipeline.execute({ crmId: crm.id, template: body.pipelineTemplate, language: body.language })
    return { kind: 'crm', id: crm.id }
  }
}
