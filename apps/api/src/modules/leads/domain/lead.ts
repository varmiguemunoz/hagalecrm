export type LeadOrigin = 'manual' | 'webhook' | 'api' | 'csv'
export type LeadStatus = 'open' | 'won' | 'lost' | 'discarded'
export type DiscardCategory = 'invalid' | 'duplicate' | 'spam' | 'not_interested' | 'unreachable' | 'other'
export type LeadCurrency = 'USD' | 'COP' | 'MXN'

export interface LeadFields {
  name: string
  company: string | null
  phone: string | null
  email: string | null
  city: string | null
  source: string | null
  campaign: string | null
  valueCents: number | null
  currency: LeadCurrency
  ownerId: string | null
  attributes: Record<string, string>
}

export interface LeadMilestones {
  firstContactedAt: Date | null
  qualifiedAt: Date | null
  wonAt: Date | null
  lostAt: Date | null
}

export interface LeadDiscard {
  category: DiscardCategory
  reason: string | null
  discardedAt: Date
}

export interface Lead extends LeadFields {
  id: string
  crmId: string
  origin: LeadOrigin
  stageId: string | null
  status: LeadStatus
  milestones: LeadMilestones
  discard: LeadDiscard | null
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
}

export type NewLead = Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>

export type LeadChanges = Partial<Omit<Lead, 'id' | 'crmId' | 'createdAt' | 'updatedAt' | 'createdBy'>> & { updatedBy: string }

export const EMPTY_MILESTONES: LeadMilestones = { firstContactedAt: null, qualifiedAt: null, wonAt: null, lostAt: null }

const PHONE_KEY_LENGTH = 10
const MIN_PHONE_DIGITS = 7

export function normalizePhone(phone: string | null) {
  if (!phone) return null
  const hasPlus = phone.trim().startsWith('+')
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 0) return null
  return hasPlus ? `+${digits}` : digits
}

export function phoneKeyOf(phone: string | null) {
  const digits = phone?.replace(/\D/g, '') ?? ''
  if (digits.length < MIN_PHONE_DIGITS) return null
  return digits.slice(-PHONE_KEY_LENGTH)
}

export function normalizeLeadEmail(email: string | null) {
  const trimmed = email?.trim().toLowerCase()
  return trimmed ? trimmed : null
}

export function normalizeLeadFields<Fields extends Partial<LeadFields>>(fields: Fields): Fields {
  const normalized = { ...fields }
  if ('phone' in fields) normalized.phone = normalizePhone(fields.phone ?? null)
  if ('email' in fields) normalized.email = normalizeLeadEmail(fields.email ?? null)
  return normalized
}

export interface DuplicateQuery {
  email: string | null
  phoneKey: string | null
  excludeLeadId?: string
}
