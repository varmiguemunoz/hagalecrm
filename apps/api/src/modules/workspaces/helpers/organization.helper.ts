import type { CrmType, Organization } from '@/modules/workspaces/types/organization.types'

const DEFAULT_CRM_TYPE: CrmType = 'lead_generation'

function isAgency(organization: Organization) {
  return organization.type === 'agency'
}

function isCrm(organization: Organization) {
  return organization.type === 'crm'
}

function crmTypeOf(organization: Organization): CrmType {
  return organization.crmType ?? DEFAULT_CRM_TYPE
}

export { crmTypeOf, isAgency, isCrm }
