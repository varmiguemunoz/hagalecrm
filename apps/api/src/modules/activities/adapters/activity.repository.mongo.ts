import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter, SortOrder } from 'mongoose'
import type { Activity, ActivityChanges, NewActivity } from '@/modules/activities/domain/activity'
import { activityNotFound } from '@/modules/activities/domain/activity-rules'
import type { ActivityRepository, TaskQuery, TimelinePage } from '@/modules/activities/ports/activity.repository'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { ACTIVITY_MODEL, type ActivityDocument } from '@/modules/activities/adapters/activity.schema'

@Injectable()
export class MongoActivityRepository implements ActivityRepository {
  constructor(@InjectModel(ACTIVITY_MODEL) private readonly model: Model<ActivityDocument>) {}

  async create(activity: NewActivity) {
    const document = await this.model.create({ ...activity, crmId: toObjectId(activity.crmId), leadId: toObjectId(activity.leadId) })
    return toActivity(document.toObject())
  }

  async findById(crmId: string, activityId: string) {
    if (!isObjectId(activityId)) return null

    const document = await this.model.findOne({ crmId: toObjectId(crmId), _id: toObjectId(activityId) }).lean()
    return document ? toActivity(document) : null
  }

  async update(crmId: string, activityId: string, changes: ActivityChanges) {
    const document = await this.model
      .findOneAndUpdate(
        { crmId: toObjectId(crmId), _id: toObjectId(activityId) },
        { $set: withDueReset(changes) },
        { returnDocument: 'after' },
      )
      .lean()
    if (!document) throw activityNotFound()
    return toActivity(document)
  }

  async delete(crmId: string, activityId: string) {
    await this.model.deleteOne({ crmId: toObjectId(crmId), _id: toObjectId(activityId) })
  }

  async timeline(crmId: string, leadIds: string[] | 'all', { cursor, limit }: TimelinePage) {
    const filter: QueryFilter<ActivityDocument> = { crmId: toObjectId(crmId) }
    if (leadIds !== 'all') filter.leadId = { $in: leadIds.map(toObjectId) }
    if (cursor && isObjectId(cursor)) filter._id = { $lt: toObjectId(cursor) }

    const documents = await this.model
      .find(filter)
      .sort({ _id: -1 })
      .limit(limit + 1)
      .lean()
    const items = documents.slice(0, limit).map(toActivity)
    const nextCursor = documents.length > limit ? (items.at(-1)?.id ?? null) : null
    return { items, nextCursor }
  }

  async tasks(crmId: string, { assigneeId, status, page, pageSize }: TaskQuery) {
    const isPending = status === 'pending'
    const filter: QueryFilter<ActivityDocument> = {
      crmId: toObjectId(crmId),
      type: 'task',
      completedAt: isPending ? null : { $ne: null },
    }
    if (assigneeId !== undefined) filter.assigneeId = assigneeId
    const sort: Record<string, SortOrder> = isPending ? { dueAt: 1, _id: 1 } : { completedAt: -1, _id: -1 }
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(sort)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toActivity), total }
  }

  async dueTasks(crmId: string, until: Date) {
    const documents = await this.model
      .find({
        crmId: toObjectId(crmId),
        type: 'task',
        completedAt: null,
        dueNotifiedAt: null,
        assigneeId: { $ne: null },
        dueAt: { $lte: until },
      })
      .lean()
    return documents.map(toActivity)
  }

  async markDueNotified(crmId: string, activityIds: string[], notifiedAt: Date) {
    await this.model.updateMany(
      { crmId: toObjectId(crmId), _id: { $in: activityIds.map(toObjectId) } },
      { $set: { dueNotifiedAt: notifiedAt } },
    )
  }
}

function withDueReset(changes: ActivityChanges) {
  return 'dueAt' in changes ? { ...changes, dueNotifiedAt: null } : changes
}

function dataOf(data: ActivityDocument['data']) {
  return data instanceof Map ? Object.fromEntries(data) : { ...data }
}

function toActivity(document: ActivityDocument): Activity {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    leadId: document.leadId.toString(),
    type: document.type,
    event: document.event ?? null,
    title: document.title ?? null,
    body: document.body ?? null,
    data: dataOf(document.data ?? {}),
    dueAt: document.dueAt ?? null,
    assigneeId: document.assigneeId ?? null,
    completedAt: document.completedAt ?? null,
    actorId: document.actorId,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}
