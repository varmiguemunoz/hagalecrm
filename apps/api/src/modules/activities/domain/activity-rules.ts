import { DomainError } from '@/core/errors/domain-error'
import type { Activity, ActivityChanges } from '@/modules/activities/domain/activity'

export interface TaskViewer {
  userId: string
  canSeeAll: boolean
}

export function activityNotFound() {
  return new DomainError('NOT_FOUND', 'Activity not found')
}

export function assertAssigneeIsMember(assigneeId: string | null | undefined, memberIds: string[]) {
  if (!assigneeId || memberIds.includes(assigneeId)) return
  throw new DomainError('INVALID', 'Tasks can only be assigned to users of this CRM', { reason: 'unknown_assignee' })
}

function assertNotEvent(activity: Activity) {
  if (activity.type === 'event') throw new DomainError('CONFLICT', 'Automatic events cannot be changed')
}

function isAuthor(activity: Activity, actorId: string) {
  return activity.actorId === actorId
}

function notAuthor() {
  return new DomainError('FORBIDDEN', 'Only the author can change this activity', { reason: 'not_author' })
}

export function assertCanChange(activity: Activity, actorId: string, changes: ActivityChanges) {
  assertNotEvent(activity)
  const { completedAt, ...edits } = changes
  const isTask = activity.type === 'task'

  if ('completedAt' in changes && !isTask) throw new DomainError('INVALID', 'Only tasks can be completed')
  if (('dueAt' in edits || 'assigneeId' in edits) && !isTask) throw new DomainError('INVALID', 'Only tasks have a due date and an assignee')
  if (Object.keys(edits).length > 0 && !isAuthor(activity, actorId)) throw notAuthor()
  if (completedAt !== undefined && !isAuthor(activity, actorId) && activity.assigneeId !== actorId) throw notAuthor()
}

export function assertCanDelete(activity: Activity, actorId: string) {
  assertNotEvent(activity)
  if (!isAuthor(activity, actorId)) throw notAuthor()
}

export function assertCanSeeTasksOf(viewer: TaskViewer, assigneeId: string | null | undefined) {
  if (viewer.canSeeAll || assigneeId === viewer.userId) return
  throw new DomainError('FORBIDDEN', 'Only admins can see the tasks of others', { reason: 'not_allowed' })
}

export function leadNotFound() {
  return new DomainError('NOT_FOUND', 'Lead not found')
}
