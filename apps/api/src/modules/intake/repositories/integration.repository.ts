import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { toIntegration } from '@/modules/intake/mappers/integration.mapper'
import { INTEGRATION_MODEL, type IntegrationDocument } from '@/modules/intake/schemas/integration.schema'
import type { WebhookKeyChange, WebhookSettings } from '@/modules/intake/types/integration.types'

@Injectable()
class IntegrationRepository {
  constructor(@InjectModel(INTEGRATION_MODEL) private readonly model: Model<IntegrationDocument>) {}

  async findByCrm(crmId: string) {
    const document = await this.model.findOne({ crmId: toObjectId(crmId), kind: 'webhook' }).lean()
    return document ? toIntegration(document) : null
  }

  async findByKeyHash(keyHash: string) {
    const document = await this.model.findOne({ keyHash }).lean()
    return document ? toIntegration(document) : null
  }

  async saveKey(crmId: string, key: WebhookKeyChange) {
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

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { IntegrationRepository }
