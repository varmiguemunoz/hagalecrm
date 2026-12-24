import { describe, expect, it } from 'vitest'
import { knownAssignee } from '@/modules/activities/lib/assignee'

const people = [{ userId: 'ana', name: 'Ana', email: 'ana@example.com', source: 'direct' as const, hasPhone: false }]

describe('knownAssignee', () => {
  it('keeps people of the CRM and leaves anyone else unassigned', () => {
    expect(knownAssignee(people, 'ana')).toBe('ana')
    expect(knownAssignee(people, 'tom')).toBe('')
    expect(knownAssignee([], 'ana')).toBe('')
  })
})
