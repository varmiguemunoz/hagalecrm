import { StageRepository, type NewStage, type Stage, type StageDraft } from '@/modules/pipelines'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryStageRepository extends StageRepository {
  private stages: Stage[] = []

  constructor() {
    super(null as never)
  }

  override async listByCrm(crmId: string) {
    return this.stages.filter((stage) => stage.crmId === crmId).sort((first, second) => first.order - second.order)
  }

  override async createMany(newStages: NewStage[]) {
    const created = newStages.map((stage) => ({ ...stage, id: fakeObjectId() }))
    this.stages.push(...created)
    return created
  }

  override async replaceAll(crmId: string, drafts: StageDraft[]) {
    const others = this.stages.filter((stage) => stage.crmId !== crmId)
    const saved = drafts.map((draft, index) => ({
      id: draft.id ?? fakeObjectId(),
      crmId,
      name: draft.name,
      category: draft.category,
      order: index + 1,
    }))
    this.stages = [...others, ...saved]
    return saved
  }
}
