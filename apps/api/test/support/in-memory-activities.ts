import type { Activity, ActivityChanges, NewActivity } from '@/modules/activities/domain/activity'
import type { ActivityDirectory } from '@/modules/activities/domain/activity-directory'
import type { ActivityRepository, TaskQuery, TimelinePage } from '@/modules/activities/domain/activity.repository'
import type { TaskNotice, TaskNotifier } from '@/modules/activities/domain/task-notifier'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryActivityRepository implements ActivityRepository {
  activities: Activity[] = []

  async create(activity: NewActivity) {
    const created = { ...activity, id: fakeObjectId(), createdAt: new Date(), updatedAt: new Date() }
    this.activities.push(created)
    return created
  }

  async findById(crmId: string, activityId: string) {
    return this.activities.find((activity) => activity.crmId === crmId && activity.id === activityId) ?? null
  }

  async update(crmId: string, activityId: string, changes: ActivityChanges) {
    const activity = await this.findById(crmId, activityId)
    if (!activity) throw new Error('Activity not found')
    Object.assign(activity, changes, { updatedAt: new Date() })
    return { ...activity }
  }

  async delete(crmId: string, activityId: string) {
    this.activities = this.activities.filter((activity) => !(activity.crmId === crmId && activity.id === activityId))
  }

  async timeline(crmId: string, leadIds: string[] | 'all', { limit }: TimelinePage) {
    const isIncluded = (leadId: string) => leadIds === 'all' || leadIds.includes(leadId)
    const items = this.activities.filter((activity) => activity.crmId === crmId && isIncluded(activity.leadId)).reverse()
    return { items: items.slice(0, limit), nextCursor: null }
  }

  async tasks(crmId: string, { assigneeId, status }: TaskQuery) {
    const items = this.activities.filter(
      (activity) =>
        activity.crmId === crmId &&
        activity.type === 'task' &&
        (assigneeId === undefined || activity.assigneeId === assigneeId) &&
        (status === 'pending') === (activity.completedAt === null),
    )
    return { items, total: items.length }
  }

  async dueTasks(crmId: string, until: Date) {
    return this.activities.filter(
      (activity) =>
        activity.crmId === crmId &&
        activity.type === 'task' &&
        activity.completedAt === null &&
        activity.dueAt !== null &&
        activity.dueAt <= until,
    )
  }

  async markDueNotified() {}
}

export class RecordingTaskNotifier implements TaskNotifier {
  readonly notices: TaskNotice[] = []

  async taskAssigned(notice: TaskNotice) {
    this.notices.push(notice)
  }
}

export class FakeActivityDirectory implements ActivityDirectory {
  constructor(
    private readonly leadIds: string[],
    private readonly members: Record<string, string>,
  ) {}

  async leadExists(_crmId: string, leadId: string) {
    return this.leadIds.includes(leadId)
  }

  async leadNames(_crmId: string, leadIds: string[]) {
    return new Map(leadIds.map((id) => [id, `Lead ${id}`]))
  }

  async memberIds() {
    return Object.keys(this.members)
  }

  async userNames(userIds: string[]) {
    return new Map(userIds.flatMap((id) => (this.members[id] ? [[id, this.members[id]] as const] : [])))
  }
}
