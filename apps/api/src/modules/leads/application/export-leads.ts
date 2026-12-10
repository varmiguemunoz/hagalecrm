import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import type { Lead } from '@/modules/leads/domain/lead'
import type { LeadFilter, LeadRepository } from '@/modules/leads/domain/lead.repository'
import type { PipelineStages } from '@/modules/leads/domain/pipeline-stages'

export const MAX_EXPORT_ROWS = 10_000

export interface ExportedLead {
  lead: Lead
  stageName: string | null
  ownerName: string | null
}

export class ExportLeads {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: PipelineStages,
    private readonly people: CrmPeople,
  ) {}

  async execute(crmId: string, filter: Omit<LeadFilter, 'page' | 'pageSize'>): Promise<ExportedLead[]> {
    const [{ items }, stages, people] = await Promise.all([
      this.leads.search(crmId, { ...filter, page: 1, pageSize: MAX_EXPORT_ROWS }),
      this.stages.list(crmId),
      this.people.list(crmId),
    ])
    const stageNames = new Map(stages.map((stage) => [stage.id, stage.name]))
    const ownerNames = new Map(people.map((person) => [person.userId, person.name ?? person.email]))

    return items.map((lead) => ({
      lead,
      stageName: lead.stageId ? (stageNames.get(lead.stageId) ?? null) : null,
      ownerName: lead.ownerId ? (ownerNames.get(lead.ownerId) ?? null) : null,
    }))
  }
}
