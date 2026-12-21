import { describe, expect, it } from 'vitest'
import { agencyPeopleOf, chosenAgencyPeople, crmTeamOf, isMissingPeople, toggleRecipient } from '@/modules/notifications/lib/recipients'

const people = [
  { userId: 'marta', name: 'Marta', email: null, source: 'direct' as const, hasPhone: false },
  { userId: 'ana', name: 'Ana', email: null, source: 'agency' as const, hasPhone: false },
  { userId: 'amy', name: 'Amy', email: null, source: 'agency' as const, hasPhone: false },
]

describe('notice recipients', () => {
  it('adds a person who is not chosen and removes one who is', () => {
    expect(toggleRecipient(['ana'], 'luis')).toEqual(['ana', 'luis'])
    expect(toggleRecipient(['ana', 'luis'], 'ana')).toEqual(['luis'])
  })

  it('asks for people only when the choice is custom and empty', () => {
    expect(isMissingPeople(null)).toBe(false)
    expect(isMissingPeople([])).toBe(true)
    expect(isMissingPeople(['ana'])).toBe(false)
  })

  it('offers only the agency people for new leads, since the CRM team always gets them', () => {
    expect(agencyPeopleOf(people).map((person) => person.userId)).toEqual(['ana', 'amy'])
  })

  it('lists the CRM team apart, since they always get new leads', () => {
    expect(crmTeamOf(people).map((person) => person.userId)).toEqual(['marta'])
  })

  it('keeps only the agency people of a saved new-lead choice', () => {
    expect(chosenAgencyPeople(['marta', 'amy'], people)).toEqual(['amy'])
    expect(chosenAgencyPeople(['marta'], people)).toBeNull()
    expect(chosenAgencyPeople(null, people)).toBeNull()
  })
})
