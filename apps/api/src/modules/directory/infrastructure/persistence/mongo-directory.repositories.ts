import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, QueryFilter } from 'mongoose'
import type {
  Company,
  CompanyFields,
  CompanyRepository,
  Contact,
  ContactFields,
  ContactRepository,
  DirectoryFilter,
} from '@/modules/directory/domain/directory'
import { companyNotFound, contactNotFound } from '@/modules/directory/domain/directory-rules'
import { phoneKeyOf } from '@/modules/leads/domain/lead'
import { escapeRegex } from '@/shared/infrastructure/persistence/escape-regex'
import { isObjectId, toObjectId } from '@/shared/infrastructure/persistence/object-id'
import { COMPANY_MODEL, type CompanyDocument, CONTACT_MODEL, type ContactDocument } from './directory.schemas'

const textOf = (...values: (string | null | undefined)[]) => values.filter(Boolean).join(' ').toLowerCase()

function searchQuery<Document>(crmId: string, search: string | undefined): QueryFilter<Document> {
  const filter: Record<string, unknown> = { crmId: toObjectId(crmId) }
  if (search) filter.searchText = { $regex: escapeRegex(search.toLowerCase()) }
  return filter as QueryFilter<Document>
}

@Injectable()
export class MongoCompanyRepository implements CompanyRepository {
  constructor(@InjectModel(COMPANY_MODEL) private readonly model: Model<CompanyDocument>) {}

  async create(crmId: string, actorId: string, fields: CompanyFields) {
    const document = await this.model.create({ ...fields, ...derivedCompany(fields), crmId: toObjectId(crmId), createdBy: actorId })
    return toCompany(document.toObject())
  }

  async findById(crmId: string, id: string) {
    if (!isObjectId(id)) return null
    const document = await this.model.findOne({ crmId: toObjectId(crmId), _id: toObjectId(id) }).lean()
    return document ? toCompany(document) : null
  }

  async findByIds(crmId: string, ids: string[]) {
    const documents = await this.model.find({ crmId: toObjectId(crmId), _id: { $in: ids.filter(isObjectId).map(toObjectId) } }).lean()
    return documents.map(toCompany)
  }

  async findByName(crmId: string, name: string) {
    const document = await this.model.findOne({ crmId: toObjectId(crmId), nameKey: name.trim().toLowerCase() }).lean()
    return document ? toCompany(document) : null
  }

  async update(crmId: string, id: string, changes: Partial<CompanyFields>) {
    const current = await this.findById(crmId, id)
    if (!current) throw companyNotFound()
    const merged = { ...current, ...changes }
    const document = await this.model
      .findOneAndUpdate(
        { crmId: toObjectId(crmId), _id: toObjectId(id) },
        { $set: { ...changes, ...derivedCompany(merged) } },
        { new: true },
      )
      .lean()
    if (!document) throw companyNotFound()
    return toCompany(document)
  }

  async delete(crmId: string, id: string) {
    await this.model.deleteOne({ crmId: toObjectId(crmId), _id: toObjectId(id) })
  }

  async search(crmId: string, { search, page, pageSize }: DirectoryFilter) {
    const filter = searchQuery<CompanyDocument>(crmId, search)
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ nameKey: 1, _id: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toCompany), total }
  }
}

@Injectable()
export class MongoContactRepository implements ContactRepository {
  constructor(@InjectModel(CONTACT_MODEL) private readonly model: Model<ContactDocument>) {}

  async create(crmId: string, actorId: string, fields: ContactFields) {
    const document = await this.model.create({
      ...fields,
      ...derivedContact(fields),
      crmId: toObjectId(crmId),
      companyId: fields.companyId ? toObjectId(fields.companyId) : null,
      createdBy: actorId,
    })
    return toContact(document.toObject())
  }

  async findById(crmId: string, id: string) {
    if (!isObjectId(id)) return null
    const document = await this.model.findOne({ crmId: toObjectId(crmId), _id: toObjectId(id) }).lean()
    return document ? toContact(document) : null
  }

  async findByEmailOrPhone(crmId: string, email: string | null, phone: string | null) {
    const phoneKey = phoneKeyOf(phone)
    const matches = [email ? { email: email.toLowerCase() } : null, phoneKey ? { phoneKey } : null].filter((match) => match !== null)
    if (matches.length === 0) return null
    const document = await this.model.findOne({ crmId: toObjectId(crmId), $or: matches }).lean()
    return document ? toContact(document) : null
  }

  async listByCompany(crmId: string, companyId: string) {
    const documents = await this.model
      .find({ crmId: toObjectId(crmId), companyId: toObjectId(companyId) })
      .sort({ name: 1 })
      .lean()
    return documents.map(toContact)
  }

  async unlinkCompany(crmId: string, companyId: string) {
    await this.model.updateMany({ crmId: toObjectId(crmId), companyId: toObjectId(companyId) }, { $set: { companyId: null } })
  }

  async update(crmId: string, id: string, changes: Partial<ContactFields>) {
    const current = await this.findById(crmId, id)
    if (!current) throw contactNotFound()
    const merged = { ...current, ...changes }
    const set = { ...changes, ...derivedContact(merged), companyId: merged.companyId ? toObjectId(merged.companyId) : null }
    const document = await this.model
      .findOneAndUpdate({ crmId: toObjectId(crmId), _id: toObjectId(id) }, { $set: set }, { new: true })
      .lean()
    if (!document) throw contactNotFound()
    return toContact(document)
  }

  async delete(crmId: string, id: string) {
    await this.model.deleteOne({ crmId: toObjectId(crmId), _id: toObjectId(id) })
  }

  async search(crmId: string, { search, page, pageSize }: DirectoryFilter) {
    const filter = searchQuery<ContactDocument>(crmId, search)
    const [documents, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ name: 1, _id: 1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      this.model.countDocuments(filter),
    ])
    return { items: documents.map(toContact), total }
  }
}

function derivedCompany(fields: Pick<CompanyFields, 'name' | 'website' | 'city'>) {
  return { nameKey: fields.name.trim().toLowerCase(), searchText: textOf(fields.name, fields.website, fields.city) }
}

function derivedContact(fields: Pick<ContactFields, 'name' | 'email' | 'phone' | 'jobTitle'>) {
  const phoneDigits = fields.phone?.replace(/\D/g, '')
  return { phoneKey: phoneKeyOf(fields.phone), searchText: textOf(fields.name, fields.email, phoneDigits, fields.jobTitle) }
}

function toCompany(document: CompanyDocument): Company {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    website: document.website ?? null,
    phone: document.phone ?? null,
    city: document.city ?? null,
    notes: document.notes ?? null,
    createdBy: document.createdBy,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}

function toContact(document: ContactDocument): Contact {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    name: document.name,
    email: document.email ?? null,
    phone: document.phone ?? null,
    jobTitle: document.jobTitle ?? null,
    companyId: document.companyId?.toString() ?? null,
    notes: document.notes ?? null,
    createdBy: document.createdBy,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}
