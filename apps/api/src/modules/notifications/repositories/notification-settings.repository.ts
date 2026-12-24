import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import {
  NOTIFICATION_SETTINGS_MODEL,
  type NotificationSettingsDocument,
} from '@/modules/notifications/schemas/notification-settings.schema'
import type { NotificationSettings } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationSettingsRepository {
  constructor(@InjectModel(NOTIFICATION_SETTINGS_MODEL) private readonly model: Model<NotificationSettingsDocument>) {}

  async get(crmId: string) {
    const document = await this.model.findOne({ crmId: toObjectId(crmId) }).lean()
    return {
      crmId,
      newLeadRecipients: document?.newLeadRecipients ?? null,
      weeklyReportRecipients: document?.weeklyReportRecipients ?? null,
    }
  }

  async save({ crmId, newLeadRecipients, weeklyReportRecipients }: NotificationSettings) {
    await this.model.updateOne({ crmId: toObjectId(crmId) }, { $set: { newLeadRecipients, weeklyReportRecipients } }, { upsert: true })
    return { crmId, newLeadRecipients, weeklyReportRecipients }
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { NotificationSettingsRepository }
