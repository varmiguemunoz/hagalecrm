import { describe, expect, it } from 'vitest'
import { emptyDraft, toActivity } from '@/modules/activities/lib/activity-draft'

describe('activity draft', () => {
  it('starts a task for tomorrow at nine for the chosen person', () => {
    const draft = emptyDraft('luis')

    expect(draft).toMatchObject({ body: '', title: '', assigneeId: 'luis' })
    expect(draft.dueAt.endsWith('T09:00')).toBe(true)
  })

  it('turns a note with text into an activity and skips an empty one', () => {
    const draft = { body: '  Llamó a las 3  ', title: '', dueAt: '', assigneeId: '' }

    expect(toActivity('note', draft)).toEqual({ type: 'note', title: null, body: 'Llamó a las 3' })
    expect(toActivity('note', { ...draft, body: '   ' })).toBeNull()
  })

  it('needs a title and a due date for a task', () => {
    const draft = { body: '', title: 'Confirmar cita', dueAt: '2026-12-09T09:00', assigneeId: '' }

    expect(toActivity('task', draft)).toMatchObject({ type: 'task', title: 'Confirmar cita', body: null, assigneeId: null })
    expect(toActivity('task', { ...draft, title: ' ' })).toBeNull()
  })
})
