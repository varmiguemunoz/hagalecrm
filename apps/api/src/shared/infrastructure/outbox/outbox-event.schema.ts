import { Schema, type Types } from 'mongoose'
import type { OutboxPayload, OutboxStatus } from '@/shared/domain/event-outbox'

export const OUTBOX_EVENT_MODEL = 'OutboxEvent'

const THIRTY_DAYS_IN_SECONDS = 60 * 60 * 24 * 30

export interface OutboxEventDocument {
  _id: Types.ObjectId
  type: string
  payload: OutboxPayload | null
  status: OutboxStatus
  attempts: number
  lastError: string | null
  availableAt: Date
  processedAt: Date | null
  createdAt: Date
}

export const OutboxEventSchema = new Schema<OutboxEventDocument>(
  {
    type: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, default: null },
    status: { type: String, required: true, default: 'pending' },
    attempts: { type: Number, required: true, default: 0 },
    lastError: { type: String, default: null },
    availableAt: { type: Date, required: true, default: () => new Date() },
    processedAt: { type: Date, default: null },
  },
  { collection: 'outbox_events', versionKey: false, minimize: false, timestamps: { createdAt: true, updatedAt: false } },
)

OutboxEventSchema.index({ status: 1, availableAt: 1 })
OutboxEventSchema.index({ processedAt: 1 }, { expireAfterSeconds: THIRTY_DAYS_IN_SECONDS, partialFilterExpression: { status: 'done' } })
