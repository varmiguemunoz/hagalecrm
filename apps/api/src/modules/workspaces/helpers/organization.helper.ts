import type { Organization } from '@/modules/workspaces/types/organization.types'

function isAgency(organization: Organization) {
  return organization.type === 'agency'
}

function isCrm(organization: Organization) {
  return organization.type === 'crm'
}

export { isAgency, isCrm }
