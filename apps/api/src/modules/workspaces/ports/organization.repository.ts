import type { NewOrganization, Organization, OrganizationChanges } from '@/modules/workspaces/domain/organization'

export const ORGANIZATION_REPOSITORY = Symbol('OrganizationRepository')

export interface CrmSearch {
  search?: string
  page: number
  pageSize: number
}

export interface CrmSearchResult {
  items: Organization[]
  total: number
}

export interface OrganizationRepository {
  findById(id: string): Promise<Organization | null>
  findByIds(ids: string[]): Promise<Organization[]>
  listActiveCrmIds(): Promise<string[]>
  searchCrmsOfAgency(agencyId: string, search: CrmSearch): Promise<CrmSearchResult>
  create(organization: NewOrganization): Promise<Organization>
  update(id: string, changes: OrganizationChanges): Promise<Organization>
}
