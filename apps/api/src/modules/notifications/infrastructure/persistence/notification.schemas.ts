import { Schema, type Types } from 'mongoose'
import type { NotificationType } from '@/modules/notifications/domain/notification'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const NOTIFICATION_MODEL = 'Notification'
export const NOTIFICATION_SETTINGS_MODEL = 'NotificationSettings'
export const JOB_LOCK_MODEL = 'JobLock'

const HALF_YEAR_IN_SECONDS = 60 * 60 * 24 * 180

export interface NotificationDocument {
  _id: Types.ObjectId
  userId: string
  crmId: Types.ObjectId
  type: NotificationType
  params: Map<string, string> | Record<string, string>
  link: string
  readAt: Date | null
  createdAt: Date
}

export const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: { type: String, required: true },
    crmId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, required: true },
    params: { type: Map, of: String, default: {} },
    link: { type: String, required: true },
    readAt: { type: Date, default: null },
  },
  { collection: 'notifications', versionKey: false, timestamps: { createdAt: true, updatedAt: false } },
)

NotificationSchema.index({ userId: 1, _id: -1 })
NotificationSchema.index({ userId: 1, readAt: 1 })
NotificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: HALF_YEAR_IN_SECONDS })

export interface NotificationSettingsDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  newLeadRecipients: string[] | null
  weeklyReportRecipients: string[] | null
}

export const NotificationSettingsSchema = new Schema<NotificationSettingsDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    newLeadRecipients: { type: [String], default: null },
    weeklyReportRecipients: { type: [String], default: null },
  },
  { collection: 'notification_settings', versionKey: false },
)

NotificationSettingsSchema.index({ crmId: 1 }, { unique: true })
NotificationSettingsSchema.plugin(crmScopedPlugin)

export interface JobLockDocument {
  _id: string
  lockedUntil: Date
  lastRunKey: string | null
}

export const JobLockSchema = new Schema<JobLockDocument>(
  {
    _id: { type: String, required: true },
    lockedUntil: { type: Date, required: true },
    lastRunKey: { type: String, default: null },
  },
  { collection: 'job_locks', versionKey: false },
)
