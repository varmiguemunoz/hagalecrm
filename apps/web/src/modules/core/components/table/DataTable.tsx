import type { ReactNode } from 'react'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { cn } from '@/modules/core/utils/cn'

export interface Column<Row> {
  key: string
  header: string
  cell: (row: Row) => ReactNode
  align?: 'start' | 'end'
}

interface DataTableProps<Row> {
  caption: string
  columns: Column<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  isLoading?: boolean
  isRefreshing?: boolean
  emptyState: ReactNode
  loadingRowCount?: number
}

const alignClasses = { start: 'text-start', end: 'text-end' }

function LoadingRows({ columnCount, rowCount }: { columnCount: number; rowCount: number }) {
  return Array.from({ length: rowCount }, (_, rowIndex) => (
    <tr key={rowIndex} className="border-b border-line last:border-0">
      {Array.from({ length: columnCount }, (_, cellIndex) => (
        <td key={cellIndex} className="px-4 py-3.5">
          <Skeleton className="h-4 w-3/4" />
        </td>
      ))}
    </tr>
  ))
}

export function DataTable<Row>(props: DataTableProps<Row>) {
  const { caption, columns, rows, getRowKey, isLoading = false, isRefreshing = false, emptyState, loadingRowCount = 5 } = props
  const isEmpty = !isLoading && rows.length === 0

  return (
    <div className="overflow-x-auto rounded-ui border border-line">
      <table className="w-full min-w-xl border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface">
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn('label-text px-4 py-3 font-normal text-muted', alignClasses[column.align ?? 'start'])}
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
                  <td key={column.key} className={cn('px-4 py-3 whitespace-nowrap tabular-nums', alignClasses[column.align ?? 'start'])}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
