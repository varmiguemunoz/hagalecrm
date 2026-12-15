import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { WebhookIntegration, WebhookSettings } from '@/modules/intake/domain/integration'
import { toObjectId } from '@/core/database/object-id'
import { INTEGRATION_MODEL, type IntegrationDocument } from '@/modules/intake/adapters/integration.schema'
import type { IntegrationRepository } from '@/modules/intake/ports/integration.repository'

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
