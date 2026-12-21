import { Schema, type Types } from 'mongoose'
import type { ActivityType, LeadEvent } from '@/modules/activities/types/activity.types'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'

const ACTIVITY_MODEL = 'Activity'

interface ActivityDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  leadId: Types.ObjectId
  type: ActivityType
  event: LeadEvent | null
  title: string | null
  body: string | null
  data: Map<string, string | null> | Record<string, string | null>
  dueAt: Date | null
  assigneeId: string | null
  completedAt: Date | null
  dueNotifiedAt: Date | null
  actorId: string
  createdAt: Date
  updatedAt: Date
}

const ActivitySchema = new Schema<ActivityDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    leadId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, enum: ['note', 'comment', 'call', 'meeting', 'task', 'event'], required: true },
    event: { type: String, default: null },
    title: { type: String, default: null },
    body: { type: String, default: null },
    data: { type: Map, of: String, default: {} },
    dueAt: { type: Date, default: null },
    assigneeId: { type: String, default: null },
    completedAt: { type: Date, default: null },
    dueNotifiedAt: { type: Date, default: null },
    actorId: { type: String, required: true },
  },
  { collection: 'activities', versionKey: false, timestamps: true },
)

ActivitySchema.index({ crmId: 1, leadId: 1, _id: -1 })
ActivitySchema.index({ crmId: 1, assigneeId: 1, completedAt: 1, dueAt: 1 }, { partialFilterExpression: { type: 'task' } })
ActivitySchema.index({ crmId: 1, completedAt: 1, dueAt: 1 }, { partialFilterExpression: { type: 'task' } })
ActivitySchema.plugin(crmScopedPlugin)

export { ACTIVITY_MODEL, ActivitySchema, type ActivityDocument }
