import { can, type Role } from '@hagalecrm/shared'

export function canConvertToAgency(crm: { role: Role; parentAgencyId: string | null }) {
  return crm.parentAgencyId === null && can(crm.role, 'crm:settings:manage')
}
