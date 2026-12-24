import { can, type Me, type Role } from '@hagalecrm/shared'

export function canDeleteCrm(crm: { role: Role; parentAgencyId: string | null }, memberships: Me['memberships']) {
  if (crm.parentAgencyId === null) return can(crm.role, 'crm:delete')

  return memberships.some((membership) => membership.organizationType === 'agency' && membership.organizationId === crm.parentAgencyId)
}
