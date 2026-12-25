import type { MetaConversionsSettingsDocument } from '@/modules/conversions/schemas/meta-conversions-settings.schema'
import type { MetaConversionsSettings } from '@/modules/conversions/types/meta-conversions.types'

function toMetaConversionsSettings(document: MetaConversionsSettingsDocument): MetaConversionsSettings {
  const { iv, tag, data } = document.encryptedToken
  return {
    crmId: document.crmId.toString(),
    pixelId: document.pixelId,
    encryptedToken: { iv, tag, data },
    tokenHint: document.tokenHint,
    testEventCode: document.testEventCode,
    lastSentAt: document.lastSentAt,
    lastError: document.lastError,
    lastErrorAt: document.lastErrorAt,
  }
}

export { toMetaConversionsSettings }
