import type { LeadEvent } from '@/modules/activities/domain/activity'

export const LEAD_TIMELINE = Symbol('LeadTimeline')

export interface LeadTimelineEntry {
  crmId: string
  leadId: string
  actorId: string
  event: LeadEvent
  data: Record<string, string | null>
}

export interface LeadTimeline {
  record(entry: LeadTimelineEntry): Promise<void>
}
