import type { IntakeEventPage, WebhookIntegration } from '@hagalecrm/shared'

export const sampleIntakeEvents: IntakeEventPage = {
  items: [
    {
      id: '665f1a2b3c4d5e6f7a8b9b03',
      status: 'error',
      leadId: null,
      error: 'missing_contact',
      payload: '{"nombre":"Carlos","tratamiento":"Blanqueamiento"}',
      receivedAt: '2026-12-04T19:12:00.000Z',
    },
    {
      id: '665f1a2b3c4d5e6f7a8b9b02',
      status: 'duplicate',
      leadId: '665f1a2b3c4d5e6f7a8b9e01',
      error: null,
      payload: '{"name":"Valentina R.","phone":"+57 300 123 4567","utm_source":"Instagram"}',
      receivedAt: '2026-12-04T15:40:00.000Z',
    },
    {
      id: '665f1a2b3c4d5e6f7a8b9b01',
      status: 'created',
      leadId: '665f1a2b3c4d5e6f7a8b9e01',
      error: null,
      payload: '{"nombre":"Valentina Rojas","telefono":"3001234567","tratamiento":"Ortodoncia invisible"}',
      receivedAt: '2026-12-02T15:00:00.000Z',
    },
  ],
  page: 1,
  pageSize: 25,
  total: 3,
}

export const sampleWebhook: WebhookIntegration = {
  isConfigured: true,
  keyPrefix: 'hk_3f9a2c',
  rotatedAt: '2026-12-01T15:00:00.000Z',
  lastReceivedAt: '2026-12-04T19:42:00.000Z',
  settings: { defaultOwnerId: null, defaultSource: 'dForms', defaultCampaign: null },
}
