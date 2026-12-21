import { ConflictError, ForbiddenError, InvalidError } from '@/core/errors/domain-error'
import { unknownAssignee } from '@/modules/activities/errors/activity.errors'
import type { Activity, ActivityChanges, TaskViewer } from '@/modules/activities/types/activity.types'

function assertAssigneeIsMember(assigneeId: string | null | undefined, memberIds: string[]) {
  if (!assigneeId || memberIds.includes(assigneeId)) return
  throw unknownAssignee()
}

function assertNotEvent(activity: Activity) {
  if (activity.type === 'event') throw new ConflictError('Automatic events cannot be changed')
}

function isAuthor(activity: Activity, actorId: string) {
  return activity.actorId === actorId
}

function notAuthor() {
  return new ForbiddenError('Only the author can change this activity', { reason: 'not_author' })
}

function assertCanChange(activity: Activity, actorId: string, changes: ActivityChanges) {
  assertNotEvent(activity)
  const { completedAt, ...edits } = changes
  const isTask = activity.type === 'task'

  if ('completedAt' in changes && !isTask) throw new InvalidError('Only tasks can be completed')
  if (('dueAt' in edits || 'assigneeId' in edits) && !isTask) throw new InvalidError('Only tasks have a due date and an assignee')
  if (Object.keys(edits).length > 0 && !isAuthor(activity, actorId)) throw notAuthor()
  if (completedAt !== undefined && !isAuthor(activity, actorId) && activity.assigneeId !== actorId) throw notAuthor()
}

function assertCanDelete(activity: Activity, actorId: string) {
  assertNotEvent(activity)
  if (!isAuthor(activity, actorId)) throw notAuthor()
}

function assertCanSeeTasksOf(viewer: TaskViewer, assigneeId: string | null | undefined) {
  if (viewer.canSeeAll || assigneeId === viewer.userId) return
  throw new ForbiddenError('Only admins can see the tasks of others', { reason: 'not_allowed' })
}

export { assertAssigneeIsMember, assertCanChange, assertCanDelete, assertCanSeeTasksOf }
