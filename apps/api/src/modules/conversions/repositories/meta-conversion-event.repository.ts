import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { META_CONVERSION_EVENT_MODEL, type MetaConversionEventDocument } from '@/modules/conversions/schemas/meta-conversion-event.schema'
import type { MetaConversionRecord } from '@/modules/conversions/types/meta-conversions.types'

@Injectable()
class MetaConversionEventRepository {
  constructor(@InjectModel(META_CONVERSION_EVENT_MODEL) private readonly model: Model<MetaConversionEventDocument>) {}

  async wasSent(crmId: string, leadId: string) {
    const sent = await this.model.countDocuments({ crmId: toObjectId(crmId), leadId, status: 'sent' })
    return sent > 0
  }

  async save({ crmId, leadId, status, error, at }: MetaConversionRecord) {
    await this.model.updateOne({ crmId: toObjectId(crmId), leadId }, { $set: { status, error, at } }, { upsert: true })
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { MetaConversionEventRepository }
