import { useSuspenseQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { WorkspaceShell } from '@/modules/workspaces/components/WorkspaceShell'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'
import type { CurrentWorkspace } from '@/modules/workspaces/types/workspaces.types'

interface AgencyLayoutProps {
  useNavigationItems: (workspace: CurrentWorkspace) => NavigationItem[]
}

export function AgencyLayout({ useNavigationItems }: AgencyLayoutProps) {
  const { agencyId = '' } = useParams()
  const { data: agency } = useSuspenseQuery(workspacesQueries.agency(agencyId))

  const workspace: CurrentWorkspace = {
    kind: 'agency',
    id: agency.id,
    name: agency.name,
    role: agency.myRole,
    parentAgencyId: null,
    crmType: null,
  }
  const navigationItems = useNavigationItems(workspace)

  return <WorkspaceShell workspace={workspace} navigationItems={navigationItems} />
}
