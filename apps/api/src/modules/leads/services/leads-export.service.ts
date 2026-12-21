import { Injectable } from '@nestjs/common'
import { CrmPeopleService } from '@/modules/leads/services/crm-people.service'
import type { Lead } from '@/modules/leads/entities/lead.entity'
import type { LeadCriteria } from '@/modules/leads/helpers/lead-filter.helper'
import { LeadRepository } from '@/modules/leads/repositories/lead.repository'
import { StageRepository } from '@/modules/pipelines'

const MAX_EXPORT_ROWS = 10_000

interface ExportedLead {
  lead: Lead
  stageName: string | null
  ownerName: string | null
}

@Injectable()
class LeadsExportService {
  constructor(
    private readonly leads: LeadRepository,
    private readonly stages: StageRepository,
    private readonly people: CrmPeopleService,
  ) {}

  async export(crmId: string, criteria: LeadCriteria): Promise<ExportedLead[]> {
    const [{ items }, stages, people] = await Promise.all([
      this.leads.search(crmId, { ...criteria, page: 1, pageSize: MAX_EXPORT_ROWS }),
      this.stages.listByCrm(crmId),
      this.people.list(crmId),
    ])
    const stageNames = new Map(stages.map((stage) => [stage.id, stage.name]))
    const ownerNames = new Map(people.map((person) => [person.userId, person.name ?? person.email]))

    return items.map((lead) => ({
      lead,
      stageName: stageNames.get(lead.stageId ?? '') ?? null,
      ownerName: ownerNames.get(lead.ownerId ?? '') ?? null,
    }))
  }
}

export { type ExportedLead, LeadsExportService }
