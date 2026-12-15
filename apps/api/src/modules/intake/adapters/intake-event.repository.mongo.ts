import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter } from 'mongoose'
import type { IntakeEvent, NewIntakeEvent } from '@/modules/intake/domain/intake-event'
import { toObjectId } from '@/core/database/object-id'
import { INTAKE_EVENT_MODEL, type IntakeEventDocument } from '@/modules/intake/adapters/intake-event.schema'
import type { IntakeEventFilter, IntakeEventRepository } from '@/modules/intake/ports/intake-event.repository'

function toIntakeEvent(document: IntakeEventDocument): IntakeEvent {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    status: document.status,
    leadId: document.leadId?.toString() ?? null,
    error: document.error ?? null,
    payload: document.payload,
    receivedAt: document.receivedAt,
  }
}

@Injectable()
export class MongoIntakeEventRepository implements IntakeEventRepository {
  constructor(@InjectModel(INTAKE_EVENT_MODEL) private readonly model: Model<IntakeEventDocument>) {}

  async record(event: NewIntakeEvent) {
    await this.model.create({ ...event, crmId: toObjectId(event.crmId), leadId: event.leadId ? toObjectId(event.leadId) : null })
  }

  async list(crmId: string, { status, page, pageSize }: IntakeEventFilter) {
    const filter: QueryFilter<IntakeEventDocument> = { crmId: toObjectId(crmId) }
    if (status) filter.status = status
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ receivedAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toIntakeEvent), total }
  }

  countErrors(crmId: string, since: Date) {
    return this.model.countDocuments({ crmId: toObjectId(crmId), status: 'error', receivedAt: { $gte: since } })
  }
}
