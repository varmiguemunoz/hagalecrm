import { Outlet } from 'react-router'
import { Forbidden } from '@/modules/core/components/Forbidden'
import { usePermission } from '@/modules/workspaces'

export function CaptureAccess() {
  const canManageCapture = usePermission('crm:settings:manage')
  return canManageCapture ? <Outlet /> : <Forbidden />
}
