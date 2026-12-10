import { crmPath } from '@/modules/workspaces'

export const capturePath = (crmId: string) => `${crmPath(crmId)}/capture`
export const importLeadsPath = (crmId: string) => `${capturePath(crmId)}/import`
