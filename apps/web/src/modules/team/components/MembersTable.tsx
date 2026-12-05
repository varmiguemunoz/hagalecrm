import type { Role, TeamMember, WorkspaceRef } from '@hagalecrm/shared'
import { useState } from 'react'
import { LuChevronDown, LuUserMinus } from 'react-icons/lu'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate } from '@/modules/core/utils/format'
import { useChangeRole, useRemoveMember } from '@/modules/team/hooks/team.mutations'
import { teamMessages } from '@/modules/team/messages'

interface MembersTableProps {
  workspace: WorkspaceRef
  members: TeamMember[]
  roles: Role[]
  currentUserId: string | null
  isLoading: boolean
}

const roleSelectClasses = 'h-9 appearance-none rounded-ui border border-line-strong bg-paper pr-8 pl-3 text-sm text-ink'

export function MembersTable({ workspace, members, roles, currentUserId, isLoading }: MembersTableProps) {
  const t = useT(teamMessages)
  const { locale } = useLocale()
  const changeRole = useChangeRole(workspace)
  const removeMember = useRemoveMember(workspace)
  const [memberToRemove, setMemberToRemove] = useState<TeamMember | null>(null)
  const displayName = (member: TeamMember) => member.name ?? member.email ?? t('noName')

  const confirmRemoval = () => {
    if (memberToRemove) removeMember.mutate({ userId: memberToRemove.userId, name: displayName(memberToRemove) })
    setMemberToRemove(null)
  }

  const columns: Column<TeamMember>[] = [
    {
      key: 'person',
      header: t('columnPerson'),
      cell: (member) => (
        <span className="flex flex-col">
          <span className="flex items-center gap-2 font-semibold">
            {displayName(member)}
            {member.userId === currentUserId && <Badge>{t('you')}</Badge>}
          </span>
          {member.name && member.email && <span className="text-sm text-muted">{member.email}</span>}
        </span>
      ),
    },
    {
      key: 'role',
      header: t('columnRole'),
      cell: (member) => (
        <span className="relative inline-flex">
          <select
            aria-label={t('roleOf', { name: displayName(member) })}
            value={member.role}
            onChange={(event) => changeRole.mutate({ userId: member.userId, role: event.target.value as Role })}
            className={roleSelectClasses}
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {t(role)}
              </option>
            ))}
          </select>
          <LuChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted" />
        </span>
      ),
    },
    { key: 'since', header: t('columnSince'), cell: (member) => formatLongDate(member.joinedAt, locale) },
    {
      key: 'actions',
      header: t('columnActions'),
      align: 'end',
      cell: (member) => (
        <Button
          variant="ghost"
          size="sm"
          icon={<LuUserMinus aria-hidden />}
          aria-label={t('removeLabel', { name: displayName(member) })}
          onClick={() => setMemberToRemove(member)}
        >
          {t('remove')}
        </Button>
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
        emptyState={null}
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
