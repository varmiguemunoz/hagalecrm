type OrganizationType = 'agency' | 'crm'
type OrganizationStatus = 'active' | 'inactive'
type CrmType = 'lead_generation' | 'services' | 'in_person_products' | 'courses' | 'generic'

interface Organization {
  id: string
  type: OrganizationType
  name: string
  status: OrganizationStatus
  parentAgencyId: string | null
  crmType: CrmType | null
  createdAt: Date
}

type NewOrganization = Omit<Organization, 'id' | 'createdAt' | 'crmType'> & { crmType?: CrmType | null }

type OrganizationChanges = Partial<Pick<Organization, 'name' | 'status' | 'parentAgencyId' | 'crmType'>>

interface CrmSearch {
  search?: string
  page: number
  pageSize: number
}

interface CrmSearchResult {
  items: Organization[]
  total: number
}

export type {
  CrmSearch,
  CrmType,
  CrmSearchResult,
  NewOrganization,
  Organization,
  OrganizationChanges,
  OrganizationStatus,
  OrganizationType,
}
