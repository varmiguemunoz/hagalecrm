import { MAX_DASHBOARD_BLOCKS } from '@hagalecrm/shared'
import { LuCheck, LuLayoutGrid, LuPlus, LuRotateCcw, LuX } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import type { DashboardEditor } from '@/modules/dashboards/types/dashboards.types'

interface DashboardEditBarProps {
  editor: DashboardEditor
  canAdd: boolean
  onAddClick: () => void
}

const ICON_BUTTON_CLASS = 'size-10 justify-center px-0'

export function DashboardEditBar({ editor, canAdd, onAddClick }: DashboardEditBarProps) {
  const t = useT(dashboardsMessages)
  const count = editor.blocks.length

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
    <div className="hidden items-center justify-between gap-6 rounded-ui border border-line-strong bg-surface px-5 py-3 md:flex">
      <p className="flex items-baseline gap-2" aria-live="polite">
        <span className={cn('text-numeral-lg', count < MAX_DASHBOARD_BLOCKS ? 'text-accent' : 'text-muted')}>{count}</span>
        <span className="text-numeral-sm text-muted">/{MAX_DASHBOARD_BLOCKS}</span>
        <span className="label-text text-muted">{t('blocksLabel')}</span>
      </p>
      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          className={ICON_BUTTON_CLASS}
          icon={<LuPlus aria-hidden className="size-5" />}
          onClick={onAddClick}
          disabled={!canAdd}
          aria-label={t('addBlock')}
          title={t('addBlock')}
        />
        <Button
          variant="ghost"
          className={ICON_BUTTON_CLASS}
          icon={<LuRotateCcw aria-hidden className="size-5" />}
          onClick={editor.reset}
          isLoading={editor.isResetting}
          aria-label={t('restoreTemplate')}
          title={t('restoreTemplate')}
        />
        <span aria-hidden className="mx-1 h-6 w-px bg-line-strong" />
        <Button
          variant="ghost"
          className={ICON_BUTTON_CLASS}
          icon={<LuX aria-hidden className="size-5" />}
          onClick={editor.cancel}
          aria-label={t('cancelEdit')}
          title={t('cancelEdit')}
        />
        <Button
          className={ICON_BUTTON_CLASS}
          icon={<LuCheck aria-hidden className="size-5" />}
          onClick={editor.save}
          isLoading={editor.isSaving}
          disabled={count === 0}
          aria-label={t('saveDashboard')}
          title={t('saveDashboard')}
        />
      </div>
    </div>
  )
}
