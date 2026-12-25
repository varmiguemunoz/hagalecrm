import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { toMetaConversionsSettings } from '@/modules/conversions/mappers/meta-conversions-settings.mapper'
import {
  META_CONVERSIONS_SETTINGS_MODEL,
  type MetaConversionsSettingsDocument,
} from '@/modules/conversions/schemas/meta-conversions-settings.schema'
import type { MetaConversionsConnection } from '@/modules/conversions/types/meta-conversions.types'

@Injectable()
class MetaConversionsSettingsRepository {
  constructor(@InjectModel(META_CONVERSIONS_SETTINGS_MODEL) private readonly model: Model<MetaConversionsSettingsDocument>) {}

  async findByCrm(crmId: string) {
    const document = await this.model.findOne({ crmId: toObjectId(crmId) }).lean()
    return document ? toMetaConversionsSettings(document) : null
  }

  async save(crmId: string, connection: MetaConversionsConnection) {
    const changes = { ...connection, lastError: null, lastErrorAt: null }
    const document = await this.model
      .findOneAndUpdate({ crmId: toObjectId(crmId) }, { $set: changes }, { upsert: true, returnDocument: 'after' })
      .lean()
    return toMetaConversionsSettings(document)
  }

  async markSent(crmId: string, at: Date) {
    await this.model.updateOne({ crmId: toObjectId(crmId) }, { $set: { lastSentAt: at, lastError: null, lastErrorAt: null } })
  }

  async markFailed(crmId: string, error: string, at: Date) {
    await this.model.updateOne({ crmId: toObjectId(crmId) }, { $set: { lastError: error, lastErrorAt: at } })
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { MetaConversionsSettingsRepository }
