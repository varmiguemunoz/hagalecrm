type OrganizationType = 'agency' | 'crm'
type OrganizationStatus = 'active' | 'inactive'

interface Organization {
  id: string
  type: OrganizationType
  name: string
  status: OrganizationStatus
  parentAgencyId: string | null
  createdAt: Date
}

type NewOrganization = Omit<Organization, 'id' | 'createdAt'>

type OrganizationChanges = Partial<Pick<Organization, 'name' | 'status' | 'parentAgencyId'>>

interface CrmSearch {
  search?: string
  page: number
  pageSize: number
}

interface CrmSearchResult {
  items: Organization[]
  total: number
}

export type { CrmSearch, CrmSearchResult, NewOrganization, Organization, OrganizationChanges, OrganizationStatus, OrganizationType }
