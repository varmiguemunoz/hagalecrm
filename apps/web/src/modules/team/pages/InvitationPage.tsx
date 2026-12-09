import { useQuery } from '@tanstack/react-query'
import { LuLink2Off } from 'react-icons/lu'
import { useParams } from 'react-router'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { useT } from '@/modules/core/lib/i18n'
import { teamQueries } from '@/modules/team/hooks/team.queries'
import { teamMessages } from '@/modules/team/messages'
import { InvitationSkeleton } from '@/modules/team/skeletons/InvitationSkeleton'
import { ClosedInvitation } from '@/modules/team/components/ClosedInvitation'
import { OpenInvitation } from '@/modules/team/components/OpenInvitation'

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
