import { Inject, Injectable } from '@nestjs/common'
import { LEAD_REPOSITORY, type LeadFilter, type LeadRepository } from '@/modules/leads/ports/lead.repository'

@Injectable()
export class ListLeads {
  constructor(@Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository) {}

  execute(crmId: string, filter: LeadFilter) {
    return this.leads.search(crmId, filter)
  }
}
