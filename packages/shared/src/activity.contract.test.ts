import { describe, expect, it } from 'vitest'
import { createActivitySchema } from './activity.contract.js'

describe('createActivitySchema', () => {
  it('accepts a note with text and turns an empty title into null', () => {
    const note = createActivitySchema.parse({ type: 'note', title: '  ', body: 'Pidió precios por WhatsApp' })

    expect(note).toEqual({ type: 'note', title: null, body: 'Pidió precios por WhatsApp' })
  })

  it('needs a title and a due date for a task', () => {
    expect(
      createActivitySchema.safeParse({ type: 'task', title: '', body: null, dueAt: '2026-12-05T15:00:00.000Z', assigneeId: null }).success,
    ).toBe(false)
    expect(createActivitySchema.safeParse({ type: 'task', title: 'Llamar', body: null, assigneeId: null }).success).toBe(false)
  })

  it('rejects automatic events', () => {
    expect(createActivitySchema.safeParse({ type: 'event', body: 'x', title: null }).success).toBe(false)
  })
})
