import type { StageDocument } from '@/modules/pipelines/schemas/stage.schema'
import type { Stage } from '@/modules/pipelines/types/stage.types'

function toStage(document: StageDocument): Stage {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    order: document.order,
    category: document.category,
  }
}

export { toStage }
