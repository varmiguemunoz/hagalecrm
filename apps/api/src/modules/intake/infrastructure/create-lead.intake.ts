import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { CreateLead } from '@/modules/leads/application/create-lead'
import type { LeadFields, LeadOrigin } from '@/modules/leads/domain/lead'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'
import { SYSTEM_ACTOR } from '@/modules/activities/domain/activity'

export class CreateLeadIntake implements LeadIntake {
  constructor(
    private readonly createLead: CreateLead,
    private readonly timeline: LeadTimeline,
  ) {}

  async findDuplicateId(crmId: string, fields: LeadFields) {
    const existing = await this.createLead.findDuplicate(crmId, fields)
    return existing?.id ?? null
  }

  async create(crmId: string, actorId: string, origin: LeadOrigin, fields: LeadFields) {
    const lead = await this.createLead.execute({ crmId, actorId, origin, fields })
    return lead.id
  }

  async noteDuplicate(crmId: string, leadId: string, origin: LeadOrigin, fields: LeadFields) {
    const data = { origin, source: fields.source, campaign: fields.campaign }
    await this.timeline.record({ crmId, leadId, actorId: SYSTEM_ACTOR, event: 'duplicate_received', data })
  }
}
