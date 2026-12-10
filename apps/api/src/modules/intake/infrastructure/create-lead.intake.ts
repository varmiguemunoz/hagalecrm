import type { ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { SYSTEM_ACTOR } from '@/modules/activities/domain/activity'
import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { CreateLead } from '@/modules/leads/application/create-lead'
import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import type { LeadFields, LeadOrigin } from '@/modules/leads/domain/lead'
import type { LeadTimeline } from '@/modules/leads/domain/lead-timeline'

export interface LeadIntakePorts {
  createLead: CreateLead
  timeline: LeadTimeline
  people: CrmPeople
  activities: ActivityRepository
}

export class CreateLeadIntake implements LeadIntake {
  constructor(private readonly ports: LeadIntakePorts) {}

  async findDuplicateId(crmId: string, fields: LeadFields) {
    const existing = await this.ports.createLead.findDuplicate(crmId, fields)
    return existing?.id ?? null
  }

  async create(crmId: string, actorId: string, origin: LeadOrigin, fields: LeadFields) {
    const lead = await this.ports.createLead.execute({ crmId, actorId, origin, fields })
    return lead.id
  }

  async noteDuplicate(crmId: string, leadId: string, origin: LeadOrigin, fields: LeadFields) {
    const data = { origin, source: fields.source, campaign: fields.campaign }
    await this.ports.timeline.record({ crmId, leadId, actorId: SYSTEM_ACTOR, event: 'duplicate_received', data })
  }

  async members(crmId: string) {
    const people = await this.ports.people.list(crmId)
    return people.map(({ userId, email }) => ({ userId, email }))
  }

  async addNote(crmId: string, leadId: string, text: string) {
    await this.ports.activities.create({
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
