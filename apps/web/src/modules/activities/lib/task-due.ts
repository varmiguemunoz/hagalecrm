import type { Activity } from '@hagalecrm/shared'

export function isOverdue(task: Activity, now = new Date()) {
  return task.completedAt === null && task.dueAt !== null && new Date(task.dueAt) < now
}
