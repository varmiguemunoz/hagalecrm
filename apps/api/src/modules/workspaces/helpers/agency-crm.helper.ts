import { noWorkspaceAccessError } from '@/modules/workspaces/errors/workspace-access.errors'
import { isCrm } from '@/modules/workspaces/helpers/organization.helper'
import type { Organization } from '@/modules/workspaces/types/organization.types'

function assertCrmOfAgency(crm: Organization | null, agencyId: string): asserts crm is Organization {
  const belongsToAgency = crm !== null && isCrm(crm) && crm.parentAgencyId === agencyId
  if (!belongsToAgency) throw noWorkspaceAccessError()
}

export { assertCrmOfAgency }
