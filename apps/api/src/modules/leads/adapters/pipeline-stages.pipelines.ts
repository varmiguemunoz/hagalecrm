import { Inject, Injectable } from '@nestjs/common'
import type { PipelineStages } from '@/modules/leads/ports/pipeline-stages'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines'

@Injectable()
export class StageRepositoryPipelineStages implements PipelineStages {
  constructor(@Inject(STAGE_REPOSITORY) private readonly stages: StageRepository) {}

  async list(crmId: string) {
    const stages = await this.stages.listByCrm(crmId)
    return stages.map(({ id, name, category, order }) => ({ id, name, category, order }))
  }
}
