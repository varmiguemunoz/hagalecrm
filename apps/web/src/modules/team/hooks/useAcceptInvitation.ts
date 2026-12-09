import type { InvitationPreview } from '@hagalecrm/shared'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useT } from '@/modules/core/lib/i18n'
import { teamMessages } from '@/modules/team/messages'
import { teamService } from '@/modules/team/services/team.service'
import { refreshMyWorkspaces, workspacePath } from '@/modules/workspaces'

export function useAcceptInvitation(token: string, invitation: InvitationPreview) {
  const t = useT(teamMessages)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => teamService.acceptInvitation(token),
    onSuccess: async (workspace) => {
      await refreshMyWorkspaces()
      toast.success(t('welcome', { organization: invitation.organizationName }))
      await navigate(workspacePath(workspace), { replace: true })
    },
  })
}
