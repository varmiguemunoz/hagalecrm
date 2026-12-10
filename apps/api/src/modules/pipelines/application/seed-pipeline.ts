import { type ContentLanguage, type PipelineTemplate, stagesFromTemplate } from '@/modules/pipelines/domain/pipeline-templates'
import type { StageRepository } from '@/modules/pipelines/domain/stage.repository'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface SeedPipelineCommand {
  crmId: string
  template: PipelineTemplate
  language: ContentLanguage
}

export class SeedPipeline {
  constructor(
    private readonly stages: StageRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, template, language }: SeedPipelineCommand) {
    return this.unitOfWork.run(async () => {
      const existing = await this.stages.listByCrm(crmId)
      if (existing.length > 0) return existing

      return this.stages.createMany(stagesFromTemplate(crmId, template, language))
    })
  }
}
