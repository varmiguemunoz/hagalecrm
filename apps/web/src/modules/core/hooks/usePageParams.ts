import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { DEFAULT_PAGE_SIZE, readPage, readPageSize } from '@/modules/core/lib/pagination'
import type { PageSize } from '@/modules/core/types/table.types'

export function usePageParams() {
  const [pageParam] = useSearchParamState('page')
  const [sizeParam] = useSearchParamState('size')
  const patchSearchParams = useSearchParamsPatch()

  return {
    page: readPage(pageParam),
    pageSize: readPageSize(sizeParam),
    setPage: (page: number) => patchSearchParams({ page: String(page) }),
    setPageSize: (size: PageSize) => patchSearchParams({ size: size === DEFAULT_PAGE_SIZE ? '' : String(size), page: '' }),
  }
}
