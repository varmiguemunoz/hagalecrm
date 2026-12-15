import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { CrmAgreement, CrmAgreementTerms } from '@/modules/workspaces/domain/crm-agreement'
import type { CrmAgreementRepository } from '@/modules/workspaces/ports/crm-agreement.repository'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { CRM_AGREEMENT_MODEL, type CrmAgreementDocument } from '@/modules/workspaces/adapters/crm-agreement.schema'

@Injectable()
export class MongoCrmAgreementRepository implements CrmAgreementRepository {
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
}

function toAgreement(document: CrmAgreementDocument): CrmAgreement {
  return {
    crmId: document.crmId.toString(),
    guaranteedLeadsPerMonth: document.guaranteedLeadsPerMonth,
    estimatedLeadsMin: document.estimatedLeadsMin,
    estimatedLeadsMax: document.estimatedLeadsMax,
    adSpendCents: document.adSpendCents,
    monthlyPriceCents: document.monthlyPriceCents,
    currency: document.currency,
    startsOn: document.startsOn,
    billingDay: document.billingDay,
    addOns: document.addOns.map(({ name, priceCents }) => ({ name, priceCents })),
    updatedAt: document.updatedAt,
  }
}
