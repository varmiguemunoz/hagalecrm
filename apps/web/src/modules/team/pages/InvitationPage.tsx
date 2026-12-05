import { useClerk } from '@clerk/react'
import type { InvitationPreview } from '@hagalecrm/shared'
import { useMutation, useQuery } from '@tanstack/react-query'
import { LuCalendarX, LuCircleSlash, LuLink2Off, LuMailCheck, LuUsers } from 'react-icons/lu'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { useSignedIn } from '@/modules/auth'
import { FormError } from '@/modules/core/components/form/FormError'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button, ButtonLink } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { readApiErrorReason } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { teamQueries } from '@/modules/team/hooks/team.queries'
import { teamMessages } from '@/modules/team/messages'
import { teamService } from '@/modules/team/services/team.service'
import { refreshMyWorkspaces, workspacePath } from '@/modules/workspaces'

function InvitationSkeleton() {
  return (
    <div className="flex max-w-xl flex-col gap-4 py-8">
      <Skeleton className="h-10 w-3/4" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-10 w-48" />
    </div>
  )
}

function ClosedInvitation({ status }: { status: InvitationPreview['status'] }) {
  const t = useT(teamMessages)
  const goToApp = (
    <ButtonLink to="/" variant="secondary">
      {t('goToApp')}
    </ButtonLink>
  )

  if (status === 'expired') {
    return (
      <StateMessage
        headingLevel="h1"
        icon={<LuCalendarX aria-hidden className="size-5" />}
        title={t('invitationExpiredTitle')}
        body={t('invitationExpiredBody')}
      />
    )
  }
  if (status === 'revoked') {
    return (
      <StateMessage
        headingLevel="h1"
        icon={<LuCircleSlash aria-hidden className="size-5" />}
        title={t('invitationRevokedTitle')}
        body={t('invitationRevokedBody')}
      />
    )
  }
  return (
    <StateMessage
      headingLevel="h1"
      icon={<LuMailCheck aria-hidden className="size-5" />}
      title={t('invitationAcceptedTitle')}
      body={t('invitationAcceptedBody')}
      action={goToApp}
    />
  )
}

function useAcceptInvitation(token: string, invitation: InvitationPreview) {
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

function OpenInvitation({ token, invitation }: { token: string; invitation: InvitationPreview }) {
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

export function InvitationPage() {
  const t = useT(teamMessages)
  const { token = '' } = useParams()
  const invitationQuery = useQuery(teamQueries.invitation(token))

  if (invitationQuery.isPending) return <InvitationSkeleton />
  if (invitationQuery.isError) {
    return (
      <StateMessage
        headingLevel="h1"
        icon={<LuLink2Off aria-hidden className="size-5" />}
        title={t('invitationNotFoundTitle')}
        body={t('invitationNotFoundBody')}
      />
    )
  }
  if (invitationQuery.data.status !== 'pending') return <ClosedInvitation status={invitationQuery.data.status} />
  return <OpenInvitation token={token} invitation={invitationQuery.data} />
}
