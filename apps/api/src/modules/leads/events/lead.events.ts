const LEAD_EVENTS = {
  created: 'lead.created',
  ownerChanged: 'lead.owner_changed',
  deleted: 'lead.deleted',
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

interface DeletedLead {
  crmId: string
  leadId: string
}

export { LEAD_EVENTS, type DeletedLead, type LeadNotice, type LeadOwnerChange }
