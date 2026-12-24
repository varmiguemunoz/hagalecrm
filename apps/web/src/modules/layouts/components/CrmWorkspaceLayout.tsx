import { CrmNotificationsFooter } from '@/modules/layouts/components/CrmNotificationsFooter'
import { useCrmNavigationItems } from '@/modules/layouts/hooks/useCrmNavigationItems'
import { CrmLayout } from '@/modules/workspaces'

export function CrmWorkspaceLayout() {
  return <CrmLayout useNavigationItems={useCrmNavigationItems} NotificationsFooter={CrmNotificationsFooter} />
}
