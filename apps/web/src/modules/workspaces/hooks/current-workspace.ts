import { can, type Permission, type Role } from '@hagalecrm/shared'
import { createContext, use } from 'react'

export interface CurrentWorkspace {
  kind: 'agency' | 'crm'
  id: string
  name: string
  role: Role
  parentAgencyId: string | null
}

export const CurrentWorkspaceContext = createContext<CurrentWorkspace | null>(null)

export function useCurrentWorkspace() {
  const workspace = use(CurrentWorkspaceContext)
  if (!workspace) throw new Error('useCurrentWorkspace must be used inside a workspace layout')
  return workspace
}

export function usePermission(permission: Permission) {
  const { role } = useCurrentWorkspace()
  return can(role, permission)
}
