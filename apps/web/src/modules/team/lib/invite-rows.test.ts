import { describe, expect, it } from 'vitest'
import { outcomeOf, outcomesByEmail, rowsLeftToSend } from '@/modules/team/lib/invite-rows'

describe('invite rows', () => {
  const outcomes = outcomesByEmail([
    { email: 'amy@example.com', outcome: 'sent' },
    { email: 'bo@example.com', outcome: 'already_member' },
    { email: 'cy@example.com', outcome: 'failed' },
  ])

  it('keeps only the rows that were not sent', () => {
    const rows = [
      { email: 'Amy@example.com ', role: 'seller' as const },
      { email: 'bo@example.com', role: 'admin' as const },
      { email: 'cy@example.com', role: 'seller' as const },
    ]

    expect(rowsLeftToSend(rows, outcomes).map((row) => row.email)).toEqual(['bo@example.com', 'cy@example.com'])
  })

  it('finds the outcome of a row whatever its case', () => {
    expect(outcomeOf(outcomes, ' CY@example.com')).toBe('failed')
    expect(outcomeOf(outcomes, 'new@example.com')).toBeUndefined()
  })
})
