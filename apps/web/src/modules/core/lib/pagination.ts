import type { PageSize } from '@/modules/core/types/table.types'

export function countPages(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize))
}

export function describeRange(page: number, pageSize: number, total: number) {
  if (total === 0) return { from: 0, to: 0 }
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return { from, to }
}

export const PAGE_SIZES = [15, 25, 50] as const
export const DEFAULT_PAGE_SIZE: PageSize = 15

export function readPageSize(value: string): PageSize {
  return PAGE_SIZES.find((size) => String(size) === value) ?? DEFAULT_PAGE_SIZE
}

export function readPage(value: string) {
  return Math.max(1, Number(value) || 1)
}
