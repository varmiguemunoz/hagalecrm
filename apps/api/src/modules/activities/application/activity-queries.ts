import type { Activity } from '@/modules/activities/domain/activity'
import type { ActivityDirectory } from '@/modules/activities/domain/activity-directory'
import { activityNotFound, leadNotFound } from '@/modules/activities/domain/activity-rules'
import type { ActivityRepository, TaskQuery, TimelinePage } from '@/modules/activities/domain/activity.repository'

export interface ActivityView extends Activity {
  leadName: string | null
  actorName: string | null
  assigneeName: string | null
}

async function withNames(directory: ActivityDirectory, crmId: string, activities: Activity[], includeLeads: boolean) {
  const userIds = activities.flatMap((activity) => [activity.actorId, activity.assigneeId]).filter((id) => id !== null)
  const leadIds = includeLeads ? activities.map((activity) => activity.leadId) : []
  const [users, leads] = await Promise.all([
    directory.userNames([...new Set(userIds)]),
    leadIds.length ? directory.leadNames(crmId, [...new Set(leadIds)]) : new Map<string, string>(),
  ])

  return activities.map((activity): ActivityView => ({
    ...activity,
    leadName: leads.get(activity.leadId) ?? null,
    actorName: users.get(activity.actorId) ?? null,
    assigneeName: activity.assigneeId ? (users.get(activity.assigneeId) ?? null) : null,
  }))
}

export class DescribeActivity {
  constructor(private readonly directory: ActivityDirectory) {}

  async execute(crmId: string, activity: Activity) {
    const [view] = await withNames(this.directory, crmId, [activity], false)
    if (!view) throw activityNotFound()
    return view
  }
}

export class ListLeadActivities {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, leadId: string, page: TimelinePage) {
    if (!(await this.directory.leadExists(crmId, leadId))) throw leadNotFound()

    const { items, nextCursor } = await this.activities.timeline(crmId, [leadId], page)
    return { items: await withNames(this.directory, crmId, items, false), nextCursor }
  }
}

export class ListActivitiesOfLeads {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, leadIds: string[], page: TimelinePage) {
    const existing = [...(await this.directory.leadNames(crmId, leadIds)).keys()]
    if (existing.length === 0) return { items: [], nextCursor: null }

    const { items, nextCursor } = await this.activities.timeline(crmId, existing, page)
    return { items: await withNames(this.directory, crmId, items, true), nextCursor }
  }
}

export class ListRecentActivity {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, page: TimelinePage) {
    const { items, nextCursor } = await this.activities.timeline(crmId, 'all', page)
    return { items: await withNames(this.directory, crmId, items, true), nextCursor }
  }
}

export class ListMyTasks {
  constructor(
    private readonly activities: ActivityRepository,
    private readonly directory: ActivityDirectory,
  ) {}

  async execute(crmId: string, query: TaskQuery) {
    const { items, total } = await this.activities.tasks(crmId, query)
    return { items: await withNames(this.directory, crmId, items, true), total }
  }
}
