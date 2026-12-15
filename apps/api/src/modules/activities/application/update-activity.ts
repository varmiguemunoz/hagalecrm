import { Inject, Injectable } from '@nestjs/common'
import type { Activity, ActivityChanges } from '@/modules/activities/domain/activity'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { activityNotFound, assertAssigneeIsMember, assertCanChange } from '@/modules/activities/domain/activity-rules'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/ports/activity.repository'
import { TASK_NOTIFIER, type TaskNotifier } from '@/modules/activities/ports/task-notifier'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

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
  actorId: string
  edits: ActivityEdits
}

function toChanges(activity: Activity, { completed, ...edits }: ActivityEdits, now: Date): ActivityChanges {
  if (completed === undefined) return edits
  return { ...edits, completedAt: completed ? (activity.completedAt ?? now) : null }
}

@Injectable()
export class UpdateActivity {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory,
    @Inject(TASK_NOTIFIER) private readonly notifier: TaskNotifier,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute({ crmId, activityId, actorId, edits }: UpdateActivityCommand) {
    return this.unitOfWork.run(async () => {
      const activity = await this.activities.findById(crmId, activityId)
      if (!activity) throw activityNotFound()

      const changes = toChanges(activity, edits, new Date())
      assertCanChange(activity, actorId, changes)
      if ('assigneeId' in changes) assertAssigneeIsMember(changes.assigneeId, await this.directory.memberIds(crmId))

      const updated = await this.activities.update(crmId, activityId, changes)
      if (updated.assigneeId && updated.assigneeId !== activity.assigneeId) {
        const notice = { crmId, leadId: updated.leadId, title: updated.title ?? '', assigneeId: updated.assigneeId, actorId }
        await this.notifier.taskAssigned(notice)
      }
      return updated
    })
  }
}
