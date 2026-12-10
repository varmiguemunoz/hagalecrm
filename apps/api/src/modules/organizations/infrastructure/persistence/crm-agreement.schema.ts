import { Schema, type Types } from 'mongoose'
import type { Currency } from '@/modules/organizations/domain/crm-agreement'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'

export const CRM_AGREEMENT_MODEL = 'CrmAgreement'

export interface CrmAgreementDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  guaranteedLeadsPerMonth: number
  estimatedLeadsMin: number | null
  estimatedLeadsMax: number | null
  adSpendCents: number
  monthlyPriceCents: number
  currency: Currency
  startsOn: string
  billingDay: number
  addOns: { name: string; priceCents: number }[]
  updatedAt: Date
}

const AddOnSchema = new Schema({ name: { type: String, required: true }, priceCents: { type: Number, required: true } }, { _id: false })

export const CrmAgreementSchema = new Schema<CrmAgreementDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    guaranteedLeadsPerMonth: { type: Number, required: true },
    estimatedLeadsMin: { type: Number, default: null },
    estimatedLeadsMax: { type: Number, default: null },
    adSpendCents: { type: Number, required: true },
    monthlyPriceCents: { type: Number, required: true },
    currency: { type: String, enum: ['USD', 'COP', 'MXN'], required: true },
    startsOn: { type: String, required: true },
    billingDay: { type: Number, required: true },
    addOns: { type: [AddOnSchema], default: [] },
    updatedAt: { type: Date, required: true },
  },
  { collection: 'crm_agreements', versionKey: false },
)

CrmAgreementSchema.index({ crmId: 1 }, { unique: true })
CrmAgreementSchema.plugin(crmScopedPlugin)
