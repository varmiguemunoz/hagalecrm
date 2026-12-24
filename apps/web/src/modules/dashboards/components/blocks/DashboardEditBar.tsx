import { MAX_DASHBOARD_BLOCKS } from '@hagalecrm/shared'
import { LuCheck, LuLayoutGrid, LuPlus, LuRotateCcw } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { DashboardEditor } from '@/modules/dashboards/types/dashboards.types'

interface DashboardEditBarProps {
  editor: DashboardEditor
  canAdd: boolean
  onAddClick: () => void
}

export function DashboardEditBar({ editor, canAdd, onAddClick }: DashboardEditBarProps) {
  const t = useT(dashboardsMessages)

  if (!editor.isEditing) {
    return (
      <div className="hidden justify-end md:flex">
        <Button variant="ghost" size="sm" icon={<LuLayoutGrid aria-hidden />} onClick={editor.start}>
          {t('editDashboard')}
        </Button>
      </div>
    )
  }

  return (
    <div className="hidden flex-wrap items-center justify-between gap-3 rounded-ui border border-line-strong bg-surface px-4 py-3 md:flex">
      <div className="flex flex-col gap-0.5">
        <p className="text-sm text-muted">{t('editingHint')}</p>
        <p className="label-text text-muted">{t('blockLimit', { count: editor.blocks.length, max: MAX_DASHBOARD_BLOCKS })}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" icon={<LuPlus aria-hidden />} onClick={onAddClick} disabled={!canAdd}>
          {t('addBlock')}
        </Button>
        <Button variant="ghost" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={editor.reset} isLoading={editor.isResetting}>
          {t('restoreTemplate')}
        </Button>
        <Button variant="ghost" size="sm" onClick={editor.cancel}>
          {t('cancelEdit')}
        </Button>
        <Button
          size="sm"
          icon={<LuCheck aria-hidden />}
          onClick={editor.save}
          isLoading={editor.isSaving}
          disabled={editor.blocks.length === 0}
        >
          {t('saveDashboard')}
        </Button>
      </div>
    </div>
  )
}
