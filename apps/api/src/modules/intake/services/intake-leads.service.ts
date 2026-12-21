import { Injectable } from '@nestjs/common'
import { ActivityRepository, SYSTEM_ACTOR } from '@/modules/activities'
import type { TakeLeadOptions } from '@/modules/intake/types/lead-intake.types'
import { CrmPeopleService, type LeadFields, LeadHistory, type LeadOrigin, LeadsService } from '@/modules/leads'

@Injectable()
class IntakeLeadsService {
  constructor(
    private readonly leads: LeadsService,
    private readonly history: LeadHistory,
    private readonly people: CrmPeopleService,
    private readonly activities: ActivityRepository,
  ) {}

  async take({ crmId, actorId, origin, fields, noteDuplicates }: TakeLeadOptions) {
    const existingId = await this.findDuplicateId(crmId, fields)
    if (existingId) {
      if (noteDuplicates) await this.noteDuplicate(crmId, existingId, origin, fields)
      return { status: 'duplicate' as const, leadId: existingId }
    }

    return { status: 'created' as const, leadId: await this.create(crmId, actorId, origin, fields) }
  }

  async findDuplicateId(crmId: string, fields: LeadFields) {
    const existing = await this.leads.findDuplicate(crmId, fields)
    return existing?.id ?? null
  }

  async create(crmId: string, actorId: string, origin: LeadOrigin, fields: LeadFields) {
    const lead = await this.leads.create({ crmId, actorId, origin, fields })
    return lead.id
  }

  async noteDuplicate(crmId: string, leadId: string, origin: LeadOrigin, fields: LeadFields) {
    const data = { origin, source: fields.source, campaign: fields.campaign }
    await this.history.duplicateReceived({ crmId, id: leadId }, SYSTEM_ACTOR, data)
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

export { IntakeLeadsService }
