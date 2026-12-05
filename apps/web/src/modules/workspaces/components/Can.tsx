import type { Permission } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { usePermission } from '@/modules/workspaces/hooks/current-workspace'

export function Can({ permission, children }: { permission: Permission; children: ReactNode }) {
  const isAllowed = usePermission(permission)
  return isAllowed ? children : null
}
