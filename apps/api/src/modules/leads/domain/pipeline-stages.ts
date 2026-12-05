import type { StageCategory } from '@/modules/pipelines/domain/stage'

export const PIPELINE_STAGES = Symbol('PipelineStages')

export interface PipelineStage {
  id: string
  name: string
  category: StageCategory
  order: number
}

export interface PipelineStages {
  list(crmId: string): Promise<PipelineStage[]>
}
