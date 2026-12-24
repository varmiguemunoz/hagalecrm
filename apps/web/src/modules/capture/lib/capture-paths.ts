import { crmPath } from '@/modules/workspaces'

export const leadCapturePath = (crmId: string) => `${crmPath(crmId)}/settings#capture`
export const importLeadsPath = (crmId: string) => `${crmPath(crmId)}/settings/import`
