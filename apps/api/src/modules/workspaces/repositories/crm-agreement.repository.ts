import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { toAgreement } from '@/modules/workspaces/mappers/crm-agreement.mapper'
import { CRM_AGREEMENT_MODEL, type CrmAgreementDocument } from '@/modules/workspaces/schemas/crm-agreement.schema'
import type { CrmAgreementTerms } from '@/modules/workspaces/types/crm-agreement.types'

@Injectable()
class CrmAgreementRepository {
  constructor(@InjectModel(CRM_AGREEMENT_MODEL) private readonly model: Model<CrmAgreementDocument>) {}

  async findByCrm(crmId: string) {
    if (!isObjectId(crmId)) return null

    const document = await this.model.findOne({ crmId: toObjectId(crmId) }).lean()
    return document ? toAgreement(document) : null
  }

  async findByCrms(crmIds: string[]) {
    const validIds = crmIds.filter(isObjectId).map(toObjectId)
    if (validIds.length === 0) return []

    const documents = await this.model.find({ crmId: { $in: validIds } }).lean()
    return documents.map(toAgreement)
  }

  async save(crmId: string, terms: CrmAgreementTerms) {
    const document = await this.model
      .findOneAndUpdate(
        { crmId: toObjectId(crmId) },
        { $set: { ...terms, updatedAt: new Date() } },
        { upsert: true, returnDocument: 'after' },
      )
      .lean()

    return toAgreement(document)
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { CrmAgreementRepository }
