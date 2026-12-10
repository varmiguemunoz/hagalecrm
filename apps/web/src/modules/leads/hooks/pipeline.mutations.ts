import type { BoardColumn, BoardQuery, Lead, MoveLead, StageDraft } from '@hagalecrm/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { activitiesKeys } from '@/modules/activities'
import { useT } from '@/modules/core/lib/i18n'
import { leadsKeys } from '@/modules/leads/hooks/leads.queries'
import { moveBetweenColumns } from '@/modules/leads/lib/board'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { leadsService } from '@/modules/leads/services/leads.service'
import type { BoardMove } from '@/modules/leads/types/leads.types'

export function useMoveLead(crmId: string, filter: BoardQuery) {
  const t = useT(pipelineMessages)
  const queryClient = useQueryClient()
  const boardKey = leadsKeys.board(crmId, filter)

  return useMutation({
    mutationFn: ({ lead, stageId, valueCents }: BoardMove) => leadsService.move(crmId, lead.id, { stageId, valueCents }),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: boardKey })
      const previous = queryClient.getQueryData<BoardColumn[]>(boardKey)
      queryClient.setQueryData<BoardColumn[]>(boardKey, (columns) => columns && moveBetweenColumns(columns, variables))
      return { previous }
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(boardKey, context?.previous)
      toast.error(t('moveFailed'))
    },
    onSuccess: (lead) => {
      queryClient.setQueryData(leadsKeys.detail(crmId, lead.id), lead)
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.timeline(crmId, lead.id) })
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.recent(crmId) })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: leadsKeys.lists(crmId) }),
  })
}

export function useMoveLeadFromDetail(crmId: string, leadId: string) {
  const t = useT(pipelineMessages)
  const queryClient = useQueryClient()
  const detailKey = leadsKeys.detail(crmId, leadId)

  return useMutation({
    mutationFn: (move: MoveLead) => leadsService.move(crmId, leadId, move),
    onMutate: async ({ stageId }) => {
      await queryClient.cancelQueries({ queryKey: detailKey })
      const previous = queryClient.getQueryData<Lead>(detailKey)
      queryClient.setQueryData<Lead>(detailKey, (lead) => lead && { ...lead, stageId })
      return { previous }
    },
    onError: (_error, _move, context) => {
      queryClient.setQueryData(detailKey, context?.previous)
      toast.error(t('moveFailed'))
    },
    onSuccess: (lead) => {
      queryClient.setQueryData(detailKey, lead)
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.timeline(crmId, lead.id) })
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.recent(crmId) })
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: leadsKeys.lists(crmId) }),
  })
}

export function useSaveStages(crmId: string) {
  const t = useT(pipelineMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (stages: StageDraft[]) => leadsService.saveStages(crmId, stages),
    onSuccess: async (stages) => {
      queryClient.setQueryData(leadsKeys.stages(crmId), stages)
      await queryClient.invalidateQueries({ queryKey: leadsKeys.all(crmId) })
      toast.success(t('stagesSaved'))
    },
  })
}
