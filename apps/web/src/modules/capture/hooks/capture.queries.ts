import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { EVENTS_PAGE_SIZE, nextEventsPage } from '@/modules/capture/lib/intake-events'
import { captureService } from '@/modules/capture/services/capture.service'
import { leadsQueries } from '@/modules/leads'
import type { IntakeStatusFilter } from '@/modules/capture/types/capture.types'

export const captureKeys = {
  webhook: (crmId: string) => ['capture', crmId, 'webhook'] as const,
  events: (crmId: string) => ['capture', crmId, 'events'] as const,
}

export const captureQueries = {
  webhook: (crmId: string) => queryOptions({ queryKey: captureKeys.webhook(crmId), queryFn: () => captureService.webhook(crmId) }),

  events: (crmId: string, status: IntakeStatusFilter) =>
    infiniteQueryOptions({
      queryKey: [...captureKeys.events(crmId), status],
      queryFn: ({ pageParam }) => captureService.events(crmId, { status, page: pageParam, pageSize: EVENTS_PAGE_SIZE }),
      initialPageParam: 1,
      getNextPageParam: nextEventsPage,
    }),

  hasLeads: (crmId: string) =>
    queryOptions({
      ...leadsQueries.list(crmId, { search: '', page: 1, pageSize: 1, stageId: '', ownerId: '', status: '' }),
      select: (page) => page.total > 0,
    }),
}
