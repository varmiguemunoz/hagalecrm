import type { ReactNode } from 'react'
import { useTallerThanViewport } from '@/modules/core/hooks/useTallerThanViewport'
import { cn } from '@/modules/core/lib/cn'
import type { Column } from '@/modules/core/types/table.types'
import { CardList } from '@/modules/core/components/table/CardList'
import { LoadingRows } from '@/modules/core/skeletons/LoadingRows'

interface DataTableProps<Row> {
  caption: string
  columns: Column<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  isLoading?: boolean
  isRefreshing?: boolean
  emptyState: ReactNode
  loadingRowCount?: number
  renderCard?: (row: Row) => ReactNode
}

const ALIGN_CLASSES = { start: 'text-start', end: 'text-end' }

export function DataTable<Row>(props: DataTableProps<Row>) {
  const { caption, columns, rows, getRowKey, isLoading = false, isRefreshing = false, emptyState, loadingRowCount = 5, renderCard } = props
  const { attach: attachTable, isTaller } = useTallerThanViewport()
  const isEmpty = !isLoading && rows.length === 0

  const table = (
    <div
      tabIndex={isTaller ? 0 : undefined}
      role={isTaller ? 'region' : undefined}
      aria-label={isTaller ? caption : undefined}
      className={cn(
        'overflow-x-auto rounded-ui border border-line',
        isTaller ? 'max-h-[70dvh] overflow-y-auto' : 'overflow-y-hidden',
        renderCard && 'max-md:hidden',
      )}
    >
      <table ref={attachTable} className="w-full min-w-xl border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 z-10 bg-surface">
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn('label-text px-4 py-3 font-normal text-muted', ALIGN_CLASSES[column.align ?? 'start'])}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody aria-busy={isLoading || isRefreshing} className={cn('transition-opacity', isRefreshing && 'opacity-60')}>
          {isLoading && <LoadingRows columnCount={columns.length} rowCount={loadingRowCount} />}
          {isEmpty && (
            <tr>
              <td colSpan={columns.length} className="px-4">
                {emptyState}
              </td>
            </tr>
          )}
          {!isLoading &&
            rows.map((row) => (
              <tr key={getRowKey(row)} className="border-b border-line transition-colors last:border-0 hover:bg-surface">
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 tabular-nums',
                      column.wrap ? 'min-w-44' : 'whitespace-nowrap',
                      ALIGN_CLASSES[column.align ?? 'start'],
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
  if (!renderCard) return table

  return (
    <>
      <CardList {...props} renderCard={renderCard} />
      {table}
    </>
  )
}
