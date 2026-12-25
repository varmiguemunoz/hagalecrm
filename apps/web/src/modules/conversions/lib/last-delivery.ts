import type { DeliveryFields, LastDelivery } from '@/modules/conversions/types/conversions.types'

export function lastDelivery({ lastSentAt, lastError, lastErrorAt }: DeliveryFields): LastDelivery {
  const isSentAfterError = Boolean(lastSentAt && lastErrorAt && Date.parse(lastSentAt) > Date.parse(lastErrorAt))
  if (lastError && !isSentAfterError) return { kind: 'failed', message: lastError, at: lastErrorAt }
  if (lastSentAt) return { kind: 'sent', at: lastSentAt }
  return { kind: 'none' }
}
