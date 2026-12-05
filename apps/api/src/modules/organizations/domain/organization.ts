export type OrganizationType = 'agency' | 'crm'
export type OrganizationStatus = 'active' | 'inactive'

export interface Organization {
  id: string
  type: OrganizationType
  name: string
  status: OrganizationStatus
  parentAgencyId: string | null
  createdAt: Date
}

export type NewOrganization = Omit<Organization, 'id' | 'createdAt'>

export type OrganizationChanges = Partial<Pick<Organization, 'name' | 'status' | 'parentAgencyId'>>

export function isAgency(organization: Organization) {
  return organization.type === 'agency'
}

export function isCrm(organization: Organization) {
  return organization.type === 'crm'
}
