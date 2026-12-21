import { Schema, type Types } from 'mongoose'
import type { IntakeStatus } from '@/modules/intake/types/intake-event.types'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'

const INTAKE_EVENT_MODEL = 'IntakeEvent'

const NINETY_DAYS_IN_SECONDS = 60 * 60 * 24 * 90

interface IntakeEventDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  status: IntakeStatus
  leadId: Types.ObjectId | null
  error: string | null
  payload: string
  receivedAt: Date
}

const IntakeEventSchema = new Schema<IntakeEventDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    status: { type: String, enum: ['created', 'duplicate', 'error'], required: true },
    leadId: { type: Schema.Types.ObjectId, default: null },
    error: { type: String, default: null },
    payload: { type: String, required: true },
    receivedAt: { type: Date, required: true },
  },
  { collection: 'intake_events', versionKey: false },
)

IntakeEventSchema.index({ crmId: 1, receivedAt: -1 })
IntakeEventSchema.index({ receivedAt: 1 }, { expireAfterSeconds: NINETY_DAYS_IN_SECONDS })
IntakeEventSchema.plugin(crmScopedPlugin)

export { INTAKE_EVENT_MODEL, type IntakeEventDocument, IntakeEventSchema }
