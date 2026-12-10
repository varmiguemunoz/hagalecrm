import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import type { NewOrganization, Organization, OrganizationChanges } from '@/modules/organizations/domain/organization'
import type { CrmSearch, OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { DomainError } from '@/shared/domain/domain-error'
import { escapeRegex } from '@/shared/infrastructure/persistence/escape-regex'
import { isObjectId, toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { ORGANIZATION_MODEL, type OrganizationDocument } from './organization.schema'

@Injectable()
export class MongoOrganizationRepository implements OrganizationRepository {
  constructor(@InjectModel(ORGANIZATION_MODEL) private readonly model: Model<OrganizationDocument>) {}

  async findById(id: string) {
    if (!isObjectId(id)) return null

    const document = await this.model.findById(id).lean()
    return document ? toOrganization(document) : null
  }

  async findByIds(ids: string[]) {
    const validIds = ids.filter(isObjectId).map(toObjectId)
    const documents = await this.model.find({ _id: { $in: validIds } }).lean()
    return documents.map(toOrganization)
  }

  async listActiveCrmIds() {
    const documents = await this.model.find({ type: 'crm', status: 'active' }, { _id: 1 }).lean()
    return documents.map((document) => document._id.toString())
  }

  async searchCrmsOfAgency(agencyId: string, { search, page, pageSize }: CrmSearch) {
    if (!isObjectId(agencyId)) return { items: [], total: 0 }

    const filter = crmsOfAgencyFilter(agencyId, search)
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ name: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])

    return { items: documents.map(toOrganization), total }
  }

  async create(organization: NewOrganization) {
    const document = await this.model.create({
      ...organization,
      parentAgencyId: organization.parentAgencyId ? toObjectId(organization.parentAgencyId) : null,
      createdAt: new Date(),
    })

    return toOrganization(document.toObject())
  }

  async update(id: string, { parentAgencyId, ...changes }: OrganizationChanges) {
    const parentChange = parentAgencyId === undefined ? {} : { parentAgencyId: parentAgencyId ? toObjectId(parentAgencyId) : null }
    const document = await this.model
      .findByIdAndUpdate(toObjectId(id), { $set: { ...changes, ...parentChange } }, { returnDocument: 'after' })
      .lean()
    if (!document) throw new DomainError('NOT_FOUND', 'Organization not found')

    return toOrganization(document)
  }
}

function crmsOfAgencyFilter(agencyId: string, search: string | undefined) {
  const filter = { type: 'crm' as const, parentAgencyId: toObjectId(agencyId) }
  if (!search) return filter

  return { ...filter, name: { $regex: escapeRegex(search), $options: 'i' } }
}

function toOrganization(document: OrganizationDocument): Organization {
  return {
    id: document._id.toString(),
    type: document.type,
    name: document.name,
    status: document.status,
    parentAgencyId: document.parentAgencyId?.toString() ?? null,
    createdAt: document.createdAt,
  }
}
