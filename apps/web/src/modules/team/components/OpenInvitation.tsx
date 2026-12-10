import { useClerk } from '@clerk/react'
import type { InvitationPreview } from '@hagalecrm/shared'
import { LuUsers } from 'react-icons/lu'
import { useSignedIn } from '@/modules/auth'
import { FormError } from '@/modules/core/components/form/FormError'
import { Button } from '@/modules/core/design-system/Button'
import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { teamMessages } from '@/modules/team/messages'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { useAcceptInvitation } from '@/modules/team/hooks/useAcceptInvitation'

export function OpenInvitation({ token, invitation }: { token: string; invitation: InvitationPreview }) {
  const t = useT(teamMessages)
  const clerk = useClerk()
  const { isLoaded, isSignedIn } = useSignedIn()
  const acceptInvitation = useAcceptInvitation(token, invitation)
  const invitationPath = `/invitations/${token}`
  const redirect = encodeURIComponent(invitationPath)
  const isWrongAccount = readApiErrorReason(acceptInvitation.error) === 'email_mismatch'

  const signedOutActions = (
    <div className="flex flex-wrap gap-3">
      <ButtonLink to={`/sign-up?redirect=${redirect}`}>{t('createAccount')}</ButtonLink>
      <ButtonLink to={`/sign-in?redirect=${redirect}`} variant="secondary">
        {t('haveAccount')}
      </ButtonLink>
    </div>
  )

  const signedInActions = (
    <div className="flex flex-col items-start gap-4">
      <FormError
        message={
          acceptInvitation.isError ? (isWrongAccount ? t('emailMismatch', { email: invitation.email }) : t('actionFailed')) : undefined
        }
      />
      <div className="flex flex-wrap gap-3">
        <Button isLoading={acceptInvitation.isPending} onClick={() => acceptInvitation.mutate()}>
          {t('acceptInvitation')}
        </Button>
        {isWrongAccount && (
          <Button variant="secondary" onClick={() => clerk.signOut({ redirectUrl: invitationPath })}>
            {t('signOutAndSwitch')}
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <div className="flex max-w-xl flex-col items-start gap-6 py-8">
      <span className="grid size-10 place-items-center rounded-full bg-sunken text-ink">
        <LuUsers aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col gap-3">
        <h1 className="title-display text-page-title text-balance">
          {t('invitationTitle', { organization: invitation.organizationName })}
        </h1>
        <p>{t('invitationBody', { inviter: invitation.inviterName ?? t('someone'), role: t(invitation.role) })}</p>
        <p className="text-sm text-muted">{t('invitationFor', { email: invitation.email })}</p>
      </div>
      {isLoaded && (isSignedIn ? signedInActions : signedOutActions)}
    </div>
  )
}
