import { Inject, Injectable } from '@nestjs/common'
import { ACTIVITY_REPOSITORY, type ActivityRepository, SYSTEM_ACTOR } from '@/modules/activities'
import type { LeadIntake } from '@/modules/intake/ports/lead-intake'
import { CreateLead, CRM_PEOPLE, type CrmPeople, type LeadFields, type LeadOrigin, LEAD_TIMELINE, type LeadTimeline } from '@/modules/leads'

@Injectable()
export class CreateLeadIntake implements LeadIntake {
  constructor(
    private readonly createLead: CreateLead,
    @Inject(LEAD_TIMELINE) private readonly timeline: LeadTimeline,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
    @Inject(ACTIVITY_REPOSITORY) private readonly activities: ActivityRepository,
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

  async members(crmId: string) {
    const people = await this.people.list(crmId)
    return people.map(({ userId, email }) => ({ userId, email }))
  }

  async addNote(crmId: string, leadId: string, text: string) {
    await this.activities.create({
      crmId,
      leadId,
      type: 'note',
      event: null,
      title: null,
      body: text,
      data: {},
      dueAt: null,
      assigneeId: null,
      completedAt: null,
      actorId: SYSTEM_ACTOR,
    })
  }
}
