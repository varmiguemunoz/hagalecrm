import { newEventActivity } from '@/modules/activities/domain/activity'
import type { ActivityRepository } from '@/modules/activities/domain/activity.repository'
import type { LeadTimeline, LeadTimelineEntry } from '@/modules/leads/domain/lead-timeline'

export class ActivityLeadTimeline implements LeadTimeline {
  constructor(private readonly activities: ActivityRepository) {}

  async record({ crmId, leadId, actorId, event, data }: LeadTimelineEntry) {
    await this.activities.create(newEventActivity(crmId, leadId, actorId, event, data))
  }
}
