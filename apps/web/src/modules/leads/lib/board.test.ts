import type { BoardColumn, Lead, Stage } from '@hagalecrm/shared'
import { describe, expect, it } from 'vitest'
import { leadOf, moveBetweenColumns, stageOf } from '@/modules/leads/lib/board'

const stage = (id: string, category: Stage['category']): Stage => ({ id, name: id, order: 1, category })
const lead = { id: 'lead_1', name: 'Valentina', stageId: 'new', status: 'open', valueCents: null } as Lead
const columns: BoardColumn[] = [
  { stageId: 'new', total: 3, leads: [lead] },
  { stageId: 'won', total: 0, leads: [] },
]

describe('moveBetweenColumns', () => {
  it('moves the card to the top of the target column and updates both counts', () => {
    const [from, to] = moveBetweenColumns(columns, { lead, stage: stage('won', 'won'), stageId: 'won', valueCents: 90_000 })

    expect(from).toMatchObject({ total: 2, leads: [] })
    expect(to?.total).toBe(1)
    expect(to?.leads[0]).toMatchObject({ id: 'lead_1', stageId: 'won', status: 'won', valueCents: 90_000 })
  })
})

describe('drag data', () => {
  it('reads the lead or the stage that is being dragged', () => {
    const won = stage('won', 'won')

    expect(leadOf({ current: { lead } })).toBe(lead)
    expect(stageOf({ current: { stage: won } })).toBe(won)
    expect(leadOf(undefined)).toBeUndefined()
  })
})
