import { Inject, Injectable } from '@nestjs/common'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities'
import { type Lead, LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads'
import type { LeadDetailsReader } from '@/modules/notifications/ports/lead-details'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'

const RECENT_ACTIVITIES = 20

@Injectable()
export class RepositoryLeadDetails implements LeadDetailsReader {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
  ) {}

  async find(crmId: string, leadId: string) {
    const lead = await this.leads.findById(crmId, leadId)
    if (!lead) return null

    const [ownerName, message] = await Promise.all([this.ownerNameOf(lead), this.firstNoteOf(crmId, leadId)])
    const { name, phone, email, company, city, source, campaign, valueCents, currency, attributes } = lead
    return { name, phone, email, company, city, source, campaign, valueCents, currency, attributes, ownerName, message }
  }

  private async ownerNameOf(lead: Lead) {
    if (!lead.ownerId) return null
    return this.directory.userName(lead.ownerId)
  }

  private async firstNoteOf(crmId: string, leadId: string) {
    const { items } = await this.activities.timeline(crmId, [leadId], { limit: RECENT_ACTIVITIES })
    const notes = items.filter((activity) => activity.type === 'note' && activity.body)
    return notes.at(-1)?.body ?? null
  }
}
