import { useSuspenseQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { WorkspaceShell } from '@/modules/workspaces/components/WorkspaceShell'
import type { CurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'

interface CrmLayoutProps {
  useNavigationItems: (workspace: CurrentWorkspace) => NavigationItem[]
}

export function CrmLayout({ useNavigationItems }: CrmLayoutProps) {
  const { crmId = '' } = useParams()
  const { data: crm } = useSuspenseQuery(workspacesQueries.crm(crmId))

  const workspace: CurrentWorkspace = { kind: 'crm', id: crm.id, name: crm.name, role: crm.myRole, parentAgencyId: crm.parentAgencyId }
  const navigationItems = useNavigationItems(workspace)

  return <WorkspaceShell workspace={workspace} navigationItems={navigationItems} />
}
