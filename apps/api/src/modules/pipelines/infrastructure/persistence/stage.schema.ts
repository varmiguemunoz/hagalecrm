import { Schema, type Types } from 'mongoose'
import type { StageCategory } from '@/modules/pipelines/domain/stage'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const STAGE_MODEL = 'Stage'

export interface StageDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  name: string
  order: number
  category: StageCategory
}

export const StageSchema = new Schema<StageDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true, trim: true },
    order: { type: Number, required: true },
    category: { type: String, enum: ['new', 'contacted', 'qualified', 'in_progress', 'won', 'lost'], required: true },
  },
  { collection: 'stages', versionKey: false },
)

StageSchema.index({ crmId: 1, order: 1 })
StageSchema.plugin(crmScopedPlugin)
