import type { CrmDashboard } from '@hagalecrm/shared'
import { useState } from 'react'
import { AddBlockModal } from '@/modules/dashboards/components/blocks/AddBlockModal'
import { BlockGrid } from '@/modules/dashboards/components/blocks/BlockGrid'
import { DashboardEditBar } from '@/modules/dashboards/components/blocks/DashboardEditBar'
import { useDashboardEditor } from '@/modules/dashboards/hooks/useDashboardEditor'
import { canAddBlock } from '@/modules/dashboards/lib/dashboard-editor'
import { useCurrentWorkspace, usePermission } from '@/modules/workspaces'

interface CrmDashboardContentProps {
  crmId: string
  dashboard: CrmDashboard
  isRefreshing: boolean
}

export function CrmDashboardContent({ crmId, dashboard, isRefreshing }: CrmDashboardContentProps) {
  const { role } = useCurrentWorkspace()
  const canManage = usePermission('crm:dashboard:manage')
  const editor = useDashboardEditor(crmId, dashboard.blocks)
  const [isAdding, setIsAdding] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      {canManage && <DashboardEditBar editor={editor} canAdd={canAddBlock(editor.blocks)} onAddClick={() => setIsAdding(true)} />}
      <BlockGrid crmId={crmId} dashboard={dashboard} editor={editor} isRefreshing={isRefreshing} />
      {canManage && (
        <AddBlockModal isOpen={isAdding} blocks={editor.blocks} role={role} onAdd={editor.add} onClose={() => setIsAdding(false)} />
      )}
    </div>
  )
}
