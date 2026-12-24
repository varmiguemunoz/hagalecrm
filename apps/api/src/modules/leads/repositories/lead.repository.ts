import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter } from 'mongoose'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import { phoneKeyOf } from '@/modules/leads/helpers/contact.helper'
import type { Lead, NewLead } from '@/modules/leads/entities/lead.entity'
import { leadNotFound } from '@/modules/leads/errors/lead.errors'
import { type BoardFilter, type LeadCriteria, leadFilter, type LeadFilter } from '@/modules/leads/helpers/lead-filter.helper'
import { toDocumentFields, toLead } from '@/modules/leads/mappers/lead.mapper'
import { LEAD_MODEL, type LeadDocument } from '@/modules/leads/schemas/lead.schema'
import type { LeadFields, LeadStatus } from '@/modules/leads/types/lead.types'

@Injectable()
class LeadRepository {
  constructor(@InjectModel(LEAD_MODEL) private readonly model: Model<LeadDocument>) {}

  async create(lead: NewLead): Promise<Lead> {
    const document = await this.model.create({ ...toDocumentFields(lead), crmId: toObjectId(lead.crmId), createdBy: lead.createdBy })
    return toLead(document.toObject())
  }

  async save(lead: Lead): Promise<Lead> {
    const document = await this.model
      .findOneAndUpdate(this.byId(lead.crmId, lead.id), { $set: toDocumentFields(lead) }, { returnDocument: 'after' })
      .lean()
    if (!document) throw leadNotFound()
    return toLead(document)
  }

  async getById(crmId: string, leadId: string): Promise<Lead> {
    const lead = await this.findById(crmId, leadId)
    if (!lead) throw leadNotFound()
    return lead
  }

  async findById(crmId: string, leadId: string): Promise<Lead | null> {
    if (!isObjectId(leadId)) return null
    const document = await this.model.findOne({ ...this.byId(crmId, leadId), deletedAt: null }).lean()
    return document ? toLead(document) : null
  }

  async findByIds(crmId: string, leadIds: string[]): Promise<Lead[]> {
    const ids = leadIds.filter(isObjectId).map(toObjectId)
    const documents = await this.model.find({ crmId: toObjectId(crmId), _id: { $in: ids }, deletedAt: null }).lean()
    return documents.map(toLead)
  }

  async findDuplicate(crmId: string, contact: Pick<LeadFields, 'email' | 'phone'>, excludeLeadId?: string): Promise<Lead | null> {
    const phoneKey = phoneKeyOf(contact.phone)
    const matches: QueryFilter<LeadDocument>[] = []
    if (contact.email) matches.push({ email: contact.email })
    if (phoneKey) matches.push({ phoneKey })
    if (matches.length === 0) return null

    const filter: QueryFilter<LeadDocument> = { crmId: toObjectId(crmId), deletedAt: null, $or: matches }
    if (excludeLeadId) filter._id = { $ne: toObjectId(excludeLeadId) }
    const document = await this.model.findOne(filter).lean()
    return document ? toLead(document) : null
  }

  async search(crmId: string, { page, pageSize, ...criteria }: LeadFilter) {
    const filter = leadFilter(crmId, criteria)
    return this.findPage(filter, { createdAt: -1, _id: -1 }, pageSize, (page - 1) * pageSize)
  }

  async boardColumn(crmId: string, stageId: string, { search, ownerId }: BoardFilter, limit: number) {
    const criteria: LeadCriteria = { search, ownerId, stageId }
    return this.findPage({ ...leadFilter(crmId, criteria), status: { $ne: 'discarded' } }, { updatedAt: -1, _id: -1 }, limit)
  }

  async delete(lead: Lead): Promise<void> {
    await this.model.deleteOne(this.byId(lead.crmId, lead.id))
  }

  async moveAllToStage(crmId: string, fromStageIds: string[], toStageId: string): Promise<void> {
    await this.model.updateMany(
      { crmId: toObjectId(crmId), stageId: { $in: fromStageIds.map(toObjectId) } },
      { $set: { stageId: toObjectId(toStageId) } },
    )
  }

  async syncStatusInStage(crmId: string, stageId: string, status: LeadStatus): Promise<void> {
    await this.model.updateMany(
      { crmId: toObjectId(crmId), stageId: toObjectId(stageId), status: { $nin: ['discarded', status] } },
      { $set: { status } },
    )
  }

  private byId(crmId: string, leadId: string) {
    return { crmId: toObjectId(crmId), _id: toObjectId(leadId) }
  }

  private async findPage(filter: QueryFilter<LeadDocument>, sort: Record<string, -1>, limit: number, skip = 0) {
    const [documents, total] = await Promise.all([
      this.model.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toLead), total }
  }

  async deleteAllOfCrm(crmId: string) {
    await this.model.deleteMany({ crmId: toObjectId(crmId) })
  }
}

export { LeadRepository }
