import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { usePageParams } from '@/modules/core/hooks/usePageParams'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import type { LeadListFilter } from '@/modules/leads/services/leads.service'

export interface LeadPanelFilters extends Record<string, string> {
  stage: string
  owner: string
  status: string
}

export function useLeadFilters() {
  const [search] = useSearchParamState('q')
  const [stageId] = useSearchParamState('stage')
  const [ownerId] = useSearchParamState('owner')
  const [status] = useSearchParamState('status')
  const pages = usePageParams()
  const patchSearchParams = useSearchParamsPatch()
  const debouncedSearch = useDebouncedValue(search.trim())

  const filter: LeadListFilter = {
    search: debouncedSearch,
    page: pages.page,
    pageSize: pages.pageSize,
    stageId,
    ownerId,
    status,
  }

  return {
    search,
    filter,
    hasFilters: Boolean(search || stageId || ownerId || status),
    panel: { stage: stageId, owner: ownerId, status } satisfies LeadPanelFilters,
    changeSearch: (value: string) => patchSearchParams({ q: value, page: '' }),
    applyPanel: (values: LeadPanelFilters) => patchSearchParams({ ...values, page: '' }),
    setPage: pages.setPage,
    setPageSize: pages.setPageSize,
  }
}
