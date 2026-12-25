import { Schema, type Types } from 'mongoose'
import { crmScopedPlugin } from '@/core/database/crm-scoped.plugin'
import type { EncryptedSecret } from '@/modules/conversions/types/meta-conversions.types'

const META_CONVERSIONS_SETTINGS_MODEL = 'MetaConversionsSettings'

interface MetaConversionsSettingsDocument {
  _id: Types.ObjectId
  crmId: Types.ObjectId
  pixelId: string
  encryptedToken: EncryptedSecret
  tokenHint: string
  testEventCode: string | null
  lastSentAt: Date | null
  lastError: string | null
  lastErrorAt: Date | null
}

const EncryptedSecretSchema = new Schema({ iv: String, tag: String, data: String }, { _id: false })

const MetaConversionsSettingsSchema = new Schema<MetaConversionsSettingsDocument>(
  {
    crmId: { type: Schema.Types.ObjectId, required: true },
    pixelId: { type: String, required: true },
    encryptedToken: { type: EncryptedSecretSchema, required: true },
    tokenHint: { type: String, required: true },
    testEventCode: { type: String, default: null },
    lastSentAt: { type: Date, default: null },
    lastError: { type: String, default: null },
    lastErrorAt: { type: Date, default: null },
  },
  { collection: 'meta_conversions_settings', versionKey: false },
)

MetaConversionsSettingsSchema.index({ crmId: 1 }, { unique: true })
MetaConversionsSettingsSchema.plugin(crmScopedPlugin)

export { META_CONVERSIONS_SETTINGS_MODEL, type MetaConversionsSettingsDocument, MetaConversionsSettingsSchema }
