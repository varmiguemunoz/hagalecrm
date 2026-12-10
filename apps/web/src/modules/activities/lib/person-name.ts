import type { CrmPerson } from '@hagalecrm/shared'

export function personName(people: CrmPerson[], userId: string, fallback: string) {
  const person = people.find((candidate) => candidate.userId === userId)
  return person?.name ?? person?.email ?? fallback
}
