import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter } from 'mongoose'
import type { IntakeEvent, IntakeEventFilter, IntakeEventRepository, NewIntakeEvent } from '@/modules/intake/domain/intake-event'
import type { IntegrationRepository, WebhookIntegration, WebhookSettings } from '@/modules/intake/domain/integration'
import { toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { INTAKE_EVENT_MODEL, type IntakeEventDocument } from './intake-event.schema'
import { INTEGRATION_MODEL, type IntegrationDocument } from './integration.schema'

@Injectable()
export class MongoIntegrationRepository implements IntegrationRepository {
  constructor(@InjectModel(INTEGRATION_MODEL) private readonly model: Model<IntegrationDocument>) {}

  async findByCrm(crmId: string) {
    const document = await this.model.findOne({ crmId: toObjectId(crmId), kind: 'webhook' }).lean()
    return document ? toIntegration(document) : null
  }

  async findByKeyHash(keyHash: string) {
    const document = await this.model.findOne({ keyHash }).lean()
    return document ? toIntegration(document) : null
  }

  async saveKey(crmId: string, key: { keyHash: string; keyPrefix: string; rotatedAt: Date }) {
    const document = await this.model
      .findOneAndUpdate({ crmId: toObjectId(crmId), kind: 'webhook' }, { $set: key }, { upsert: true, returnDocument: 'after' })
      .lean()
    return toIntegration(document)
  }

  async markReceived(crmId: string, receivedAt: Date) {
    await this.model.updateOne({ crmId: toObjectId(crmId), kind: 'webhook' }, { $set: { lastReceivedAt: receivedAt } })
  }

  async saveSettings(crmId: string, settings: WebhookSettings) {
    const document = await this.model
      .findOneAndUpdate({ crmId: toObjectId(crmId), kind: 'webhook' }, { $set: settings }, { returnDocument: 'after' })
      .lean()
    return document ? toIntegration(document) : null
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

function toIntegration(document: IntegrationDocument): WebhookIntegration {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    keyHash: document.keyHash,
    keyPrefix: document.keyPrefix,
    rotatedAt: document.rotatedAt,
    lastReceivedAt: document.lastReceivedAt ?? null,
    settings: {
      defaultOwnerId: document.defaultOwnerId ?? null,
      defaultSource: document.defaultSource ?? null,
      defaultCampaign: document.defaultCampaign ?? null,
    },
  }
}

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
