import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { type ContentLanguage, type PipelineTemplate, stagesFromTemplate } from '@/modules/pipelines/helpers/pipeline-template.helper'
import { StageRepository } from '@/modules/pipelines/repositories/stage.repository'

interface SeedPipeline {
  crmId: string
  template: PipelineTemplate
  language: ContentLanguage
}

@Injectable()
class PipelineSeedService {
  constructor(
    private readonly stages: StageRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  seed({ crmId, template, language }: SeedPipeline) {
    return this.unitOfWork.run(async () => {
      const existing = await this.stages.listByCrm(crmId)
      if (existing.length > 0) return existing

      return this.stages.createMany(stagesFromTemplate(crmId, template, language))
    })
  }
}

export { PipelineSeedService, type SeedPipeline }
