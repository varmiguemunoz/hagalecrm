import { Schema, type Types } from 'mongoose'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'
import type { MetaConversionStatus } from '@/modules/conversions/types/meta-conversions.types'

const META_CONVERSION_EVENT_MODEL = 'MetaConversionEvent'

interface MetaConversionEventDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  leadId: string
  status: MetaConversionStatus
  error: string | null
  at: Date
}

const MetaConversionEventSchema = new Schema<MetaConversionEventDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    leadId: { type: String, required: true },
    status: { type: String, enum: ['sent', 'skipped', 'failed'], required: true },
    error: { type: String, default: null },
    at: { type: Date, required: true },
  },
  { collection: 'meta_conversion_events', versionKey: false },
)

MetaConversionEventSchema.index({ crmId: 1, leadId: 1 }, { unique: true })
MetaConversionEventSchema.plugin(crmScopedPlugin)

export { META_CONVERSION_EVENT_MODEL, type MetaConversionEventDocument, MetaConversionEventSchema }
