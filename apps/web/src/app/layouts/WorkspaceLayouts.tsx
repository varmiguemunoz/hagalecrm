import { useAgencyNavigationItems, useCrmNavigationItems } from '@/app/navigation'
import { AgencyLayout, CrmLayout } from '@/modules/workspaces'

export function AgencyWorkspaceLayout() {
  return <AgencyLayout useNavigationItems={useAgencyNavigationItems} />
}

export function CrmWorkspaceLayout() {
  return <CrmLayout useNavigationItems={useCrmNavigationItems} />
}
