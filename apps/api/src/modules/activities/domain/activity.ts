export type ActivityType = 'note' | 'comment' | 'call' | 'meeting' | 'task' | 'event'
export type LoggedActivityType = Exclude<ActivityType, 'task' | 'event'>
export type LeadEvent = 'lead_created' | 'stage_changed' | 'owner_changed' | 'lead_discarded' | 'lead_restored' | 'duplicate_received'
export type ActivityData = Record<string, string | null>

export interface Activity {
  id: string
  crmId: string
  leadId: string
  type: ActivityType
  event: LeadEvent | null
  title: string | null
  body: string | null
  data: ActivityData
  dueAt: Date | null
  assigneeId: string | null
  completedAt: Date | null
  actorId: string
  createdAt: Date
  updatedAt: Date
}

export type NewActivity = Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>

export type ActivityChanges = Partial<Pick<Activity, 'title' | 'body' | 'dueAt' | 'assigneeId' | 'completedAt'>>

export const SYSTEM_ACTOR = 'system'

export function newEventActivity(crmId: string, leadId: string, actorId: string, event: LeadEvent, data: ActivityData): NewActivity {
  return { crmId, leadId, type: 'event', event, title: null, body: null, data, dueAt: null, assigneeId: null, completedAt: null, actorId }
}
