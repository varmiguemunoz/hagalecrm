interface WebhookSettings {
  defaultOwnerId: string | null
}

interface WebhookIntegration {
  id: string
  crmId: string
  keyHash: string
  keyPrefix: string
  rotatedAt: Date
  lastReceivedAt: Date | null
  settings: WebhookSettings
}

interface WebhookKeyChange {
  keyHash: string
  keyPrefix: string
  rotatedAt: Date
}

export type { WebhookIntegration, WebhookKeyChange, WebhookSettings }
