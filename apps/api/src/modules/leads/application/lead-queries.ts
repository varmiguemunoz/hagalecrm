import { leadNotFound } from '@/modules/leads/domain/lead-rules'
import type { LeadFilter, LeadRepository } from '@/modules/leads/domain/lead.repository'

export class GetLead {
  constructor(private readonly leads: LeadRepository) {}

  async execute(crmId: string, leadId: string) {
    const lead = await this.leads.findById(crmId, leadId)
    if (!lead) throw leadNotFound()
    return lead
  }
}

export class ListLeads {
  constructor(private readonly leads: LeadRepository) {}

  execute(crmId: string, filter: LeadFilter) {
    return this.leads.search(crmId, filter)
  }
}
