import { crmPath } from '@/modules/workspaces'

export const contactPath = (crmId: string, contactId: string) => `${crmPath(crmId)}/contacts/${contactId}`
export const companyPath = (crmId: string, companyId: string) => `${crmPath(crmId)}/companies/${companyId}`
export const leadLinkPath = (crmId: string, leadId: string) => `${crmPath(crmId)}/leads/${leadId}`
