import { Schema, type Types } from 'mongoose'

export const AUDIT_ENTRY_MODEL = 'AuditEntry'

export interface AuditEntryDocument {
  _id: Types.ObjectId
  organizationId: Types.ObjectId
  actorId: string
  action: string
  entityType: string
  entityId: string
  changes: Record<string, unknown> | null
  recordedAt: Date
}

export const AuditEntrySchema = new Schema<AuditEntryDocument>(
  {
    organizationId: { type: Schema.Types.ObjectId, required: true },
    actorId: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    changes: { type: Schema.Types.Mixed, default: null },
    recordedAt: { type: Date, required: true },
  },
  { collection: 'audit_logs', versionKey: false },
)

AuditEntrySchema.index({ organizationId: 1, recordedAt: -1 })
