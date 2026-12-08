import type { Activity, ActivityChanges } from '@/modules/activities/domain/activity'
import type { ActivityDirectory } from '@/modules/activities/domain/activity-directory'
import {
  type ActivityActor,
  activityNotFound,
  assertAssigneeIsMember,
  assertCanChange,
  assertCanDelete,
} from '@/modules/activities/domain/activity-rules'
import type { ActivityRepository } from '@/modules/activities/domain/activity.repository'
import type { TaskNotifier } from '@/modules/activities/domain/task-notifier'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export interface ActivityEdits {
  title?: string | null
  body?: string | null
  dueAt?: Date
  assigneeId?: string | null
  completed?: boolean
}

export interface UpdateActivityCommand {
  crmId: string
  activityId: string
  actor: ActivityActor
  edits: ActivityEdits
}

function toChanges(activity: Activity, { completed, ...edits }: ActivityEdits, now: Date): ActivityChanges {
  if (completed === undefined) return edits
  return { ...edits, completedAt: completed ? (activity.completedAt ?? now) : null }
}

export class UpdateActivity {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectory,
    private readonly notifier: TaskNotifier,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, activityId, actor, edits }: UpdateActivityCommand) {
    return this.unitOfWork.run(async () => {
      const activity = await this.activities.findById(crmId, activityId)
      if (!activity) throw activityNotFound()

      const changes = toChanges(activity, edits, new Date())
      assertCanChange(activity, actor, changes)
      if ('assigneeId' in changes) assertAssigneeIsMember(changes.assigneeId, await this.directory.memberIds(crmId))

      const updated = await this.activities.update(crmId, activityId, changes)
      if (updated.assigneeId && updated.assigneeId !== activity.assigneeId) {
        const notice = { crmId, leadId: updated.leadId, title: updated.title ?? '', assigneeId: updated.assigneeId, actorId: actor.userId }
        await this.notifier.taskAssigned(notice)
      }
      return updated
    })
  }
}

export class DeleteActivity {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, activityId: string, actor: ActivityActor) {
    return this.unitOfWork.run(async () => {
      const activity = await this.activities.findById(crmId, activityId)
      if (!activity) throw activityNotFound()

      assertCanDelete(activity, actor)
      await this.activities.delete(crmId, activityId)
    })
  }
}
