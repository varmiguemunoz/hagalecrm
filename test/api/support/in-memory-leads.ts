import type { CrmPeople } from '@/modules/leads/ports/crm-people'
import { DuplicateQuery, type Lead, type LeadChanges, type LeadStatus, type NewLead, phoneKeyOf } from '@/modules/leads/domain/lead'
import type { BoardFilter, LeadFilter, LeadRepository } from '@/modules/leads/ports/lead.repository'
import type { LeadNotice, LeadNotifier } from '@/modules/leads/ports/lead-notifier'
import type { LeadTimeline, LeadTimelineEntry } from '@/modules/leads/ports/lead-timeline'
import type { PipelineStage, PipelineStages } from '@/modules/leads/ports/pipeline-stages'
import { fakeObjectId } from '@test/support/fake-object-id'
import type { CrmPerson } from '@/modules/leads/domain/crm-person'

export class InMemoryLeadRepository implements LeadRepository {
  readonly leads: Lead[] = []
  private readonly deleted = new Set<string>()

  async create(lead: NewLead) {
    const created = { ...lead, id: fakeObjectId(), createdAt: new Date(), updatedAt: new Date() }
    this.leads.push(created)
    return created
  }

  async findById(crmId: string, leadId: string) {
    const lead = this.stored(crmId, leadId)
    return lead ? { ...lead } : null
  }

  async findByIds(crmId: string, leadIds: string[]) {
    return this.alive(crmId).filter((lead) => leadIds.includes(lead.id))
  }

  async findDuplicate(crmId: string, { email, phoneKey, excludeLeadId }: DuplicateQuery) {
    const matches = (lead: Lead) => (email !== null && lead.email === email) || (phoneKey !== null && phoneKeyOf(lead.phone) === phoneKey)
    return this.alive(crmId).find((lead) => lead.id !== excludeLeadId && matches(lead)) ?? null
  }

  async update(crmId: string, leadId: string, changes: LeadChanges) {
    const lead = this.stored(crmId, leadId)
    if (!lead) throw new Error('Lead not found')
    Object.assign(lead, changes, { updatedAt: new Date() })
    return { ...lead }
  }

  async search(crmId: string, { page, pageSize, status }: LeadFilter) {
    const matches = this.alive(crmId).filter((lead) => !status || lead.status === status)
    return { items: matches.slice((page - 1) * pageSize, page * pageSize), total: matches.length }
  }

  async softDelete(_crmId: string, leadId: string) {
    this.deleted.add(leadId)
  }

  async boardColumn(crmId: string, stageId: string, { ownerId }: BoardFilter, limit: number) {
    const matches = this.alive(crmId).filter(
      (lead) => lead.stageId === stageId && lead.status !== 'discarded' && (!ownerId || lead.ownerId === ownerId),
    )
    return { items: matches.slice(0, limit), total: matches.length }
  }

  async moveAllToStage(crmId: string, fromStageIds: string[], toStageId: string) {
    for (const lead of this.alive(crmId)) {
      if (lead.stageId && fromStageIds.includes(lead.stageId)) lead.stageId = toStageId
    }
  }

  async syncStatusInStage(crmId: string, stageId: string, status: LeadStatus) {
    for (const lead of this.alive(crmId)) {
      if (lead.stageId === stageId && lead.status !== 'discarded') lead.status = status
    }
  }

  private stored(crmId: string, leadId: string) {
    return this.alive(crmId).find((lead) => lead.id === leadId)
  }

  private alive(crmId: string) {
    return this.leads.filter((lead) => lead.crmId === crmId && !this.deleted.has(lead.id))
  }
}

export class RecordingLeadTimeline implements LeadTimeline {
  readonly entries: LeadTimelineEntry[] = []

  async record(entry: LeadTimelineEntry) {
    this.entries.push(entry)
  }
}

export class RecordingLeadNotifier implements LeadNotifier {
  readonly created: LeadNotice[] = []
  readonly assigned: { notice: LeadNotice; ownerId: string }[] = []

  async leadCreated(notice: LeadNotice) {
    this.created.push(notice)
  }

  async ownerChanged(notice: LeadNotice, ownerId: string) {
    this.assigned.push({ notice, ownerId })
  }
}

export class FixedPipelineStages implements PipelineStages {
  constructor(private readonly stages: PipelineStage[]) {}

  async list() {
    return this.stages
  }
}

export class FixedCrmPeople implements CrmPeople {
  constructor(private readonly people: CrmPerson[]) {}

  async list() {
    return this.people
  }
}

export function leadFields(overrides: Partial<NewLead> = {}) {
  return {
    name: 'Valentina Rojas',
    company: null,
    phone: '+57 300 123 4567',
    email: 'Valentina@Example.com',
    city: null,
    source: 'Facebook Ads',
    campaign: null,
    valueCents: null,
    currency: 'USD' as const,
    ownerId: null,
    attributes: {},
    ...overrides,
  }
}
