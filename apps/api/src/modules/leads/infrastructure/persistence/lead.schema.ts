import { Schema, type Types } from 'mongoose'
import type { DiscardCategory, LeadCurrency, LeadOrigin, LeadStatus } from '@/modules/leads/domain/lead'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const LEAD_MODEL = 'Lead'

export interface LeadDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  name: string
  company: string | null
  phone: string | null
  phoneKey: string | null
  email: string | null
  city: string | null
  source: string | null
  campaign: string | null
  origin: LeadOrigin
  valueCents: number | null
  currency: LeadCurrency
  ownerId: string | null
  contactId: Types.ObjectId | null
  companyId: Types.ObjectId | null
  stageId: Types.ObjectId | null
  status: LeadStatus
  attributes: Map<string, string> | Record<string, string>
  searchText: string
  milestones: { firstContactedAt: Date | null; qualifiedAt: Date | null; wonAt: Date | null; lostAt: Date | null }
  discard: { category: DiscardCategory; reason: string | null; discardedAt: Date } | null
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
  deletedBy: string | null
}

const MilestonesSchema = new Schema(
  {
    firstContactedAt: { type: Date, default: null },
    qualifiedAt: { type: Date, default: null },
    wonAt: { type: Date, default: null },
    lostAt: { type: Date, default: null },
  },
  { _id: false },
)

const DiscardSchema = new Schema({ category: String, reason: String, discardedAt: Date }, { _id: false })

export const LeadSchema = new Schema<LeadDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    company: { type: String, default: null },
    phone: { type: String, default: null },
    phoneKey: { type: String, default: null },
    email: { type: String, default: null },
    city: { type: String, default: null },
    source: { type: String, default: null },
    campaign: { type: String, default: null },
    origin: { type: String, enum: ['manual', 'webhook', 'api', 'csv'], required: true },
    valueCents: { type: Number, default: null },
    currency: { type: String, enum: ['USD', 'COP', 'MXN'], default: 'USD' },
    ownerId: { type: String, default: null },
    contactId: { type: Schema.Types.ObjectId, default: null },
    companyId: { type: Schema.Types.ObjectId, default: null },
    stageId: { type: Schema.Types.ObjectId, default: null },
    status: { type: String, enum: ['open', 'won', 'lost', 'discarded'], required: true },
    attributes: { type: Map, of: String, default: {} },
    searchText: { type: String, default: '' },
    milestones: { type: MilestonesSchema, default: () => ({}) },
    discard: { type: DiscardSchema, default: null },
    createdBy: { type: String, required: true },
    updatedBy: { type: String, required: true },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: String, default: null },
  },
  { collection: 'leads', versionKey: false, timestamps: true },
)

LeadSchema.index({ crmId: 1, deletedAt: 1, createdAt: -1 })
LeadSchema.index({ crmId: 1, stageId: 1 })
LeadSchema.index({ crmId: 1, ownerId: 1 })
LeadSchema.index({ crmId: 1, status: 1 })
LeadSchema.index({ crmId: 1, contactId: 1 }, { partialFilterExpression: { contactId: { $type: 'objectId' } } })
LeadSchema.index({ crmId: 1, companyId: 1 }, { partialFilterExpression: { companyId: { $type: 'objectId' } } })
LeadSchema.index({ crmId: 1, email: 1 })
LeadSchema.index({ crmId: 1, phoneKey: 1 })
LeadSchema.plugin(crmScopedPlugin)
