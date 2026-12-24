import type { BlockKind } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { LuGripVertical, LuX } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface GridBlockProps {
  kind: BlockKind
  isEditing: boolean
  onRemove: () => void
  children: ReactNode
}

const CONTROL_CLASS = 'grid size-8 shrink-0 place-items-center rounded-ui text-muted hover:bg-sunken hover:text-ink'

export function GridBlock({ kind, isEditing, onRemove, children }: GridBlockProps) {
  const t = useT(dashboardsMessages)
  const label = t(`block_${kind}`)

  return (
    <div
      className={cn('flex h-full min-w-0 flex-col gap-2', isEditing && 'rounded-ui outline outline-1 outline-dashed outline-line-strong')}
    >
      {isEditing && (
        <div className="block-drag-handle flex cursor-grab items-center gap-1 rounded-ui border border-line-strong bg-paper px-1 py-1 active:cursor-grabbing">
          <LuGripVertical aria-hidden className="size-4 shrink-0 text-muted" />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold" title={t('dragBlock', { block: label })}>
            {label}
          </span>
          <button
            type="button"
            className={cn(CONTROL_CLASS, 'block-no-drag')}
            onClick={onRemove}
            aria-label={t('removeBlock', { block: label })}
          >
            <LuX aria-hidden className="size-4" />
          </button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto *:min-h-full">{children}</div>
    </div>
  )
}
