import { Schema, type Types } from 'mongoose'
import type { IntakeStatus } from '@/modules/intake/domain/intake-event'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const INTAKE_EVENT_MODEL = 'IntakeEvent'

const NINETY_DAYS_IN_SECONDS = 60 * 60 * 24 * 90

export interface IntakeEventDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  status: IntakeStatus
  leadId: Types.ObjectId | null
  error: string | null
  payload: string
  receivedAt: Date
}

export const IntakeEventSchema = new Schema<IntakeEventDocument>(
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
