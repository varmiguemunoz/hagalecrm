import type { Role, TeamMember, WorkspaceRef } from '@hagalecrm/shared'
import { useState } from 'react'
import { LuChevronDown, LuUserMinus } from 'react-icons/lu'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMediumDate } from '@/modules/core/lib/format'
import { useChangeRole, useRemoveMember } from '@/modules/team/hooks/team.mutations'
import { teamMessages } from '@/modules/team/messages'
import type { Column } from '@/modules/core/types/table.types'

interface MembersTableProps {
  workspace: WorkspaceRef
  members: TeamMember[]
  roles: Role[]
  currentUserId: string | null
  isLoading: boolean
}

const ROLE_SELECT_CLASSES = 'h-9 appearance-none rounded-ui border border-line-strong bg-paper pr-8 pl-3 text-sm text-ink'

export function MembersTable({ workspace, members, roles, currentUserId, isLoading }: MembersTableProps) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const changeRole = useChangeRole(workspace)
  const removeMember = useRemoveMember(workspace)
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null)
  const displayName = (member: TeamMember) => member.name ?? member.email ?? t('noName')

  const roleSelect = (member: TeamMember) => (
    <span className="relative inline-flex">
      <select
        aria-label={t('roleOf', { name: displayName(member) })}
        value={member.role}
        onChange={(event) => changeRole.mutate({ userId: member.userId, role: event.target.value as Role })}
        className={ROLE_SELECT_CLASSES}
      >
        {roles.map((role) => (
          <option key={role} value={role}>
            {t(role)}
          </option>
        ))}
      </select>
      <LuChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted" />
    </span>
  )

  const confirmRemoval = () => {
    if (memberToRemove) removeMember.mutate({ userId: memberToRemove.userId, name: displayName(memberToRemove) })
    setMemberToRemove(null)
  }

  const columns: Column<TeamMember>[] = [
    {
      key: 'person',
      header: t('columnPerson'),
      wrap: true,
      cell: (member) => (
        <span className="flex flex-col">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
            {displayName(member)}
            {member.userId === currentUserId && <Badge>{t('you')}</Badge>}
            {member.source === 'agency' && <Badge>{t('fromAgency')}</Badge>}
          </span>
          {member.name && member.email && <span className="text-sm break-all text-muted">{member.email}</span>}
        </span>
      ),
    },
    {
      key: 'role',
      header: t('columnRole'),
      cell: (member) => (member.source === 'agency' ? <span title={t('managedByAgency')}>{t(member.role)}</span> : roleSelect(member)),
    },
    { key: 'since', header: t('columnSince'), cell: (member) => formatMediumDate(member.joinedAt, locale) },
    {
      key: 'actions',
      header: t('columnActions'),
      align: 'end',
      cell: (member) =>
        member.source === 'agency' ? null : (
          <Button
            variant="ghost"
            size="sm"
            icon={<LuUserMinus aria-hidden />}
            aria-label={t('removeLabel', { name: displayName(member) })}
            title={t('remove')}
            onClick={() => setMemberToRemove(member)}
          />
        ),
    },
  ]

  return (
    <>
      <DataTable
        caption={t('membersCaption')}
        columns={columns}
        rows={members}
        getRowKey={(member) => member.userId}
        isLoading={isLoading}
        emptyState={<p className="py-6 text-sm text-muted">{t('noMembers')}</p>}
        loadingRowCount={3}
      />
      <ConfirmDialog
        isOpen={memberToRemove !== null}
        tone="danger"
        title={t('removeTitle', { name: memberToRemove ? displayName(memberToRemove) : '' })}
        body={t('removeBody')}
        confirmLabel={t('remove')}
        onConfirm={confirmRemoval}
        onClose={() => setMemberToRemove(null)}
      />
    </>
  )
}
