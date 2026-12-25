import type { ReactNode } from 'react'
import { cn } from '@/modules/core/lib/cn'
import { LoadingCards } from '@/modules/core/skeletons/LoadingCards'

interface CardListProps<Row> {
  caption: string
  rows: Row[]
  getRowKey: (row: Row) => string
  renderCard: (row: Row) => ReactNode
  isLoading?: boolean
  isRefreshing?: boolean
  emptyState: ReactNode
  loadingRowCount?: number
}

export function CardList<Row>(props: CardListProps<Row>) {
  const { caption, rows, getRowKey, renderCard, isLoading = false, isRefreshing = false, emptyState, loadingRowCount = 5 } = props
  const isEmpty = !isLoading && rows.length === 0

  if (isEmpty) return <div className="rounded-ui border border-line px-4 md:hidden">{emptyState}</div>

  return (
    <ul
      aria-label={caption}
      aria-busy={isLoading || isRefreshing}
      className={cn('divide-y divide-line rounded-ui border border-line transition-opacity md:hidden', isRefreshing && 'opacity-60')}
    >
      {isLoading ? <LoadingCards cardCount={loadingRowCount} /> : rows.map((row) => <li key={getRowKey(row)}>{renderCard(row)}</li>)}
    </ul>
  )
}
