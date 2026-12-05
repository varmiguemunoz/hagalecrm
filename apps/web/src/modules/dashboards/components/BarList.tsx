import { useLocale } from '@/modules/core/lib/i18n'
import { formatNumber, formatPercent } from '@/modules/core/utils/format'
import { shareOf } from '@/modules/dashboards/lib/chart'

export interface BarItem {
  key: string
  label: string
  count: number
}

interface BarListProps {
  items: BarItem[]
  caption: string
  emptyText: string
  total?: number
}

export function BarList({ items, caption, emptyText, total }: BarListProps) {
  const { locale } = useLocale()
  const largest = Math.max(0, ...items.map((item) => item.count))

  if (largest === 0) return <p className="text-sm text-muted">{emptyText}</p>

  return (
    <ol aria-label={caption} className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate">{item.label}</span>
            <span className="shrink-0 font-semibold tabular-nums">
              {formatNumber(item.count, locale)}
              {total !== undefined && (
                <span className="ml-2 font-normal text-muted">{formatPercent(shareOf(item.count, total), locale)}</span>
              )}
            </span>
          </div>
          <div aria-hidden className="h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-line-strong" style={{ width: `${shareOf(item.count, largest) * 100}%` }} />
          </div>
        </li>
      ))}
    </ol>
  )
}
