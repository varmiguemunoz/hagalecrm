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

export const INTEGRATION_REPOSITORY = Symbol('IntegrationRepository')

export interface IntegrationRepository {
  findByCrm(crmId: string): Promise<WebhookIntegration | null>
  findByKeyHash(keyHash: string): Promise<WebhookIntegration | null>
  saveKey(crmId: string, key: { keyHash: string; keyPrefix: string; rotatedAt: Date }): Promise<WebhookIntegration>
  markReceived(crmId: string, receivedAt: Date): Promise<void>
  saveSettings(crmId: string, settings: WebhookSettings): Promise<WebhookIntegration | null>
}
