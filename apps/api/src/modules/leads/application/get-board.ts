import { Inject, Injectable } from '@nestjs/common'
import { type BoardFilter, LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/ports/pipeline-stages'

export const BOARD_COLUMN_LIMIT = 50

@Injectable()
export class GetBoard {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(PIPELINE_STAGES) private readonly stages: PipelineStages,
  ) {}

  async execute(crmId: string, filter: BoardFilter) {
    const stages = await this.stages.list(crmId)

    return Promise.all(
      stages.map(async (stage) => {
        const { items, total } = await this.leads.boardColumn(crmId, stage.id, filter, BOARD_COLUMN_LIMIT)
        return { stageId: stage.id, total, leads: items }
      }),
    )
  }
}
