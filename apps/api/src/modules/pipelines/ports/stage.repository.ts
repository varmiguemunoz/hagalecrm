import type { NewStage, Stage, StageDraft } from '@/modules/pipelines/domain/stage'

export const STAGE_REPOSITORY = Symbol('StageRepository')

export interface StageRepository {
  listByCrm(crmId: string): Promise<Stage[]>
  createMany(stages: NewStage[]): Promise<Stage[]>
  replaceAll(crmId: string, drafts: StageDraft[]): Promise<Stage[]>
}
