import { DomainError } from '@/shared/domain/domain-error'
import type { Activity, ActivityChanges } from './activity'

export interface ActivityActor {
  userId: string
  canManageAll: boolean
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

function isAuthorOrManager(activity: Activity, actor: ActivityActor) {
  return actor.canManageAll || activity.actorId === actor.userId
}

function notAuthor() {
  return new DomainError('FORBIDDEN', 'Only the author or an admin can change this activity', { reason: 'not_author' })
}

export function assertCanChange(activity: Activity, actor: ActivityActor, changes: ActivityChanges) {
  assertNotEvent(activity)
  const { completedAt, ...edits } = changes
  const isTask = activity.type === 'task'

  if ('completedAt' in changes && !isTask) throw new DomainError('INVALID', 'Only tasks can be completed')
  if (('dueAt' in edits || 'assigneeId' in edits) && !isTask) throw new DomainError('INVALID', 'Only tasks have a due date and an assignee')
  if (Object.keys(edits).length > 0 && !isAuthorOrManager(activity, actor)) throw notAuthor()
  if (completedAt !== undefined && !isAuthorOrManager(activity, actor) && activity.assigneeId !== actor.userId) throw notAuthor()
}

export function assertCanDelete(activity: Activity, actor: ActivityActor) {
  assertNotEvent(activity)
  if (!isAuthorOrManager(activity, actor)) throw notAuthor()
}

export function leadNotFound() {
  return new DomainError('NOT_FOUND', 'Lead not found')
}
