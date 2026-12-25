import { Schema, type Types } from 'mongoose'
import type { AdClick, LeadCurrency, LeadDiscard, LeadMilestones, LeadOrigin, LeadStatus } from '@/modules/leads/types/lead.types'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'

const LEAD_MODEL = 'Lead'

interface LeadDocument {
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
  stageId: Types.ObjectId | null
  status: LeadStatus
  attributes: Map<string, string> | Record<string, string>
  adClick: AdClick | null
  searchText: string
  milestones: LeadMilestones
  discard: LeadDiscard | null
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

const AdClickSchema = new Schema({ fbc: { type: String, default: null }, fbp: { type: String, default: null } }, { _id: false })

const LeadSchema = new Schema<LeadDocument>(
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
    stageId: { type: Schema.Types.ObjectId, default: null },
    status: { type: String, enum: ['open', 'won', 'lost', 'discarded'], required: true },
    attributes: { type: Map, of: String, default: {} },
    adClick: { type: AdClickSchema, default: null },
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
LeadSchema.index({ crmId: 1, status: 1, 'milestones.wonAt': 1 })
LeadSchema.index({ crmId: 1, email: 1 })
LeadSchema.index({ crmId: 1, phoneKey: 1 })
LeadSchema.plugin(crmScopedPlugin)

export { LEAD_MODEL, type LeadDocument, LeadSchema }
