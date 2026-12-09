import type { InvitationPreview } from '@hagalecrm/shared'
import { LuCalendarX, LuCircleSlash, LuMailCheck } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { useT } from '@/modules/core/lib/i18n'
import { teamMessages } from '@/modules/team/messages'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'

export function ClosedInvitation({ status }: { status: InvitationPreview['status'] }) {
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
