import type { CrmPerson } from '@hagalecrm/shared'

export function knownAssignee(people: CrmPerson[], assigneeId: string) {
  return people.some((person) => person.userId === assigneeId) ? assigneeId : ''
}
