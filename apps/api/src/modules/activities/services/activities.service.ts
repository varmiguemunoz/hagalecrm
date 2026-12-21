import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { activityNotFound, leadNotFound } from '@/modules/activities/errors/activity.errors'
import { assertAssigneeIsMember, assertCanChange, assertCanDelete } from '@/modules/activities/helpers/activity-rules.helper'
import { ActivityRepository } from '@/modules/activities/repositories/activity.repository'
import { ActivityDirectoryService } from '@/modules/activities/services/activity-directory.service'
import { TaskNotifierService } from '@/modules/activities/services/task-notifier.service'
import type {
  Activity,
  ActivityChanges,
  ActivityEdits,
  LogActivityCommand,
  NewActivity,
  TimelinePage,
  UpdateActivityCommand,
} from '@/modules/activities/types/activity.types'

function toNewActivity({ crmId, leadId, actorId, input }: LogActivityCommand): NewActivity {
  const isTask = input.type === 'task'
  return {
    crmId,
    leadId,
    type: input.type,
    event: null,
    title: input.title,
    body: input.body,
    data: {},
    dueAt: isTask ? input.dueAt : null,
    assigneeId: isTask ? input.assigneeId : null,
    completedAt: null,
    actorId,
  }
}

function toChanges(activity: Activity, { completed, ...edits }: ActivityEdits, now: Date): ActivityChanges {
  if (completed === undefined) return edits
  return { ...edits, completedAt: completed ? (activity.completedAt ?? now) : null }
}

@Injectable()
class ActivitiesService {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectoryService,
    private readonly notifier: TaskNotifierService,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async log(command: LogActivityCommand) {
    return this.unitOfWork.run(async () => {
      const { crmId, leadId, actorId, input } = command
      if (!(await this.directory.leadExists(crmId, leadId))) throw leadNotFound()
      if (input.type === 'task') assertAssigneeIsMember(input.assigneeId, await this.directory.memberIds(crmId))

      const activity = await this.activities.create(toNewActivity(command))
      if (input.type === 'task' && input.assigneeId) {
        await this.notifier.taskAssigned({ crmId, leadId, title: input.title, assigneeId: input.assigneeId, actorId })
      }
      return activity
    })
  }

  async update({ crmId, activityId, actorId, edits }: UpdateActivityCommand) {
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

  async delete(crmId: string, activityId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const activity = await this.activities.findById(crmId, activityId)
      if (!activity) throw activityNotFound()

      assertCanDelete(activity, actorId)
      await this.activities.delete(crmId, activityId)
    })
  }

  async describe(crmId: string, activity: Activity) {
    const [view] = await this.directory.withNames(crmId, [activity], false)
    if (!view) throw activityNotFound()
    return view
  }

  async listForLead(crmId: string, leadId: string, page: TimelinePage) {
    if (!(await this.directory.leadExists(crmId, leadId))) throw leadNotFound()

    const { items, nextCursor } = await this.activities.timeline(crmId, [leadId], page)
    return { items: await this.directory.withNames(crmId, items, false), nextCursor }
  }

  async listRecent(crmId: string, page: TimelinePage) {
    const { items, nextCursor } = await this.activities.timeline(crmId, 'all', page)
    return { items: await this.directory.withNames(crmId, items, true), nextCursor }
  }
}

export { ActivitiesService }
