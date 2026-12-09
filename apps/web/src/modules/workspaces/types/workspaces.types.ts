import type { Role, Me } from '@hagalecrm/shared'

export interface CurrentWorkspace {
  kind: 'agency' | 'crm'
  id: string
  name: string
  role: Role
  parentAgencyId: string | null
}

export type Memberships = Me['memberships']

export interface AgencyCrmsFilter {
  search: string
  page: number
}
