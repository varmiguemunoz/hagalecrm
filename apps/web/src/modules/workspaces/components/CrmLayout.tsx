import { useSuspenseQuery } from '@tanstack/react-query'
import type { ComponentType } from 'react'
import { useParams } from 'react-router'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { WorkspaceShell } from '@/modules/workspaces/components/WorkspaceShell'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'
import type { CurrentWorkspace } from '@/modules/workspaces/types/workspaces.types'

interface CrmLayoutProps {
  useNavigationItems: (workspace: CurrentWorkspace) => NavigationItem[]
  NotificationsFooter?: ComponentType<{ onNavigate: () => void }>
}

export function CrmLayout({ useNavigationItems, NotificationsFooter }: CrmLayoutProps) {
  const { crmId = '' } = useParams()
  const { data: crm } = useSuspenseQuery(workspacesQueries.crm(crmId))

  const workspace: CurrentWorkspace = {
    kind: 'crm',
    id: crm.id,
    name: crm.name,
    role: crm.myRole,
    parentAgencyId: crm.parentAgencyId,
    crmType: crm.crmType,
  }
  const navigationItems = useNavigationItems(workspace)

  return <WorkspaceShell workspace={workspace} navigationItems={navigationItems} NotificationsFooter={NotificationsFooter} />
}
