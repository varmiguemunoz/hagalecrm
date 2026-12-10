import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { type Model, type QueryFilter, Types } from 'mongoose'
import type {
  NewNotification,
  Notification,
  NotificationPage,
  NotificationRepository,
  NotificationSettings,
  NotificationSettingsRepository,
} from '@/modules/notifications/domain/notification'
import { isObjectId, toObjectId } from '@/shared/infrastructure/persistence/object-id'
import {
  NOTIFICATION_MODEL,
  NOTIFICATION_SETTINGS_MODEL,
  type NotificationDocument,
  type NotificationSettingsDocument,
} from './notification.schemas'

@Injectable()
export class MongoNotificationRepository implements NotificationRepository {
  constructor(@InjectModel(NOTIFICATION_MODEL) private readonly model: Model<NotificationDocument>) {}

  async createMany(notifications: NewNotification[]) {
    const [first] = notifications
    if (first?.sourceId) return this.createOnce(first.sourceId, first.crmId, notifications)

    const documents = await this.model.insertMany(notifications.map(toDocument))
    return documents.map((document) => toNotification(document.toObject()))
  }

  private async createOnce(sourceId: string, crmId: string, notifications: NewNotification[]) {
    const userIds = notifications.map((notification) => notification.userId)
    await this.model.bulkWrite(
      notifications.map((notification) => ({
        updateOne: {
          filter: { sourceId, userId: notification.userId },
          update: { $setOnInsert: { _id: new Types.ObjectId(), ...toDocument(notification) } },
          upsert: true,
        },
      })),
    )
    const documents = await this.model.find({ sourceId, crmId: toObjectId(crmId), userId: { $in: userIds } }).lean()
    return documents.map(toNotification)
  }

  async list(userId: string, { cursor, limit }: NotificationPage) {
    const filter: QueryFilter<NotificationDocument> = { userId }
    if (cursor && isObjectId(cursor)) filter._id = { $lt: toObjectId(cursor) }
    const documents = await this.model
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean()
    const items = documents.slice(0, limit).map(toNotification)
    return { items, nextCursor: documents.length > limit ? (items.at(-1)?.id ?? null) : null }
  }

  unreadCount(userId: string) {
    return this.model.countDocuments({ userId, readAt: null })
  }

  async markRead(userId: string, notificationId: string) {
    if (!isObjectId(notificationId)) return
    await this.model.updateOne({ userId, _id: toObjectId(notificationId), readAt: null }, { $set: { readAt: new Date() } })
  }

  async markAllRead(userId: string) {
    await this.model.updateMany({ userId, readAt: null }, { $set: { readAt: new Date() } })
  }
}

@Injectable()
export class MongoNotificationSettingsRepository implements NotificationSettingsRepository {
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
}

function paramsOf(params: NotificationDocument['params']) {
  return params instanceof Map ? Object.fromEntries(params) : { ...params }
}

function toDocument(notification: NewNotification) {
  return { ...notification, crmId: toObjectId(notification.crmId) }
}

function toNotification(document: NotificationDocument): Notification {
  return {
    id: document._id.toString(),
    userId: document.userId,
    crmId: document.crmId.toString(),
    type: document.type,
    params: paramsOf(document.params ?? {}),
    link: document.link,
    readAt: document.readAt ?? null,
    createdAt: document.createdAt,
  }
}
