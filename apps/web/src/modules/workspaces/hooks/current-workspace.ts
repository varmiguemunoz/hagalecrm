import { can, type Permission } from '@hagalecrm/shared'
import { createContext, use } from 'react'
import type { CurrentWorkspace } from '@/modules/workspaces/types/workspaces.types'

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
