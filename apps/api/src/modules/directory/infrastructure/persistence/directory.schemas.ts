import { Schema, type Types } from 'mongoose'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const COMPANY_MODEL = 'Company'
export const CONTACT_MODEL = 'Contact'

interface EntryDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  name: string
  phone: string | null
  notes: string | null
  searchText: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface CompanyDocument extends EntryDocument {
  nameKey: string
  website: string | null
  city: string | null
}

export interface ContactDocument extends EntryDocument {
  email: string | null
  phoneKey: string | null
  jobTitle: string | null
  companyId: Types.ObjectId | null
}

const options = { versionKey: false as const, timestamps: true }

export const CompanySchema = new Schema<CompanyDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    nameKey: { type: String, required: true },
    website: { type: String, default: null },
    phone: { type: String, default: null },
    city: { type: String, default: null },
    notes: { type: String, default: null },
    searchText: { type: String, default: '' },
    createdBy: { type: String, required: true },
  },
  { ...options, collection: 'companies' },
)

export const ContactSchema = new Schema<ContactDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    email: { type: String, default: null },
    phone: { type: String, default: null },
    phoneKey: { type: String, default: null },
    jobTitle: { type: String, default: null },
    companyId: { type: Schema.Types.ObjectId, default: null },
    notes: { type: String, default: null },
    searchText: { type: String, default: '' },
    createdBy: { type: String, required: true },
  },
  { ...options, collection: 'contacts' },
)

CompanySchema.index({ crmId: 1, nameKey: 1 })
ContactSchema.index({ crmId: 1, email: 1 })
ContactSchema.index({ crmId: 1, phoneKey: 1 })
ContactSchema.index({ crmId: 1, companyId: 1 })
CompanySchema.plugin(crmScopedPlugin)
ContactSchema.plugin(crmScopedPlugin)
