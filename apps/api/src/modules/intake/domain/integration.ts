export interface WebhookIntegration {
  id: string
  crmId: string
  keyHash: string
  keyPrefix: string
  rotatedAt: Date
  lastReceivedAt: Date | null
}

export const INTEGRATION_REPOSITORY = Symbol('IntegrationRepository')

export interface IntegrationRepository {
  findByCrm(crmId: string): Promise<WebhookIntegration | null>
  findByKeyHash(keyHash: string): Promise<WebhookIntegration | null>
  saveKey(crmId: string, key: { keyHash: string; keyPrefix: string; rotatedAt: Date }): Promise<WebhookIntegration>
  markReceived(crmId: string, receivedAt: Date): Promise<void>
}
