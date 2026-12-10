import { crmPath } from '@/modules/workspaces'

export const leadsPath = (crmId: string) => `${crmPath(crmId)}/leads`
export const leadPath = (crmId: string, leadId: string) => `${leadsPath(crmId)}/${leadId}`
export const pipelinePath = (crmId: string) => `${crmPath(crmId)}/pipeline`
