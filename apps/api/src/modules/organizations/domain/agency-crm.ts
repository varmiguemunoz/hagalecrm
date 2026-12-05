import { type Organization, isCrm } from './organization'
import { noWorkspaceAccessError } from './workspace-access'

export function assertCrmOfAgency(crm: Organization | null, agencyId: string): asserts crm is Organization {
  const belongsToAgency = crm !== null && isCrm(crm) && crm.parentAgencyId === agencyId
  if (!belongsToAgency) throw noWorkspaceAccessError()
}
