import type { BoardFilter, LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'

export const BOARD_COLUMN_LIMIT = 50

export class GetBoard {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: PipelineStages,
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
