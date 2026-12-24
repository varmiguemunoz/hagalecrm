import { describe, expect, it } from 'vitest'
import { Lead } from '@/modules/leads/entities/lead.entity'
import type { Stage } from '@/modules/pipelines'
import { leadFields } from '@test/support/in-memory-leads'

const CRM = 'crm_1'
const NOW = new Date('2026-12-04T15:00:00Z')

const stages: Stage[] = [
  { id: 'new', crmId: CRM, name: 'Nuevo', order: 1, category: 'new' },
  { id: 'won', crmId: CRM, name: 'Ganado', order: 2, category: 'won' },
]

function openLead() {
  const newLead = Lead.createNew({ crmId: CRM, actorId: 'sam', origin: 'manual', stage: stages[0] ?? null, fields: leadFields(), now: NOW })
  return new Lead({ ...newLead, id: 'lead_1', createdAt: NOW, updatedAt: NOW })
}

describe('Lead', () => {
  it('normalizes only the contact data that changes', () => {
    const lead = openLead()

    expect(lead.edit({ phone: '(300) 999-0000' }, 'marta')).toEqual({ phone: '3009990000' })
    expect(lead).toMatchObject({ phone: '3009990000', email: 'valentina@example.com', updatedBy: 'marta' })
  })

  it('wins when it moves to a won stage and tells where it came from', () => {
    const lead = openLead()

    expect(lead.moveTo('won', stages, 'marta', NOW)).toEqual({ fromStageId: 'new', fromStage: stages[0], toStage: stages[1] })
    expect(lead).toMatchObject({ stageId: 'won', status: 'won', milestones: { wonAt: NOW }, updatedBy: 'marta' })
  })

  it('does not change when a move is refused', () => {
    const lead = openLead()

    expect(() => lead.moveTo('elsewhere', stages, 'marta', NOW)).toThrow('The stage does not belong to this CRM')
    expect(lead).toMatchObject({ stageId: 'new', status: 'open', updatedBy: 'sam' })
  })

  it('refuses to move while it is discarded, before looking at the stage', () => {
    const lead = openLead()
    lead.discardAs('spam', null, 'marta', NOW)

    expect(() => lead.moveTo('elsewhere', stages, 'marta', NOW)).toThrow('Restore the lead before moving it')
  })

  it('goes back to the status of its stage when restored, or to open when the stage is gone', () => {
    const lead = openLead()
    lead.moveTo('won', stages, 'marta', NOW)
    lead.discardAs('duplicate', 'Twice', 'marta', NOW)

    lead.restore(stages, 'marta')
    expect(lead).toMatchObject({ status: 'won', discard: null })
    lead.restore([], 'marta')
    expect(lead.status).toBe('open')
  })
})
