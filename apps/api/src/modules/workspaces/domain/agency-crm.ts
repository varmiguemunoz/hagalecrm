import { type Organization, isCrm } from '@/modules/workspaces/domain/organization'
import { noWorkspaceAccessError } from '@/modules/workspaces/domain/workspace-access'

export function assertCrmOfAgency(crm: Organization | null, agencyId: string): asserts crm is Organization {
  const belongsToAgency = crm !== null && isCrm(crm) && crm.parentAgencyId === agencyId
  if (!belongsToAgency) throw noWorkspaceAccessError()
}
