import type { BoardQuery } from '@hagalecrm/shared'
import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { leadsService } from '@/modules/leads/services/leads.service'
import { crmPeopleQuery } from '@/modules/workspaces'
import type { LeadListFilter } from '@/modules/leads/types/leads.types'

const ONE_MINUTE = 60_000

export const leadsKeys = {
  all: (crmId: string) => ['leads', crmId] as const,
  lists: (crmId: string) => ['leads', crmId, 'list'] as const,
  detail: (crmId: string, leadId: string) => ['leads', crmId, 'detail', leadId] as const,
  board: (crmId: string, filter: BoardQuery) => ['leads', crmId, 'list', 'board', filter] as const,
  stages: (crmId: string) => ['crm-stages', crmId] as const,
}

export const leadsQueries = {
  list: (crmId: string, filter: LeadListFilter) =>
    queryOptions({
      queryKey: [...leadsKeys.lists(crmId), filter],
      queryFn: () => leadsService.list(crmId, filter),
      placeholderData: keepPreviousData,
    }),

  detail: (crmId: string, leadId: string) =>
    queryOptions({
      queryKey: leadsKeys.detail(crmId, leadId),
      queryFn: () => leadsService.get(crmId, leadId),
    }),

  people: crmPeopleQuery,

  board: (crmId: string, filter: BoardQuery) =>
    queryOptions({
      queryKey: leadsKeys.board(crmId, filter),
      queryFn: () => leadsService.board(crmId, filter),
      placeholderData: keepPreviousData,
    }),

  stages: (crmId: string) =>
    queryOptions({
      queryKey: leadsKeys.stages(crmId),
      queryFn: () => leadsService.stages(crmId),
      staleTime: ONE_MINUTE,
    }),
}
