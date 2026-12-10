import type { Recipients } from '@/modules/notifications/types/notifications.types'

export function toggleRecipient(recipients: string[], userId: string) {
  return recipients.includes(userId) ? recipients.filter((id) => id !== userId) : [...recipients, userId]
}

export function isMissingPeople(recipients: Recipients) {
  return recipients !== null && recipients.length === 0
}
