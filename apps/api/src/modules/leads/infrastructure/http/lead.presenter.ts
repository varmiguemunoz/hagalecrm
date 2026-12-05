import type { Lead as LeadResponse } from '@hagalecrm/shared'
import type { Lead } from '@/modules/leads/domain/lead'

const isoOrNull = (date: Date | null) => date?.toISOString() ?? null

export function toLeadResponse(lead: Lead): LeadResponse {
  return {
    id: lead.id,
    crmId: lead.crmId,
    name: lead.name,
    company: lead.company,
    phone: lead.phone,
    email: lead.email,
    city: lead.city,
    source: lead.source,
    campaign: lead.campaign,
    origin: lead.origin,
    valueCents: lead.valueCents,
    currency: lead.currency,
    ownerId: lead.ownerId,
    contactId: lead.contactId,
    companyId: lead.companyId,
    stageId: lead.stageId,
    status: lead.status,
    attributes: lead.attributes,
    milestones: {
      firstContactedAt: isoOrNull(lead.milestones.firstContactedAt),
      qualifiedAt: isoOrNull(lead.milestones.qualifiedAt),
      wonAt: isoOrNull(lead.milestones.wonAt),
      lostAt: isoOrNull(lead.milestones.lostAt),
    },
    discard: lead.discard
      ? { category: lead.discard.category, reason: lead.discard.reason, discardedAt: lead.discard.discardedAt.toISOString() }
      : null,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  }
}
