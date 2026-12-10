import type { PendingInvitation, WorkspaceRef } from '@hagalecrm/shared'
import { LuX } from 'react-icons/lu'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMediumDate } from '@/modules/core/lib/format'
import { useRevokeInvitation } from '@/modules/team/hooks/team.mutations'
import { teamMessages } from '@/modules/team/messages'
import type { Column } from '@/modules/core/types/table.types'

export function InvitationsTable({ workspace, invitations }: { workspace: WorkspaceRef; invitations: PendingInvitation[] }) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const revokeInvitation = useRevokeInvitation(workspace)

  if (invitations.length === 0) return <p className="text-sm text-muted">{t('noInvitations')}</p>

  const columns: Column<PendingInvitation>[] = [
    {
      key: 'email',
      header: t('email'),
      wrap: true,
      cell: (invitation) => <span className="font-semibold break-all">{invitation.email}</span>,
    },
    { key: 'role', header: t('columnRole'), cell: (invitation) => t(invitation.role) },
    {
      key: 'expires',
      header: t('columnExpires'),
      cell: (invitation) =>
        invitation.isExpired ? <Badge tone="warning">{t('expired')}</Badge> : formatMediumDate(invitation.expiresAt, locale),
    },
    {
      key: 'actions',
      header: t('columnActions'),
      align: 'end',
      cell: (invitation) => (
        <Button
          variant="ghost"
          size="sm"
          icon={<LuX aria-hidden />}
          aria-label={t('cancelInvitationLabel', { email: invitation.email })}
          onClick={() => revokeInvitation.mutate(invitation.id)}
        >
          {t('cancelInvitation')}
        </Button>
      ),
    },
  ]

  return (
    <DataTable
      caption={t('invitationsCaption')}
      columns={columns}
      rows={invitations}
      getRowKey={(invitation) => invitation.id}
      emptyState={null}
    />
  )
}
