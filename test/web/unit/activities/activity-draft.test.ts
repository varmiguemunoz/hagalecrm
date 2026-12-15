import { describe, expect, it } from 'vitest'
import type { Activity } from '@hagalecrm/shared'
import { draftFromTask, emptyDraft, toActivity, toTaskChanges, wasEdited } from '@/modules/activities/lib/activity-draft'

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

describe('editing a task', () => {
  it('fills the form with the saved task and turns it back into changes', () => {
    const task = { title: 'Confirmar cita', body: null, dueAt: '2026-12-09T14:30:00.000Z', assigneeId: 'luis' }
    const draft = draftFromTask(task as Activity)

    expect(draft).toMatchObject({ title: 'Confirmar cita', body: '', assigneeId: 'luis' })
    expect(toTaskChanges(draft)).toEqual({ title: 'Confirmar cita', body: null, dueAt: '2026-12-09T14:30:00.000Z', assigneeId: 'luis' })
    expect(toTaskChanges({ ...draft, title: '' })).toBeNull()
  })

  it('marks only notes, calls and comments changed after they were written', () => {
    const note = { type: 'note', createdAt: '2026-12-09T10:00:00.000Z', updatedAt: '2026-12-09T11:00:00.000Z' } as Activity

    expect(wasEdited(note)).toBe(true)
    expect(wasEdited({ ...note, updatedAt: note.createdAt })).toBe(false)
    expect(wasEdited({ ...note, type: 'task' })).toBe(false)
  })
})
