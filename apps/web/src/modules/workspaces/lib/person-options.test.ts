import { describe, expect, it } from 'vitest'
import { personOptions } from '@/modules/workspaces/lib/person-options'

describe('person options', () => {
  it('labels each person with their name, then their email, then their id', () => {
    const people = [
      { userId: 'ana', name: 'Ana Ruiz', email: 'ana@example.com' },
      { userId: 'luis', name: null, email: 'luis@example.com' },
      { userId: 'sam', name: null, email: null },
    ]

    expect(personOptions(people)).toEqual([
      { value: 'ana', label: 'Ana Ruiz' },
      { value: 'luis', label: 'luis@example.com' },
      { value: 'sam', label: 'sam' },
    ])
  })
})
