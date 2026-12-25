import type { Stage } from '@/modules/pipelines'

type LeadOrigin = 'manual' | 'webhook' | 'api' | 'csv'
type LeadStatus = 'open' | 'won' | 'lost' | 'discarded'
type DiscardCategory = 'invalid' | 'duplicate' | 'spam' | 'not_interested' | 'unreachable' | 'other'
type LeadCurrency = 'USD' | 'COP' | 'MXN'

interface AdClick {
  fbc: string | null
  fbp: string | null
}

interface LeadFields {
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
  adClick?: AdClick | null
}

interface LeadMilestones {
  firstContactedAt: Date | null
  qualifiedAt: Date | null
  wonAt: Date | null
  lostAt: Date | null
}

interface LeadDiscard {
  category: DiscardCategory
  reason: string | null
  discardedAt: Date
}

interface StageMove {
  fromStageId: string | null
  fromStage: Stage | null
  toStage: Stage
}

export type { AdClick, DiscardCategory, LeadCurrency, LeadDiscard, LeadFields, LeadMilestones, LeadOrigin, LeadStatus, StageMove }
