import type { OrganizationDocument } from '@/modules/workspaces/schemas/organization.schema'
import type { Organization } from '@/modules/workspaces/types/organization.types'

function toOrganization(document: OrganizationDocument): Organization {
  return {
    id: document._id.toString(),
    type: document.type,
    name: document.name,
    status: document.status,
    parentAgencyId: document.parentAgencyId?.toString() ?? null,
    crmType: document.crmType ?? null,
    createdAt: document.createdAt,
  }
}

export { toOrganization }
