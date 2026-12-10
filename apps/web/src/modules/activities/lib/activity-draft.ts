import type { Activity, CreateActivity, CreateTask, ManualActivityType, UpdateActivity } from '@hagalecrm/shared'
import type { Draft } from '@/modules/activities/types/activities.types'

const pad = (value: number) => String(value).padStart(2, '0')

export function toDateTimeInput(date: Date) {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function tomorrowAtNine() {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  date.setHours(9, 0, 0, 0)
  return toDateTimeInput(date)
}

export const emptyDraft = (assigneeId: string): Draft => ({ body: '', title: '', dueAt: tomorrowAtNine(), assigneeId })

export function draftFromTask(task: Activity): Draft {
  return {
    title: task.title ?? '',
    body: task.body ?? '',
    dueAt: task.dueAt ? toDateTimeInput(new Date(task.dueAt)) : tomorrowAtNine(),
    assigneeId: task.assigneeId ?? '',
  }
}

export function toTask(draft: Draft): CreateTask | null {
  if (!draft.title.trim() || !draft.dueAt) return null
  return {
    type: 'task',
    title: draft.title.trim(),
    body: draft.body.trim() || null,
    dueAt: new Date(draft.dueAt).toISOString(),
    assigneeId: draft.assigneeId || null,
  }
}

export function toActivity(type: ManualActivityType, draft: Draft): CreateActivity | null {
  if (type === 'task') return toTask(draft)
  return draft.body.trim() ? { type, title: null, body: draft.body.trim() } : null
}

export function toTaskChanges(draft: Draft): UpdateActivity | null {
  const task = toTask(draft)
  if (!task) return null
  return { title: task.title, body: task.body, dueAt: task.dueAt, assigneeId: task.assigneeId }
}

export function wasEdited(activity: Activity) {
  const isText = activity.type !== 'task' && activity.type !== 'event'
  return isText && new Date(activity.updatedAt).getTime() - new Date(activity.createdAt).getTime() > 1000
}
