import { Inject, Injectable } from '@nestjs/common'
import { type ContentLanguage, type PipelineTemplate, stagesFromTemplate } from '@/modules/pipelines/domain/pipeline-templates'
import { STAGE_REPOSITORY, type StageRepository } from '@/modules/pipelines/ports/stage.repository'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export interface SeedPipelineCommand {
  crmId: string
  template: PipelineTemplate
  language: ContentLanguage
}

@Injectable()
export class SeedPipeline {
  constructor(
    @Inject(STAGE_REPOSITORY) private readonly stages: StageRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, template, language }: SeedPipelineCommand) {
    return this.unitOfWork.run(async () => {
      const existing = await this.stages.listByCrm(crmId)
      if (existing.length > 0) return existing

      return this.stages.createMany(stagesFromTemplate(crmId, template, language))
    })
  }
}
