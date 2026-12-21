import type { ActivityData, LeadEvent, NewActivity } from '@/modules/activities/types/activity.types'

const SYSTEM_ACTOR = 'system'

function newEventActivity(crmId: string, leadId: string, actorId: string, event: LeadEvent, data: ActivityData): NewActivity {
  return { crmId, leadId, type: 'event', event, title: null, body: null, data, dueAt: null, assigneeId: null, completedAt: null, actorId }
}

export { newEventActivity, SYSTEM_ACTOR }
