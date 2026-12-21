import { describe, expect, it } from 'vitest'
import { personName } from '@/modules/activities/lib/person-name'

describe('person name', () => {
  const people = [
    { userId: 'ana', name: 'Ana Ruiz', email: 'ana@example.com', source: 'direct' as const, hasPhone: false },
    { userId: 'luis', name: null, email: 'luis@example.com', source: 'direct' as const, hasPhone: false },
  ]

  it('uses the name, then the email, then the fallback', () => {
    expect(personName(people, 'ana', 'Alguien')).toBe('Ana Ruiz')
    expect(personName(people, 'luis', 'Alguien')).toBe('luis@example.com')
    expect(personName(people, 'stranger', 'Alguien')).toBe('Alguien')
  })
})
