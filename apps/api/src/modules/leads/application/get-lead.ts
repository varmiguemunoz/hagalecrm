import { Inject, Injectable } from '@nestjs/common'
import { leadNotFound } from '@/modules/leads/domain/lead-rules'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/ports/lead.repository'

@Injectable()
export class GetLead {
  constructor(@Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository) {}

  async execute(crmId: string, leadId: string) {
    const lead = await this.leads.findById(crmId, leadId)
    if (!lead) throw leadNotFound()
    return lead
  }
}
