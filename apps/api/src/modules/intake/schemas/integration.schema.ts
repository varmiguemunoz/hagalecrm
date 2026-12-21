import { Schema, type Types } from 'mongoose'

const INTEGRATION_MODEL = 'Integration'

interface IntegrationDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  kind: 'webhook'
  keyHash: string
  keyPrefix: string
  rotatedAt: Date
  lastReceivedAt: Date | null
  defaultOwnerId: string | null
  defaultSource: string | null
  defaultCampaign: string | null
}

const IntegrationSchema = new Schema<IntegrationDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ['webhook'], required: true },
    keyHash: { type: String, required: true },
    keyPrefix: { type: String, required: true },
    rotatedAt: { type: Date, required: true },
    lastReceivedAt: { type: Date, default: null },
    defaultOwnerId: { type: String, default: null },
    defaultSource: { type: String, default: null },
    defaultCampaign: { type: String, default: null },
  },
  { collection: 'integrations', versionKey: false },
)

IntegrationSchema.index({ crmId: 1, kind: 1 }, { unique: true })
IntegrationSchema.index({ keyHash: 1 }, { unique: true })

export { INTEGRATION_MODEL, type IntegrationDocument, IntegrationSchema }
