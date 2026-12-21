import type { WebhookIntegration as WebhookIntegrationResponse } from '@hagalecrm/shared'
import type { WebhookIntegration, WebhookSettings } from '@/modules/intake/types/integration.types'

const EMPTY_WEBHOOK_SETTINGS: WebhookSettings = { defaultOwnerId: null, defaultSource: null, defaultCampaign: null }

const isoOrNull = (date: Date | null | undefined) => date?.toISOString() ?? null

function toWebhookResponse(integration: WebhookIntegration | null): WebhookIntegrationResponse {
  return {
    isConfigured: integration !== null,
    settings: integration?.settings ?? EMPTY_WEBHOOK_SETTINGS,
    keyPrefix: integration?.keyPrefix ?? null,
    rotatedAt: isoOrNull(integration?.rotatedAt),
    lastReceivedAt: isoOrNull(integration?.lastReceivedAt),
  }
}

export { toWebhookResponse }
