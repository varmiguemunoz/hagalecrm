import {
  type Board,
  type BoardQuery,
  boardQuerySchema,
  type Lead,
  type MoveLead as MoveLeadBody,
  moveLeadSchema,
  type SaveStages as SaveStagesBody,
  saveStagesSchema,
  type StageList,
  boardSchema,
  leadSchema,
  stageListSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Get, HttpCode, Param, Post, Put, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { GetBoard } from '@/modules/leads/application/get-board'
import { MoveLead } from '@/modules/leads/application/move-lead'
import { SaveStages } from '@/modules/leads/application/save-stages'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { toLeadResponse } from './lead.presenter'

@CrmRoute()
@RequirePermission('crm:read')
@ApiTags('Pipeline')
@Controller('crms/:crmId')
export class PipelineController {
  constructor(
    private readonly getBoard: GetBoard,
    private readonly moveLead: MoveLead,
    private readonly saveStages: SaveStages,
  ) {}

  @ApiContract({ summary: 'Get the pipeline board', response: boardSchema })
  @Get('board')
  async board(@CurrentCrmAccess() access: CrmRequestAccess, @Query({ schema: boardQuerySchema }) query: BoardQuery): Promise<Board> {
    const columns = await this.getBoard.execute(access.organization.id, query)
    return { columns: columns.map((column) => ({ ...column, leads: column.leads.map(toLeadResponse) })) }
  }

  @ApiContract({ summary: 'Move a lead to another stage', response: leadSchema })
  @Post('leads/:leadId/move')
  @HttpCode(200)
  async move(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: moveLeadSchema }) body: MoveLeadBody,
  ): Promise<Lead> {
    return toLeadResponse(await this.moveLead.execute({ crmId: access.organization.id, leadId, actorId, ...body }))
  }

  @ApiContract({
    summary: 'Replace the stages of the pipeline',
    description: 'Leads in a removed stage move to the first stage.',
    response: stageListSchema,
  })
  @Put('stages')
  @RequirePermission('crm:settings:manage')
  async replaceStages(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Body({ schema: saveStagesSchema }) body: SaveStagesBody,
  ): Promise<StageList> {
    const drafts = body.stages.map((stage) => ({ id: stage.id ?? null, name: stage.name, category: stage.category }))
    const stages = await this.saveStages.execute({ crmId: access.organization.id, actorId, drafts })
    return { stages: stages.map(({ id, name, order, category }) => ({ id, name, order, category })) }
  }
}
