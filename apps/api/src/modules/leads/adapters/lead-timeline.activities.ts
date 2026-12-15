import { Inject, Injectable } from '@nestjs/common'
import { newEventActivity, ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities'
import type { LeadTimeline, LeadTimelineEntry } from '@/modules/leads/ports/lead-timeline'

@Injectable()
export class ActivityLeadTimeline implements LeadTimeline {
  constructor(@Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository) {}

  async record({ crmId, leadId, actorId, event, data }: LeadTimelineEntry) {
    await this.activities.create(newEventActivity(crmId, leadId, actorId, event, data))
  }
}
