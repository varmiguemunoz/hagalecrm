import { queryOptions } from '@tanstack/react-query'
import { conversionsService } from '@/modules/conversions/services/conversions.service'

export const conversionsKeys = {
  metaStatus: (crmId: string) => ['conversions', crmId, 'meta'] as const,
}

export const conversionsQueries = {
  metaStatus: (crmId: string) =>
    queryOptions({ queryKey: conversionsKeys.metaStatus(crmId), queryFn: () => conversionsService.metaStatus(crmId) }),
}
