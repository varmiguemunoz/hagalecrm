import type { Activity } from '@/modules/activities/domain/activity'
import type { ActivityDirectory } from '@/modules/activities/ports/activity-directory'

export interface ActivityView extends Activity {
  leadName: string | null
  actorName: string | null
  assigneeName: string | null
}

export async function withNames(directory: ActivityDirectory, crmId: string, activities: Activity[], includeLeads: boolean) {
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
