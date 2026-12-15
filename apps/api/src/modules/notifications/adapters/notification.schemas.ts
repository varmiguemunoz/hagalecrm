import { Schema, type Types } from 'mongoose'
import type { NotificationType } from '@/modules/notifications/domain/notification'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'

export const NOTIFICATION_MODEL = 'Notification'
export const NOTIFICATION_SETTINGS_MODEL = 'NotificationSettings'

const HALF_YEAR_IN_SECONDS = 60 * 60 * 24 * 180

export interface NotificationDocument {
  _id: Types.ObjectId
  userId: string
  crmId: Types.ObjectId
  type: NotificationType
  params: Map<string, string> | Record<string, string>
  link: string
  sourceId: string | null
  readAt: Date | null
  whatsappSentAt: Date | null
  createdAt: Date
}

export const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: { type: String, required: true },
    crmId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, required: true },
    params: { type: Map, of: String, default: {} },
    link: { type: String, required: true },
    sourceId: { type: String, default: null },
    readAt: { type: Date, default: null },
    whatsappSentAt: { type: Date, default: null },
  },
  { collection: 'notifications', versionKey: false, timestamps: { createdAt: true, updatedAt: false } },
)

NotificationSchema.index({ userId: 1, _id: -1 })
NotificationSchema.index({ userId: 1, readAt: 1 })
NotificationSchema.index({ sourceId: 1, userId: 1 }, { unique: true, partialFilterExpression: { sourceId: { $type: 'string' } } })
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
