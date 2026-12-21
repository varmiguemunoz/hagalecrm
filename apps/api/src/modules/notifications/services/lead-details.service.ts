import { Injectable } from '@nestjs/common'
import { ActivityRepository } from '@/modules/activities'
import { type Lead, LeadRepository } from '@/modules/leads'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'

const RECENT_ACTIVITIES = 20

@Injectable()
class LeadDetailsService {
  constructor(
    private readonly leads: LeadRepository,
    private readonly activities: ActivityRepository,
    private readonly directory: NotificationDirectoryService,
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

export { LeadDetailsService }
