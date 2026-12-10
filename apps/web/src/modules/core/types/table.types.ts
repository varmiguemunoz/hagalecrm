import type { ReactNode } from 'react'
import type { PAGE_SIZES } from '@/modules/core/lib/pagination'

export interface Column<Row> {
  key: string
  header: ReactNode
  cell: (row: Row) => ReactNode
  align?: 'start' | 'end'
  wrap?: boolean
}

export type PageSize = (typeof PAGE_SIZES)[number]
