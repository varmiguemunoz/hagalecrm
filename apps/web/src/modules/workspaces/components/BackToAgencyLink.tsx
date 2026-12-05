import { useSuspenseQuery } from '@tanstack/react-query'
import { LuArrowLeft } from 'react-icons/lu'
import { Link } from 'react-router'
import { authQueries } from '@/modules/auth'
import { useT } from '@/modules/core/lib/i18n'
import { useCurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { agencyPath } from '@/modules/workspaces/lib/workspace-paths'
import { workspacesMessages } from '@/modules/workspaces/messages'

export function BackToAgencyLink() {
  const t = useT(workspacesMessages)
  const workspace = useCurrentWorkspace()
  const { data: me } = useSuspenseQuery(authQueries.me())

  const agencyId = workspace.kind === 'crm' ? workspace.parentAgencyId : null
  const isAgencyMember = me.memberships.some(
    (membership) => membership.organizationType === 'agency' && membership.organizationId === agencyId,
  )
  if (!agencyId || !isAgencyMember) return null

  return (
    <Link
      to={agencyPath(agencyId)}
      className="flex h-9 items-center gap-2 rounded-ui px-3 text-sm text-rail-muted transition-colors hover:bg-rail-raised hover:text-rail-ink"
    >
      <LuArrowLeft aria-hidden className="size-4" />
      {t('backToAgency')}
    </Link>
  )
}
