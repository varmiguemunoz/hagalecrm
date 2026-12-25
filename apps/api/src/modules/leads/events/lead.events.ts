const LEAD_EVENTS = {
  created: 'lead.created',
  ownerChanged: 'lead.owner_changed',
  deleted: 'lead.deleted',
  won: 'lead.won',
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

interface WonLead {
  crmId: string
  leadId: string
  wonAt: string
}

export { LEAD_EVENTS, type DeletedLead, type LeadNotice, type LeadOwnerChange, type WonLead }
