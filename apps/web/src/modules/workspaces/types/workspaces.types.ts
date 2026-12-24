import type { CrmType, Me, Role } from '@hagalecrm/shared'

export interface CurrentWorkspace {
  kind: 'agency' | 'crm'
  id: string
  name: string
  role: Role
  parentAgencyId: string | null
  crmType: CrmType | null
}

export type Memberships = Me['memberships']

export interface AgencyCrmsFilter {
  search: string
  page: number
}
