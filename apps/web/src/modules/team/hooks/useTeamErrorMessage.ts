import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { teamMessages } from '@/modules/team/messages'

export function useTeamErrorMessage() {
  const t = useT(teamMessages)

  return (error: unknown) => {
    const reason = readApiErrorReason(error)
    if (reason === 'already_member') return t('alreadyMember')
    if (reason === 'last_owner') return t('lastOwner')
    if (reason === 'role_mismatch') return t('roleMismatch')
    return t('actionFailed')
  }
}
