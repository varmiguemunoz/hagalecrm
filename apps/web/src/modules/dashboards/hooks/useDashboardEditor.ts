import type { BlockKind, DashboardBlock } from '@hagalecrm/shared'
import { useState } from 'react'
import type { Layout } from 'react-grid-layout'
import { toast } from 'sonner'
import { useT } from '@/modules/core/lib/i18n'
import { useResetDashboardLayout, useSaveDashboardLayout } from '@/modules/dashboards/hooks/dashboard-layout.mutations'
import { addBlock, arrangeBlocks, removeBlock } from '@/modules/dashboards/lib/dashboard-editor'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function useDashboardEditor(crmId: string, savedBlocks: DashboardBlock[]) {
  const t = useT(dashboardsMessages)
  const [draft, setDraft] = useState<DashboardBlock[] | null>(null)
  const saveLayout = useSaveDashboardLayout(crmId)
  const resetLayout = useResetDashboardLayout(crmId)

  const save = () => {
    if (!draft) return
    saveLayout.mutate(draft, {
      onSuccess: () => {
        setDraft(null)
        toast.success(t('layoutSaved'))
      },
      onError: () => toast.error(t('layoutFailed')),
    })
  }

  const reset = () =>
    resetLayout.mutate(undefined, {
      onSuccess: () => {
        setDraft(null)
        toast.success(t('layoutReset'))
      },
      onError: () => toast.error(t('layoutFailed')),
    })

  return {
    isEditing: draft !== null,
    blocks: draft ?? savedBlocks,
    isSaving: saveLayout.isPending,
    isResetting: resetLayout.isPending,
    start: () => setDraft(savedBlocks),
    cancel: () => setDraft(null),
    arrange: (layout: Layout) => setDraft((blocks) => blocks && arrangeBlocks(blocks, layout)),
    remove: (id: string) => setDraft((blocks) => blocks && removeBlock(blocks, id)),
    add: (kind: BlockKind) => setDraft((blocks) => blocks && addBlock(blocks, kind)),
    save,
    reset,
  }
}
