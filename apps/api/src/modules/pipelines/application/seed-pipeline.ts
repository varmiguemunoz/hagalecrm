import { type ContentLanguage, type PipelineTemplate, stagesFromTemplate } from '@/modules/pipelines/domain/pipeline-templates'
import type { StageRepository } from '@/modules/pipelines/domain/stage.repository'

export interface SeedPipelineCommand {
  crmId: string
  template: PipelineTemplate
  language: ContentLanguage
}

export class SeedPipeline {
  constructor(private readonly stages: StageRepository) {}

  async execute({ crmId, template, language }: SeedPipelineCommand) {
    const existing = await this.stages.listByCrm(crmId)
    if (existing.length > 0) return existing

    return this.stages.createMany(stagesFromTemplate(crmId, template, language))
  }
}
