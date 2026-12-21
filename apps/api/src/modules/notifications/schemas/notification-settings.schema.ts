import { Schema, type Types } from 'mongoose'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'

const NOTIFICATION_SETTINGS_MODEL = 'NotificationSettings'

interface NotificationSettingsDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  newLeadRecipients: string[] | null
  weeklyReportRecipients: string[] | null
}

const NotificationSettingsSchema = new Schema<NotificationSettingsDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    newLeadRecipients: { type: [String], default: null },
    weeklyReportRecipients: { type: [String], default: null },
  },
  { collection: 'notification_settings', versionKey: false },
)

NotificationSettingsSchema.index({ crmId: 1 }, { unique: true })
NotificationSettingsSchema.plugin(crmScopedPlugin)

export { NOTIFICATION_SETTINGS_MODEL, NotificationSettingsSchema, type NotificationSettingsDocument }
