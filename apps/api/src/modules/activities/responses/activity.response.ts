import type { Activity as ActivityResponse } from '@hagalecrm/shared'
import type { ActivityView } from '@/modules/activities/types/activity.types'

const isoOrNull = (date: Date | null) => date?.toISOString() ?? null

function toActivityResponse(activity: ActivityView): ActivityResponse {
  return {
    id: activity.id,
    crmId: activity.crmId,
    leadId: activity.leadId,
    leadName: activity.leadName,
    type: activity.type,
    event: activity.event,
    title: activity.title,
    body: activity.body,
    data: activity.data,
    dueAt: isoOrNull(activity.dueAt),
    assigneeId: activity.assigneeId,
    assigneeName: activity.assigneeName,
    completedAt: isoOrNull(activity.completedAt),
    actorId: activity.actorId,
    actorName: activity.actorName,
    createdAt: activity.createdAt.toISOString(),
    updatedAt: activity.updatedAt.toISOString(),
  }
}

export { toActivityResponse }
