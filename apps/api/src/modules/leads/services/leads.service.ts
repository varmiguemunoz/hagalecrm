import { Inject, Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { CLOCK, type Clock } from '@/core/time/clock'
import { CrmPeopleService } from '@/modules/leads/services/crm-people.service'
import { normalizeContact } from '@/modules/leads/helpers/contact.helper'
import { LeadHistory } from '@/modules/leads/services/lead-history.service'
import { Lead } from '@/modules/leads/entities/lead.entity'
import { duplicateLead, unknownStage } from '@/modules/leads/errors/lead.errors'
import type { LeadFilter } from '@/modules/leads/helpers/lead-filter.helper'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import type { LeadFields, LeadOrigin } from '@/modules/leads/types/lead.types'
import { StageRepository } from '@/modules/pipelines'

type Contact = Pick<LeadFields, 'email' | 'phone'>

interface CreateLead {
  crmId: string
  actorId: string
  origin: LeadOrigin
  fields: LeadFields
  stageId?: string
}

interface UpdateLead {
  crmId: string
  leadId: string
  actorId: string
  changes: Partial<LeadFields>
}

@Injectable()
class LeadsService {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: StageRepository,
    private readonly people: CrmPeopleService,
    private readonly history: LeadHistory,
    private readonly unitOfWork: UnitOfWork,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  list(crmId: string, filter: LeadFilter) {
    return this.leads.search(crmId, filter)
  }

  get(crmId: string, leadId: string) {
    return this.leads.getById(crmId, leadId)
  }

  findDuplicate(crmId: string, contact: Contact) {
    return this.leads.findDuplicate(crmId, normalizeContact(contact))
  }

  create({ crmId, actorId, origin, fields, stageId }: CreateLead) {
    return this.unitOfWork.run(async () => {
      const stage = await this.stageFor(crmId, stageId)
      const newLead = Lead.createNew({ crmId, actorId, origin, stage, fields, now: this.clock() })
      await this.assertNotDuplicate(crmId, newLead)
      await this.people.assertCanOwnLeads(crmId, newLead.ownerId)

      const lead = await this.leads.create(newLead)
      await this.history.created(lead, actorId)
      if (lead.milestones.wonAt) await this.history.won(lead, lead.milestones.wonAt)
      return lead
    })
  }

  update({ crmId, leadId, actorId, changes }: UpdateLead) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.getById(crmId, leadId)
      const previousOwnerId = lead.ownerId
      const appliedChanges = lead.edit(changes, actorId)
      await this.assertNotDuplicate(crmId, lead, lead.id)
      if ('ownerId' in changes) await this.people.assertCanOwnLeads(crmId, lead.ownerId)

      const saved = await this.leads.save(lead)
      await this.history.edited(saved, appliedChanges, actorId)
      if (saved.ownerId !== previousOwnerId) await this.history.ownerChanged(saved, previousOwnerId, actorId)
      return saved
    })
  }

  private async assertNotDuplicate(crmId: string, contact: Contact, leadId?: string) {
    const existing = await this.leads.findDuplicate(crmId, contact, leadId)
    if (existing) throw duplicateLead(existing.id)
  }

  private async stageFor(crmId: string, stageId: string | undefined) {
    const stages = await this.stages.listByCrm(crmId)
    if (!stageId) return [...stages].sort((first, second) => first.order - second.order)[0] ?? null

    const stage = stages.find((candidate) => candidate.id === stageId)
    if (!stage) throw unknownStage()
    return stage
  }
}

export { LeadsService }
