import type { Role, WorkspaceRef } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuRotateCcw, LuTriangleAlert, LuUserPlus } from 'react-icons/lu'
import { authQueries } from '@/modules/auth'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { InvitationsTable } from '@/modules/team/components/InvitationsTable'
import { InviteMembersModal } from '@/modules/team/components/InviteMembersModal'
import { MembersTable } from '@/modules/team/components/MembersTable'
import { teamQueries } from '@/modules/team/hooks/team.queries'
import { teamMessages } from '@/modules/team/messages'

interface TeamPanelProps {
  workspace: WorkspaceRef
  roles: Role[]
  title: string
  description: string
}

export function TeamPanel({ workspace, roles, title, description }: TeamPanelProps) {
  const t = useT(teamMessages)
  const teamQuery = useQuery(teamQueries.team(workspace))
  const { data: me } = useQuery(authQueries.me())
  const [isInviting, setIsInviting] = useState(false)

  if (teamQuery.isError) {
    return (
      <>
        <PageHeader title={title} description={description} />
        <StateMessage
          tone="danger"
          icon={<LuTriangleAlert aria-hidden className="size-5" />}
          title={t('loadFailedTitle')}
          body={t('loadFailedBody')}
          action={
            <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => teamQuery.refetch()}>
              {t('retry')}
            </Button>
          }
        />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button icon={<LuUserPlus aria-hidden />} onClick={() => setIsInviting(true)}>
            {t('inviteMembers')}
          </Button>
        }
      />
      <InviteMembersModal workspace={workspace} roles={roles} isOpen={isInviting} onClose={() => setIsInviting(false)} />
      <div className="flex flex-col gap-12">
        <section aria-labelledby="members-title" className="flex flex-col gap-4">
          <h2 id="members-title" className="title-display text-section-title">
            {t('membersTitle')}
          </h2>
          <MembersTable
            workspace={workspace}
            members={teamQuery.data?.members ?? []}
            roles={roles}
            currentUserId={me?.user.id ?? null}
            isLoading={teamQuery.isPending}
          />
        </section>
        {teamQuery.isSuccess && (
          <section aria-labelledby="invitations-title" className="flex flex-col gap-4">
            <h2 id="invitations-title" className="title-display text-section-title">
              {t('invitationsTitle')}
            </h2>
            <InvitationsTable workspace={workspace} invitations={teamQuery.data.invitations} />
          </section>
        )}
      </div>
    </>
  )
}
