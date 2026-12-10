import type { CrmPerson } from '@hagalecrm/shared'
import type { SelectOption } from '@/modules/core/types/form.types'

export function personOptions(people: CrmPerson[]): SelectOption[] {
  return people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId }))
}
