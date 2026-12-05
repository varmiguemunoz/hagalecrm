import { describe, expect, it } from 'vitest'
import { describeEvent } from '@/modules/activities/lib/describe-event'
import { activitiesMessages } from '@/modules/activities/messages'

type Key = keyof (typeof activitiesMessages)['es']

const t = (key: Key, values: Record<string, string | number> = {}) =>
  Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), activitiesMessages.es[key])
const nameOf = (userId: string) => (userId === 'pedro' ? 'Pedro Ríos' : userId)

describe('describeEvent', () => {
  it('tells where a lead came from', () => {
    expect(describeEvent({ event: 'lead_created', data: { origin: 'webhook' } }, t, nameOf)).toBe('Creó el lead (formulario).')
  })

  it('names both stages of a move', () => {
    const data = { fromStage: 'Nuevo', toStage: 'Contactado', category: 'contacted' }
    expect(describeEvent({ event: 'stage_changed', data }, t, nameOf)).toBe('Lo movió de Nuevo a Contactado.')
  })

  it('names the new owner, or says it was removed', () => {
    expect(describeEvent({ event: 'owner_changed', data: { fromOwnerId: null, toOwnerId: 'pedro' } }, t, nameOf)).toBe(
      'Lo asignó a Pedro Ríos.',
    )
    expect(describeEvent({ event: 'owner_changed', data: { fromOwnerId: 'pedro', toOwnerId: null } }, t, nameOf)).toBe(
      'Le quitó el responsable.',
    )
  })

  it('translates the discard reason', () => {
    expect(describeEvent({ event: 'lead_discarded', data: { category: 'unreachable', reason: null } }, t, nameOf)).toBe(
      'Lo descartó: no contesta.',
    )
  })
})
