interface EncryptedSecret {
  iv: string
  tag: string
  data: string
}

interface MetaConversionsConnection {
  pixelId: string
  encryptedToken: EncryptedSecret
  tokenHint: string
  testEventCode: string | null
}

interface MetaConversionsSettings extends MetaConversionsConnection {
  crmId: string
  lastSentAt: Date | null
  lastError: string | null
  lastErrorAt: Date | null
}

type MetaConversionStatus = 'sent' | 'skipped' | 'failed'

interface MetaConversionRecord {
  crmId: string
  leadId: string
  status: MetaConversionStatus
  error: string | null
  at: Date
}

interface MetaUserData {
  em?: string[]
  ph?: string[]
  fn?: string[]
  ln?: string[]
  ct?: string[]
  external_id: string[]
  fbc?: string
  fbp?: string
}

interface MetaEvent {
  event_name: 'Purchase'
  event_time: number
  event_id: string
  action_source: 'system_generated'
  user_data: MetaUserData
  custom_data: { value: number; currency: string; lead_event_source: string }
}

interface MetaPayload {
  data: MetaEvent[]
  test_event_code?: string
}

type MetaSendResult = { ok: true } | { ok: false; error: string }

export type {
  EncryptedSecret,
  MetaConversionRecord,
  MetaConversionStatus,
  MetaConversionsConnection,
  MetaConversionsSettings,
  MetaEvent,
  MetaPayload,
  MetaSendResult,
  MetaUserData,
}
