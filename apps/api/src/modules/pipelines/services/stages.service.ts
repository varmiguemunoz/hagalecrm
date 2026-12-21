import { Injectable } from '@nestjs/common'
import { StageRepository } from '@/modules/pipelines/repositories/stage.repository'
import type { Stage } from '@/modules/pipelines/types/stage.types'

@Injectable()
class StagesService {
  constructor(private readonly stages: StageRepository) {}

  list(crmId: string): Promise<Stage[]> {
    return this.stages.listByCrm(crmId)
  }
}

export { StagesService }
