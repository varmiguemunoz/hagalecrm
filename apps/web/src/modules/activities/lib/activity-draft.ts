import type { CreateActivity, ManualActivityType } from '@hagalecrm/shared'
import type { Draft } from '@/modules/activities/types/activities.types'

function tomorrowAtNine() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(9, 0, 0, 0)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T09:00`
}

export const emptyDraft = (assigneeId: string): Draft => ({ body: '', title: '', dueAt: tomorrowAtNine(), assigneeId })

export function toActivity(type: ManualActivityType, draft: Draft): CreateActivity | null {
  if (type !== 'task') return draft.body.trim() ? { type, title: null, body: draft.body.trim() } : null
  if (!draft.title.trim() || !draft.dueAt) return null
  return {
    type,
    title: draft.title.trim(),
    body: draft.body.trim() || null,
    dueAt: new Date(draft.dueAt).toISOString(),
    assigneeId: draft.assigneeId || null,
  }
}
