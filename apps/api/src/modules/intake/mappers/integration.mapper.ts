import type { IntegrationDocument } from '@/modules/intake/schemas/integration.schema'
import type { WebhookIntegration } from '@/modules/intake/types/integration.types'

function toIntegration(document: IntegrationDocument): WebhookIntegration {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    keyHash: document.keyHash,
    keyPrefix: document.keyPrefix,
    rotatedAt: document.rotatedAt,
    lastReceivedAt: document.lastReceivedAt ?? null,
    settings: {
      defaultOwnerId: document.defaultOwnerId ?? null,
      defaultSource: document.defaultSource ?? null,
      defaultCampaign: document.defaultCampaign ?? null,
    },
  }
}

export { toIntegration }
