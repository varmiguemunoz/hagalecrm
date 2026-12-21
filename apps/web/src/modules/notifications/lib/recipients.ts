import type { CrmPerson } from '@hagalecrm/shared'
import type { Recipients } from '@/modules/notifications/types/notifications.types'

export function toggleRecipient(recipients: string[], userId: string) {
  return recipients.includes(userId) ? recipients.filter((id) => id !== userId) : [...recipients, userId]
}

export function agencyPeopleOf(people: CrmPerson[]) {
  return people.filter((person) => person.source === 'agency')
}

export function crmTeamOf(people: CrmPerson[]) {
  return people.filter((person) => person.source === 'direct')
}

export function chosenAgencyPeople(recipients: Recipients, people: CrmPerson[]): Recipients {
  if (recipients === null) return null
  const agencyIds = new Set(agencyPeopleOf(people).map((person) => person.userId))
  const chosen = recipients.filter((userId) => agencyIds.has(userId))
  return chosen.length > 0 ? chosen : null
}

export function isMissingPeople(recipients: Recipients) {
  return recipients !== null && recipients.length === 0
}
