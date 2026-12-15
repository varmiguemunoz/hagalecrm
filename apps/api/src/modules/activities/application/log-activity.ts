import { Inject, Injectable } from '@nestjs/common'
import type { LoggedActivityType, NewActivity } from '@/modules/activities/domain/activity'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { assertAssigneeIsMember, leadNotFound } from '@/modules/activities/domain/activity-rules'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/ports/activity.repository'
import { TASK_NOTIFIER, type TaskNotifier } from '@/modules/activities/ports/task-notifier'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'

export type ActivityInput =
  | { type: LoggedActivityType; title: string | null; body: string }
  | { type: 'task'; title: string; body: string | null; dueAt: Date; assigneeId: string | null }

export interface LogActivityCommand {
  crmId: string
  leadId: string
  actorId: string
  input: ActivityInput
}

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

@Injectable()
export class LogActivity {
  constructor(
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(ACTIVITY_DIRECTORY) private readonly directory: ActivityDirectory,
    @Inject(TASK_NOTIFIER) private readonly notifier: TaskNotifier,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(command: LogActivityCommand) {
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
}
