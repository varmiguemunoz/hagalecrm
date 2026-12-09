import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { captureService } from '@/modules/capture/services/capture.service'
import type { IntakeEventFilter } from '@/modules/capture/types/capture.types'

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
