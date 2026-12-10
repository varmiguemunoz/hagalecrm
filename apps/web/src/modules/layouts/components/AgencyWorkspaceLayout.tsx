import { useAgencyNavigationItems } from '@/modules/layouts/hooks/useAgencyNavigationItems'
import { AgencyLayout } from '@/modules/workspaces'

export function AgencyWorkspaceLayout() {
  return <AgencyLayout useNavigationItems={useAgencyNavigationItems} />
}
