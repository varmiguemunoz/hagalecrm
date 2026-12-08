import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { type EventOutbox, OUTBOX_LEASE_MS, type OutboxEvent, type OutboxFailure, type OutboxStore } from '@/shared/domain/event-outbox'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { OUTBOX_EVENT_MODEL, type OutboxEventDocument } from './outbox-event.schema'

function toOutboxEvent(document: OutboxEventDocument): OutboxEvent {
  return {
    id: document._id.toHexString(),
    type: document.type,
    payload: document.payload ?? {},
    status: document.status,
    attempts: document.attempts,
    availableAt: document.availableAt,
  }
}

@Injectable()
export class MongoOutbox implements EventOutbox, OutboxStore {
  constructor(@InjectModel(OUTBOX_EVENT_MODEL) private readonly model: Model<OutboxEventDocument>) {}

  async add(type: string, payload: object) {
    await this.model.create({ type, payload })
  }

  async claim(now: Date, limit: number) {
    const claimed: OutboxEvent[] = []
    while (claimed.length < limit) {
      const document = await this.model
        .findOneAndUpdate(
          { status: { $in: ['pending', 'enqueued'] }, availableAt: { $lte: now } },
          { $set: { status: 'enqueued', availableAt: new Date(now.getTime() + OUTBOX_LEASE_MS) } },
          { sort: { availableAt: 1 }, returnDocument: 'after' },
        )
        .lean<OutboxEventDocument>()
      if (!document) break
      claimed.push(toOutboxEvent(document))
    }
    return claimed
  }

  async findById(id: string) {
    const document = await this.model.findById(toObjectId(id)).lean<OutboxEventDocument>()
    return document ? toOutboxEvent(document) : null
  }

  async markDone(id: string, processedAt: Date) {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: { status: 'done', processedAt, payload: null } })
  }

  async markFailed(id: string, failure: OutboxFailure) {
    await this.model.updateOne({ _id: toObjectId(id) }, { $set: failure })
  }
}
