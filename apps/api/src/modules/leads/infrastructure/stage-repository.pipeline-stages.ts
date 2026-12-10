import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'
import type { StageRepository } from '@/modules/pipelines/domain/stage.repository'

export class StageRepositoryPipelineStages implements PipelineStages {
  constructor(private readonly stages: StageRepository) {}

  async list(crmId: string) {
    const stages = await this.stages.listByCrm(crmId)
    return stages.map(({ id, name, category, order }) => ({ id, name, category, order }))
  }
}
