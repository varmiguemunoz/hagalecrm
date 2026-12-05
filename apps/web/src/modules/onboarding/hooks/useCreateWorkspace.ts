import type { WorkspaceRef } from '@hagalecrm/shared'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { readApiErrorCode } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { onboardingMessages } from '@/modules/onboarding/messages'
import { refreshMyWorkspaces, workspacePath } from '@/modules/workspaces'

export function useCreateWorkspace<Input>(create: (input: Input) => Promise<WorkspaceRef>, successMessage: string) {
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: create,
    onSuccess: async (workspace) => {
      await refreshMyWorkspaces()
      toast.success(successMessage)
      await navigate(workspacePath(workspace), { replace: true })
    },
  })

  return mutation
}

export function useCreateFailureMessage(error: unknown) {
  const t = useT(onboardingMessages)
  if (!error) return undefined
  return readApiErrorCode(error) === 'CONFLICT' ? t('alreadyOnboarded') : t('createFailed')
}
