import type { WebhookIntegration, WebhookSettings } from '@/modules/intake/domain/integration'

export const INTEGRATION_REPOSITORY = Symbol('IntegrationRepository')

export interface IntegrationRepository {
  findByCrm(crmId: string): Promise<WebhookIntegration | null>
  findByKeyHash(keyHash: string): Promise<WebhookIntegration | null>
  saveKey(crmId: string, key: { keyHash: string; keyPrefix: string; rotatedAt: Date }): Promise<WebhookIntegration>
  markReceived(crmId: string, receivedAt: Date): Promise<void>
  saveSettings(crmId: string, settings: WebhookSettings): Promise<WebhookIntegration | null>
}
