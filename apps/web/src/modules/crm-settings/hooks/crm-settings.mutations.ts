import { useClerk } from '@clerk/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { authQueries } from '@/modules/auth'
import { useT } from '@/modules/core/lib/i18n'
import { nextWorkspace } from '@/modules/crm-settings/lib/next-workspace'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { crmSettingsService } from '@/modules/crm-settings/services/crm-settings.service'
import { refreshAgencyWorkspaces, refreshMyWorkspaces, type CurrentWorkspace, workspacePath } from '@/modules/workspaces'

const SIGN_IN_PATH = '/sign-in'

export function useDeleteCrm(crm: CurrentWorkspace) {
  const t = useT(crmSettingsMessages)
  const clerk = useClerk()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const leaveDeletedCrm = async () => {
    await refreshMyWorkspaces()
    if (crm.parentAgencyId) await refreshAgencyWorkspaces(crm.parentAgencyId)
    const me = await queryClient.fetchQuery(authQueries.me())
    const next = nextWorkspace(me.memberships)
    if (!next) return clerk.signOut({ redirectUrl: SIGN_IN_PATH })

    toast.success(t('deleted', { name: crm.name }))
    await navigate(workspacePath(next), { replace: true })
  }

  return useMutation({
    mutationFn: () => crmSettingsService.deleteCrm(crm.id),
    onSuccess: leaveDeletedCrm,
    onError: () => toast.error(t('deleteFailed')),
  })
}
