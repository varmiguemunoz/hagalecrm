export interface WebhookSettings {
  defaultOwnerId: string | null
  defaultSource: string | null
  defaultCampaign: string | null
}

export const EMPTY_WEBHOOK_SETTINGS: WebhookSettings = { defaultOwnerId: null, defaultSource: null, defaultCampaign: null }

export interface WebhookIntegration {
  id: string
  crmId: string
  keyHash: string
  keyPrefix: string
  rotatedAt: Date
  lastReceivedAt: Date | null
  settings: WebhookSettings
}
