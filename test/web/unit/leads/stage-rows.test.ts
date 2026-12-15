import { describe, expect, it } from 'vitest'
import { moveRow, stageProblemOf, toStageDraft } from '@/modules/leads/lib/stage-rows'
import type { StageRow } from '@/modules/leads/types/leads.types'

const row = (key: string, category: StageRow['category'] = 'in_progress'): StageRow => ({ key, id: key, name: key, category })

describe('stage rows', () => {
  it('moves a stage to the position of another', () => {
    const rows = [row('a', 'new'), row('b'), row('c'), row('d', 'won')]

    expect(moveRow(rows, 'a', 'c').map((item) => item.key)).toEqual(['b', 'c', 'a', 'd'])
    expect(moveRow(rows, 'd', 'b').map((item) => item.key)).toEqual(['a', 'd', 'b', 'c'])
    expect(moveRow(rows, 'a', 'missing')).toBe(rows)
  })

  it('finds empty, repeated and closed first stages', () => {
    expect(stageProblemOf([row('a', 'new'), { ...row('b'), name: ' ' }])).toBe('emptyStageName')
    expect(stageProblemOf([row('a', 'new'), { ...row('b'), name: 'A ' }])).toBe('duplicateStageName')
    expect(stageProblemOf([row('a', 'won'), row('b')])).toBe('firstStageClosed')
    expect(stageProblemOf([row('a', 'new'), row('b')])).toBeNull()
  })

  it('sends new stages without an id', () => {
    expect(toStageDraft({ key: 'tmp', name: ' Cita ', category: 'in_progress' })).toEqual({ name: 'Cita', category: 'in_progress' })
  })
})
