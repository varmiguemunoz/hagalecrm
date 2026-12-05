import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import type { LeadListFilter } from '@/modules/leads/services/leads.service'

type FilterName = 'q' | 'stage' | 'owner' | 'status'

export function useLeadFilters() {
  const [search] = useSearchParamState('q')
  const [stageId] = useSearchParamState('stage')
  const [ownerId] = useSearchParamState('owner')
  const [status] = useSearchParamState('status')
  const [pageParam] = useSearchParamState('page')
  const patchSearchParams = useSearchParamsPatch()
  const debouncedSearch = useDebouncedValue(search.trim())

  const filter: LeadListFilter = {
    search: debouncedSearch,
    page: Math.max(1, Number(pageParam) || 1),
    stageId,
    ownerId,
    status,
  }

  return {
    search,
    filter,
    hasFilters: Boolean(search || stageId || ownerId || status),
    change: (name: FilterName, value: string) => patchSearchParams({ [name]: value, page: '' }),
    setPage: (page: number) => patchSearchParams({ page: String(page) }),
    clear: () => patchSearchParams({ q: '', stage: '', owner: '', status: '', page: '' }),
  }
}
