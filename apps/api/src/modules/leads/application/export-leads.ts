import { Inject, Injectable } from '@nestjs/common'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/ports/crm-people'
import type { Lead } from '@/modules/leads/domain/lead'
import { LEAD_REPOSITORY, type LeadFilter, type LeadRepository } from '@/modules/leads/ports/lead.repository'
import { PIPELINE_STAGES, type PipelineStages } from '@/modules/leads/ports/pipeline-stages'

export const MAX_EXPORT_ROWS = 10_000

export interface ExportedLead {
  lead: Lead
  stageName: string | null
  ownerName: string | null
}

@Injectable()
export class ExportLeads {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(PIPELINE_STAGES) private readonly stages: PipelineStages,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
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
