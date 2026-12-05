import { LuListFilter } from 'react-icons/lu'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'
import { cn } from '@/modules/core/utils/cn'

export function FiltersButton({ activeCount, onClick }: { activeCount: number; onClick: () => void }) {
  const t = useT(coreMessages)
  const label = activeCount > 0 ? t('filtersActive', { count: activeCount }) : t('filters')

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'relative grid size-10 shrink-0 place-items-center rounded-ui border bg-paper text-ink transition-colors hover:bg-sunken',
        activeCount > 0 ? 'border-ink' : 'border-line-strong',
      )}
    >
      <LuListFilter aria-hidden className="size-4" />
      {activeCount > 0 && (
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-xs font-semibold text-paper"
        >
          {activeCount}
        </span>
      )}
    </button>
  )
}
