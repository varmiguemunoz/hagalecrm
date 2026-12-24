import { IntakeEventsFeed } from '@/modules/capture'
import { useCurrentWorkspace, usePermission } from '@/modules/workspaces'

export function CrmNotificationsFooter({ onNavigate }: { onNavigate: () => void }) {
  const crm = useCurrentWorkspace()
  const canSeeEvents = usePermission('crm:settings:manage')

  return canSeeEvents ? <IntakeEventsFeed crmId={crm.id} onNavigate={onNavigate} /> : null
}
