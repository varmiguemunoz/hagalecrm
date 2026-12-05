import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { captureService, type IntakeEventFilter } from '@/modules/capture/services/capture.service'

export const captureKeys = {
  webhook: (crmId: string) => ['capture', crmId, 'webhook'] as const,
  events: (crmId: string) => ['capture', crmId, 'events'] as const,
}

export const captureQueries = {
  webhook: (crmId: string) => queryOptions({ queryKey: captureKeys.webhook(crmId), queryFn: () => captureService.webhook(crmId) }),

  events: (crmId: string, filter: IntakeEventFilter) =>
    queryOptions({
      queryKey: [...captureKeys.events(crmId), filter],
      queryFn: () => captureService.events(crmId, filter),
      placeholderData: keepPreviousData,
    }),
}
