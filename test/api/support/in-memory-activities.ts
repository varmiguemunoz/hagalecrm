import type { TaskNotice } from '@/modules/activities/events/task.events'
import { ActivityRepository } from '@/modules/activities/repositories/activity.repository'
import { ActivityDirectoryService } from '@/modules/activities/services/activity-directory.service'
import { TaskNotifierService } from '@/modules/activities/services/task-notifier.service'
import type { Activity, ActivityChanges, NewActivity, TaskQuery, TimelinePage } from '@/modules/activities/types/activity.types'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryActivityRepository extends ActivityRepository {
  activities: Activity[] = []

  constructor() {
    super(null as never)
  }

  override async create(activity: NewActivity) {
    const created = { ...activity, id: fakeObjectId(), createdAt: new Date(), updatedAt: new Date() }
    this.activities.push(created)
    return created
  }

  override async findById(crmId: string, activityId: string) {
    return this.activities.find((activity) => activity.crmId === crmId && activity.id === activityId) ?? null
  }

  override async update(crmId: string, activityId: string, changes: ActivityChanges) {
    const activity = await this.findById(crmId, activityId)
    if (!activity) throw new Error('Activity not found')
    Object.assign(activity, changes, { updatedAt: new Date() })
    return { ...activity }
  }

  override async delete(crmId: string, activityId: string) {
    this.activities = this.activities.filter((activity) => !(activity.crmId === crmId && activity.id === activityId))
  }

  override async deleteAllOfLead(crmId: string, leadId: string) {
    this.activities = this.activities.filter((activity) => !(activity.crmId === crmId && activity.leadId === leadId))
  }

  override async timeline(crmId: string, leadIds: string[] | 'all', { limit }: TimelinePage) {
    const isIncluded = (leadId: string) => leadIds === 'all' || leadIds.includes(leadId)
    const items = this.activities.filter((activity) => activity.crmId === crmId && isIncluded(activity.leadId)).reverse()
    return { items: items.slice(0, limit), nextCursor: null }
  }

  override async tasks(crmId: string, { assigneeId, status }: TaskQuery) {
    const items = this.activities.filter(
      (activity) =>
        activity.crmId === crmId &&
        activity.type === 'task' &&
        (assigneeId === undefined || activity.assigneeId === assigneeId) &&
        (status === 'pending') === (activity.completedAt === null),
    )
    return { items, total: items.length }
  }

  override async dueTasks(crmId: string, until: Date) {
    return this.activities.filter(
      (activity) =>
        activity.crmId === crmId &&
        activity.type === 'task' &&
        activity.completedAt === null &&
        activity.dueAt !== null &&
        activity.dueAt <= until,
    )
  }

  override async markDueNotified() {}
}

export class RecordingTaskNotifier extends TaskNotifierService {
  readonly notices: TaskNotice[] = []

  constructor() {
    super(null as never)
  }

  override async taskAssigned(notice: TaskNotice) {
    this.notices.push(notice)
  }
}

export class FakeActivityDirectory extends ActivityDirectoryService {
  constructor(
    private readonly leadIds: string[],
    private readonly members: Record<string, string>,
  ) {
    super(null as never, null as never, null as never)
  }

  override async leadExists(_crmId: string, leadId: string) {
    return this.leadIds.includes(leadId)
  }

  override async leadNames(_crmId: string, leadIds: string[]) {
    return new Map(leadIds.map((id) => [id, `Lead ${id}`]))
  }

  override async memberIds() {
    return Object.keys(this.members)
  }

  override async userNames(userIds: string[]) {
    return new Map(userIds.flatMap((id) => (this.members[id] ? [[id, this.members[id]] as const] : [])))
  }
}
