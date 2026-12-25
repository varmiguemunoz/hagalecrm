import type { MetaConversionsStatus } from '@hagalecrm/shared'
import type { MetaConversionsSettings } from '@/modules/conversions/types/meta-conversions.types'

interface ConnectionState {
  isAvailable: boolean
  settings: MetaConversionsSettings | null
}

function toStatusResponse({ isAvailable, settings }: ConnectionState): MetaConversionsStatus {
  return {
    isAvailable,
    isConnected: settings !== null,
    pixelId: settings?.pixelId ?? null,
    tokenHint: settings?.tokenHint ?? null,
    testEventCode: settings?.testEventCode ?? null,
    lastSentAt: settings?.lastSentAt?.toISOString() ?? null,
    lastError: settings?.lastError ?? null,
    lastErrorAt: settings?.lastErrorAt?.toISOString() ?? null,
  }
}

export { toStatusResponse }
