import type { AgencyCrmDetail, CreateAgencyCrm, CrmAgreement, OrganizationStatus } from '@hagalecrm/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { agencyCrmsKeys } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { agencyCrmAgreementPath, agencyCrmPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { agencyCrmsService } from '@/modules/agency-crms/services/agency-crms.service'
import { useT } from '@/modules/core/lib/i18n'
import { refreshAgencyWorkspaces, refreshCrmWorkspace } from '@/modules/workspaces'

function useRefreshAgencyCrms(agencyId: string) {
  const queryClient = useQueryClient()

  return async (crmId?: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: agencyCrmsKeys.all(agencyId) }),
      refreshAgencyWorkspaces(agencyId),
      crmId ? refreshCrmWorkspace(crmId) : undefined,
    ])
  }
}

export function useCreateAgencyCrm(agencyId: string) {
  const t = useT(agencyCrmsMessages)
  const navigate = useNavigate()
  const refresh = useRefreshAgencyCrms(agencyId)

  return useMutation({
    mutationFn: (crm: CreateAgencyCrm) => agencyCrmsService.create(agencyId, crm),
    onSuccess: async (crm) => {
      await refresh()
      toast.success(t('crmCreated'))
      await navigate(agencyCrmAgreementPath(agencyId, crm.id))
    },
  })
}

export function useChangeCrmStatus(agencyId: string, crm: AgencyCrmDetail) {
  const t = useT(agencyCrmsMessages)
  const queryClient = useQueryClient()
  const refresh = useRefreshAgencyCrms(agencyId)
  const detailKey = agencyCrmsKeys.detail(agencyId, crm.id)

  return useMutation({
    mutationFn: (status: OrganizationStatus) => agencyCrmsService.update(agencyId, crm.id, { status }),
    onMutate: async (status) => {
      await queryClient.cancelQueries({ queryKey: detailKey })
      const previous = queryClient.getQueryData<AgencyCrmDetail>(detailKey)
      queryClient.setQueryData<AgencyCrmDetail>(detailKey, (current) => current && { ...current, status })
      return { previous }
    },
    onError: (_error, _status, context) => {
      queryClient.setQueryData(detailKey, context?.previous)
      toast.error(t('statusFailed'))
    },
    onSuccess: (updated) => {
      toast.success(t(updated.status === 'active' ? 'crmResumed' : 'crmPaused', { name: updated.name }))
    },
    onSettled: () => refresh(crm.id),
  })
}

export function useSaveAgreement(agencyId: string, crmId: string) {
  const t = useT(agencyCrmsMessages)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const refresh = useRefreshAgencyCrms(agencyId)
  const detailKey = agencyCrmsKeys.detail(agencyId, crmId)

  return useMutation({
    mutationFn: (agreement: CrmAgreement) => agencyCrmsService.saveAgreement(agencyId, crmId, agreement),
    onSuccess: async (agreement) => {
      queryClient.setQueryData<AgencyCrmDetail>(detailKey, (current) => current && { ...current, agreement })
      toast.success(t('agreementSaved'))
      await navigate(agencyCrmPath(agencyId, crmId))
      await refresh()
    },
  })
}
