import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { toIntakeEvent } from '@/modules/intake/mappers/intake-event.mapper'
import { INTAKE_EVENT_MODEL, type IntakeEventDocument } from '@/modules/intake/schemas/intake-event.schema'
import type { IntakeEventFilter, NewIntakeEvent } from '@/modules/intake/types/intake-event.types'

@Injectable()
class IntakeEventRepository {
  constructor(@InjectModel(INTAKE_EVENT_MODEL) private readonly model: Model<IntakeEventDocument>) {}

  async record(event: NewIntakeEvent) {
    await this.model.create({ ...event, crmId: toObjectId(event.crmId), leadId: event.leadId ? toObjectId(event.leadId) : null })
  }

  async deleteAllOfLead(crmId: string, leadId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId), leadId: toObjectId(leadId) })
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

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { IntakeEventRepository }
