import { NOTICE_FOOTER, UNKNOWN_ACTOR } from '@/core/email/data/shared.data'

interface LeadAssignedData {
  crmName: string
  actorName: string
  leadName: string
  link: string
}

function leadAssignedContent({ crmName, actorName, leadName }: LeadAssignedData) {
  return {
    subject: `Te asignaron a ${leadName}`,
    intro: `${actorName || UNKNOWN_ACTOR} te asignó el lead ${leadName} en ${crmName}.`,
    action: 'Ver lead',
    footer: NOTICE_FOOTER,
  }
}

export { type LeadAssignedData, leadAssignedContent }
