import type { CreateLead, DiscardLead, Lead, UpdateLead } from '@hagalecrm/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { activitiesKeys } from '@/modules/activities'
import { useT } from '@/modules/core/lib/i18n'
import { leadsKeys } from '@/modules/leads/hooks/leads.queries'
import { leadPath, leadsPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'
import { leadsService } from '@/modules/leads/services/leads.service'

function useRememberLead(crmId: string) {
  const queryClient = useQueryClient()

  return async (lead: Lead) => {
    queryClient.setQueryData(leadsKeys.detail(crmId, lead.id), lead)
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: leadsKeys.lists(crmId) }),
      queryClient.invalidateQueries({ queryKey: activitiesKeys.timeline(crmId, lead.id) }),
      queryClient.invalidateQueries({ queryKey: activitiesKeys.recent(crmId) }),
    ])
  }
}

export function useCreateLead(crmId: string) {
  const t = useT(leadsMessages)
  const navigate = useNavigate()
  const rememberLead = useRememberLead(crmId)

  return useMutation({
    mutationFn: (lead: CreateLead) => leadsService.create(crmId, lead),
    onSuccess: async (lead) => {
      await rememberLead(lead)
      const openLead = () => void navigate(leadPath(crmId, lead.id))
      toast.success(t('leadCreated'), { action: { label: t('viewLead'), onClick: openLead } })
    },
  })
}

export function useUpdateLead(crmId: string, leadId: string) {
  const t = useT(leadsMessages)
  const queryClient = useQueryClient()
  const rememberLead = useRememberLead(crmId)
  const detailKey = leadsKeys.detail(crmId, leadId)

  return useMutation({
    mutationFn: (changes: UpdateLead) => leadsService.update(crmId, leadId, changes),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: detailKey })
      const previous = queryClient.getQueryData<Lead>(detailKey)
      queryClient.setQueryData<Lead>(detailKey, (current) => current && { ...current, ...changes })
      return { previous }
    },
    onError: (_error, _changes, context) => {
      queryClient.setQueryData(detailKey, context?.previous)
    },
    onSuccess: async (lead) => {
      await rememberLead(lead)
      toast.success(t('leadSaved'))
    },
  })
}

export function useDiscardLead(crmId: string, leadId: string) {
  const t = useT(leadsMessages)
  const rememberLead = useRememberLead(crmId)

  return useMutation({
    mutationFn: (discard: DiscardLead) => leadsService.discard(crmId, leadId, discard),
    onSuccess: async (lead) => {
      await rememberLead(lead)
      toast.success(t('leadDiscarded'))
    },
    onError: () => toast.error(t('actionFailed')),
  })
}

export function useRestoreLead(crmId: string, leadId: string) {
  const t = useT(leadsMessages)
  const rememberLead = useRememberLead(crmId)

  return useMutation({
    mutationFn: () => leadsService.restore(crmId, leadId),
    onSuccess: async (lead) => {
      await rememberLead(lead)
      toast.success(t('leadRestored'))
    },
    onError: () => toast.error(t('actionFailed')),
  })
}

export function useDeleteLead(crmId: string, leadId: string) {
  const t = useT(leadsMessages)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => leadsService.remove(crmId, leadId),
    onSuccess: async () => {
      await navigate(leadsPath(crmId))
      queryClient.removeQueries({ queryKey: leadsKeys.detail(crmId, leadId) })
      await queryClient.invalidateQueries({ queryKey: leadsKeys.lists(crmId) })
      toast.success(t('leadDeleted'))
    },
    onError: () => toast.error(t('actionFailed')),
  })
}
