const LEAD_EVENTS = {
  created: 'lead.created',
  ownerChanged: 'lead.owner_changed',
} as const

interface LeadNotice {
  crmId: string
  leadId: string
  leadName: string
  actorId: string
}

interface LeadOwnerChange extends LeadNotice {
  ownerId: string
}

export { LEAD_EVENTS, type LeadNotice, type LeadOwnerChange }
