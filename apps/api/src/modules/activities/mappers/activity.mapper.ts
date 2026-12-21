import type { ActivityDocument } from '@/modules/activities/schemas/activity.schema'
import type { Activity } from '@/modules/activities/types/activity.types'

function dataOf(data: ActivityDocument['data']) {
  return data instanceof Map ? Object.fromEntries(data) : { ...data }
}

function toActivity(document: ActivityDocument): Activity {
  return {
    id: document._id.toString(),
    crmId: document.crmId.toString(),
    leadId: document.leadId.toString(),
    type: document.type,
    event: document.event ?? null,
    title: document.title ?? null,
    body: document.body ?? null,
    data: dataOf(document.data ?? {}),
    dueAt: document.dueAt ?? null,
    assigneeId: document.assigneeId ?? null,
    completedAt: document.completedAt ?? null,
    actorId: document.actorId,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}

export { toActivity }
