import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { QueryFilter, Model } from 'mongoose'
import { type Lead, type LeadChanges, type LeadStatus, type NewLead, phoneKeyOf } from '@/modules/leads/domain/lead'
import { leadNotFound } from '@/modules/leads/domain/lead-rules'
import type { BoardFilter, DuplicateQuery, LeadFilter, LeadRepository } from '@/modules/leads/domain/lead.repository'
import { escapeRegex } from '@/shared/infrastructure/persistence/escape-regex'
import { isObjectId, toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { LEAD_MODEL, type LeadDocument } from './lead.schema'

const UNASSIGNED_OWNER = 'unassigned'

@Injectable()
export class MongoLeadRepository implements LeadRepository {
  constructor(@InjectModel(LEAD_MODEL) private readonly model: Model<LeadDocument>) {}

  async create(lead: NewLead) {
    const document = await this.model.create({
      ...lead,
      crmId: toObjectId(lead.crmId),
      stageId: lead.stageId ? toObjectId(lead.stageId) : null,
      phoneKey: phoneKeyOf(lead.phone),
      searchText: searchTextOf(lead),
    })
    return toLead(document.toObject())
  }

  async findById(crmId: string, leadId: string) {
    if (!isObjectId(leadId)) return null

    const document = await this.model.findOne({ crmId: toObjectId(crmId), _id: toObjectId(leadId), deletedAt: null }).lean()
    return document ? toLead(document) : null
  }

  async findByIds(crmId: string, leadIds: string[]) {
    const ids = leadIds.filter(isObjectId).map(toObjectId)
    const documents = await this.model.find({ crmId: toObjectId(crmId), _id: { $in: ids }, deletedAt: null }).lean()
    return documents.map(toLead)
  }

  async findDuplicate(crmId: string, { email, phoneKey, excludeLeadId }: DuplicateQuery) {
    const matches = [email ? { email } : null, phoneKey ? { phoneKey } : null].filter((match) => match !== null)
    if (matches.length === 0) return null

    const filter: QueryFilter<LeadDocument> = { crmId: toObjectId(crmId), deletedAt: null, $or: matches }
    if (excludeLeadId && isObjectId(excludeLeadId)) filter._id = { $ne: toObjectId(excludeLeadId) }
    const document = await this.model.findOne(filter).lean()
    return document ? toLead(document) : null
  }

  async update(crmId: string, leadId: string, changes: LeadChanges) {
    const current = await this.findById(crmId, leadId)
    if (!current) throw leadNotFound()

    const merged = { ...current, ...changes }
    const set = {
      ...changes,
      stageId: merged.stageId ? toObjectId(merged.stageId) : null,
      phoneKey: phoneKeyOf(merged.phone),
      searchText: searchTextOf(merged),
    }
    const document = await this.model
      .findOneAndUpdate({ crmId: toObjectId(crmId), _id: toObjectId(leadId) }, { $set: set }, { new: true })
      .lean()
    if (!document) throw leadNotFound()
    return toLead(document)
  }

  async search(crmId: string, { page, pageSize, ...criteria }: LeadFilter) {
    const filter = searchFilter(crmId, criteria)
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toLead), total }
  }

  async softDelete(crmId: string, leadId: string, actorId: string) {
    await this.model.updateOne(
      { crmId: toObjectId(crmId), _id: toObjectId(leadId) },
      { $set: { deletedAt: new Date(), deletedBy: actorId } },
    )
  }

  async boardColumn(crmId: string, stageId: string, { search, ownerId }: BoardFilter, limit: number) {
    if (!isObjectId(stageId)) return { items: [], total: 0 }

    const filter = searchFilter(crmId, { search, ownerId, stageId })
    filter.status = { $ne: 'discarded' }
    const [documents, total] = await Promise.all([
      this.model.find(filter).sort({ updatedAt: -1, _id: -1 }).limit(limit).lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toLead), total }
  }

  async moveAllToStage(crmId: string, fromStageIds: string[], toStageId: string) {
    await this.model.updateMany(
      { crmId: toObjectId(crmId), stageId: { $in: fromStageIds.map(toObjectId) } },
      { $set: { stageId: toObjectId(toStageId) } },
    )
  }

  async unlinkDirectoryEntry(crmId: string, field: 'contactId' | 'companyId', entryId: string) {
    await this.model.updateMany({ crmId: toObjectId(crmId), [field]: toObjectId(entryId) }, { $set: { [field]: null } })
  }

  async syncStatusInStage(crmId: string, stageId: string, status: LeadStatus) {
    await this.model.updateMany(
      { crmId: toObjectId(crmId), stageId: toObjectId(stageId), status: { $nin: ['discarded', status] } },
      { $set: { status } },
    )
  }
}

function searchFilter(crmId: string, criteria: Omit<LeadFilter, 'page' | 'pageSize'>) {
  const { search, stageId, ownerId, status, source, campaign, contactId, companyId } = criteria
  const filter: QueryFilter<LeadDocument> = { crmId: toObjectId(crmId), deletedAt: null }
  if (search) filter.searchText = { $regex: escapeRegex(search.toLowerCase()) }
  if (stageId && isObjectId(stageId)) filter.stageId = toObjectId(stageId)
  if (ownerId) filter.ownerId = ownerId === UNASSIGNED_OWNER ? null : ownerId
  if (status) filter.status = status
  if (source) filter.source = source
  if (campaign) filter.campaign = campaign
  if (contactId && isObjectId(contactId)) filter.contactId = toObjectId(contactId)
  if (companyId && isObjectId(companyId)) filter.companyId = toObjectId(companyId)
  return filter
}

function searchTextOf(lead: Pick<Lead, 'name' | 'company' | 'email' | 'phone'>) {
  const phoneDigits = lead.phone?.replace(/\D/g, '') ?? ''
  return [lead.name, lead.company, lead.email, phoneDigits].filter(Boolean).join(' ').toLowerCase()
}

function attributesOf(attributes: LeadDocument['attributes']) {
  return attributes instanceof Map ? Object.fromEntries(attributes) : { ...attributes }
}

function toLead(document: LeadDocument): Lead {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    company: document.company,
    phone: document.phone,
    email: document.email,
    city: document.city,
    source: document.source,
    campaign: document.campaign,
    origin: document.origin,
    valueCents: document.valueCents,
    currency: document.currency,
    ownerId: document.ownerId,
    contactId: document.contactId?.toString() ?? null,
    companyId: document.companyId?.toString() ?? null,
    stageId: document.stageId?.toString() ?? null,
    status: document.status,
    attributes: attributesOf(document.attributes ?? {}),
    milestones: {
      firstContactedAt: document.milestones?.firstContactedAt ?? null,
      qualifiedAt: document.milestones?.qualifiedAt ?? null,
      wonAt: document.milestones?.wonAt ?? null,
      lostAt: document.milestones?.lostAt ?? null,
    },
    discard: document.discard?.category
      ? { category: document.discard.category, reason: document.discard.reason ?? null, discardedAt: document.discard.discardedAt }
      : null,
    createdBy: document.createdBy,
    updatedBy: document.updatedBy,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}
