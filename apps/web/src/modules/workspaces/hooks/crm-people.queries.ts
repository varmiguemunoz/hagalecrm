import { crmPeopleSchema } from '@hagalecrm/shared'
import { queryOptions } from '@tanstack/react-query'
import { http } from '@/modules/core/lib/http'

const ONE_MINUTE = 60_000

export const crmPeopleQuery = (crmId: string) =>
  queryOptions({
    queryKey: ['crm-people', crmId],
    queryFn: async () => crmPeopleSchema.parse((await http.get(`/crms/${crmId}/people`)).data).people,
    staleTime: ONE_MINUTE,
  })
