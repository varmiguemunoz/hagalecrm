import { phoneKeyOf } from '@/modules/leads/helpers/contact.helper'
import { CrmPeopleService, type CrmPerson } from '@/modules/leads/services/crm-people.service'
import { Lead, type NewLead } from '@/modules/leads/entities/lead.entity'
import type { BoardFilter, LeadFilter } from '@/modules/leads/helpers/lead-filter.helper'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import type { LeadFields, LeadStatus } from '@/modules/leads/types/lead.types'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryLeadRepository extends LeadRepository {
  private leads: Lead[] = []

  constructor() {
    super(null as never)
  }

  override async create(lead: NewLead) {
    const created = new Lead({ ...lead, id: fakeObjectId(), createdAt: new Date(), updatedAt: new Date() })
    this.leads.push(created)
    return new Lead(created)
  }

  override async save(lead: Lead) {
    const saved = new Lead({ ...lead, updatedAt: new Date() })
    this.leads = this.leads.map((stored) => (stored.id === lead.id ? saved : stored))
    return new Lead(saved)
  }

  override async findById(crmId: string, leadId: string) {
    const lead = this.inCrm(crmId).find((candidate) => candidate.id === leadId)
    return lead ? new Lead(lead) : null
  }

  override async findByIds(crmId: string, leadIds: string[]) {
    return this.inCrm(crmId).filter((lead) => leadIds.includes(lead.id))
  }

  override async findDuplicate(crmId: string, { email, phone }: Pick<LeadFields, 'email' | 'phone'>, excludeLeadId?: string) {
    const phoneKey = phoneKeyOf(phone)
    const matches = (lead: Lead) => (email !== null && lead.email === email) || (phoneKey !== null && phoneKeyOf(lead.phone) === phoneKey)
    return this.inCrm(crmId).find((lead) => lead.id !== excludeLeadId && matches(lead)) ?? null
  }

  override async search(crmId: string, { page, pageSize, status }: LeadFilter) {
    const matches = this.inCrm(crmId).filter((lead) => !status || lead.status === status)
    return { items: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length }
  }

  override async delete(lead: Lead) {
    this.leads = this.leads.filter((stored) => stored.id !== lead.id)
  }

  override async boardColumn(crmId: string, stageId: string, { ownerId }: BoardFilter, limit: number) {
    const matches = this.inCrm(crmId).filter(
      (lead) => lead.stageId === stageId && lead.status !== 'discarded' && (!ownerId || lead.ownerId === ownerId),
    )
    return { items: matches.slice(0, limit), total: matches.length }
  }

  override async moveAllToStage(crmId: string, fromStageIds: string[], toStageId: string) {
    const isMoved = (lead: Lead) => lead.crmId === crmId && lead.stageId !== null && fromStageIds.includes(lead.stageId)
    this.leads = this.leads.map((lead) => (isMoved(lead) ? new Lead({ ...lead, stageId: toStageId }) : lead))
  }

  override async syncStatusInStage(crmId: string, stageId: string, status: LeadStatus) {
    const isSynced = (lead: Lead) => lead.crmId === crmId && lead.stageId === stageId && lead.status !== 'discarded'
    this.leads = this.leads.map((lead) => (isSynced(lead) ? new Lead({ ...lead, status }) : lead))
  }

  private inCrm(crmId: string) {
    return this.leads.filter((lead) => lead.crmId === crmId)
  }
}

export class FixedCrmPeople extends CrmPeopleService {
  constructor(private readonly people: CrmPerson[]) {
    super(null as never, null as never)
  }

  override async list() {
    return this.people
  }
}

export function leadFields(overrides: Partial<LeadFields> = {}): LeadFields {
  return {
    name: 'Valentina Rojas',
    company: null,
    phone: '+57 300 123 4567',
    email: 'Valentina@Example.com',
    city: null,
    source: 'Facebook Ads',
    campaign: null,
    valueCents: null,
    currency: 'USD',
    ownerId: null,
    attributes: {},
    ...overrides,
  }
}
