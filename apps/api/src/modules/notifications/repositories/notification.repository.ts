import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { type Model, type QueryFilter, Types } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { toNotification, toNotificationDocument } from '@/modules/notifications/mappers/notification.mapper'
import { NOTIFICATION_MODEL, type NotificationDocument } from '@/modules/notifications/schemas/notification.schema'
import type { NewNotification, NotificationPage } from '@/modules/notifications/types/notification.types'

@Injectable()
class NotificationRepository {
  constructor(@InjectModel(NOTIFICATION_MODEL) private readonly model: Model<NotificationDocument>) {}

  async createMany(notifications: NewNotification[]) {
    const [first] = notifications
    if (first?.sourceId) return this.createOnce(first.sourceId, first.crmId, notifications)

    const documents = await this.model.insertMany(notifications.map(toNotificationDocument))
    return documents.map((document) => toNotification(document.toObject()))
  }

  private async createOnce(sourceId: string, crmId: string, notifications: NewNotification[]) {
    const userIds = notifications.map((notification) => notification.userId)
    await this.model.bulkWrite(
      notifications.map((notification) => ({
        updateOne: {
          filter: { sourceId, userId: notification.userId },
          update: { $setOnInsert: { _id: new Types.ObjectId(), ...toNotificationDocument(notification) } },
          upsert: true,
        },
      })),
    )
    const documents = await this.model.find({ sourceId, crmId: toObjectId(crmId), userId: { $in: userIds } }).lean()
    return documents.map(toNotification)
  }

  async deleteAllWithLink(crmId: string, link: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId), link })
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

  async unreadCount(userId: string) {
    return this.model.countDocuments({ userId, readAt: null })
  }

  async markRead(userId: string, notificationId: string) {
    if (!isObjectId(notificationId)) return
    await this.model.updateOne({ userId, _id: toObjectId(notificationId), readAt: null }, { $set: { readAt: new Date() } })
  }

  async markAllRead(userId: string) {
    await this.model.updateMany({ userId, readAt: null }, { $set: { readAt: new Date() } })
  }

  async findById(notificationId: string) {
    if (!isObjectId(notificationId)) return null
    const document = await this.model.findById(toObjectId(notificationId)).lean()
    return document ? toNotification(document) : null
  }

  async markWhatsappSent(notificationId: string, sentAt: Date) {
    await this.model.updateOne({ _id: toObjectId(notificationId) }, { $set: { whatsappSentAt: sentAt } })
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { NotificationRepository }
