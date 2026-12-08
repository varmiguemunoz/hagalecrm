import type { CompanyRepository, ContactRepository } from '@/modules/directory/domain/directory'
import type { DirectoryLeads } from '@/modules/directory/domain/directory-leads'
import type { Lead } from '@/modules/leads/domain/lead'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

export class LinkLeadContact {
  constructor(
    private readonly contacts: ContactRepository,
    private readonly companies: CompanyRepository,
    private readonly leads: DirectoryLeads,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(crmId: string, leadId: string, actorId: string) {
    return this.unitOfWork.run(async () => {
      const lead = await this.leads.findLead(crmId, leadId)
      if (!lead) throw new DomainError('NOT_FOUND', 'Lead not found')

      const company = await this.companyFor(crmId, actorId, lead)
      const contact = await this.contactFor(crmId, actorId, lead, company?.id ?? null)
      const linked = await this.leads.link(crmId, leadId, actorId, { contactId: contact.id, companyId: company?.id ?? null })
      return { lead: linked, contact: { ...contact, companyName: company?.name ?? null } }
    })
  }

  private async companyFor(crmId: string, actorId: string, lead: Lead) {
    if (lead.companyId) return this.companies.findById(crmId, lead.companyId)
    if (!lead.company) return null
    const existing = await this.companies.findByName(crmId, lead.company)
    return (
      existing ?? this.companies.create(crmId, actorId, { name: lead.company, website: null, phone: null, city: lead.city, notes: null })
    )
  }

  private async contactFor(crmId: string, actorId: string, lead: Lead, companyId: string | null) {
    const existing = await this.contacts.findByEmailOrPhone(crmId, lead.email, lead.phone)
    if (existing) return existing
    return this.contacts.create(crmId, actorId, {
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      jobTitle: null,
      companyId,
      notes: null,
    })
  }
}
