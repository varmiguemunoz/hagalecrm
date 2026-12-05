import type { Membership } from '@hagalecrm/shared'
import { useSuspenseQuery } from '@tanstack/react-query'
import { LuChevronRight } from 'react-icons/lu'
import { Link } from 'react-router'
import { authQueries } from '@/modules/auth'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { workspacePath } from '@/modules/workspaces/lib/workspace-paths'
import { workspacesMessages } from '@/modules/workspaces/messages'

function agenciesFirst(first: Membership, second: Membership) {
  if (first.organizationType === second.organizationType) return first.organizationName.localeCompare(second.organizationName)
  return first.organizationType === 'agency' ? -1 : 1
}

export function SelectWorkspacePage() {
  const t = useT(workspacesMessages)
  const { data: me } = useSuspenseQuery(authQueries.me())
  const memberships = me.memberships.toSorted(agenciesFirst)

  return (
    <>
      <PageHeader title={t('selectTitle')} description={t('selectDescription')} />
      <ul className="max-w-2xl divide-y divide-line rounded-ui border border-line">
        {memberships.map((membership) => (
          <li key={membership.organizationId}>
            <Link
              to={workspacePath({ kind: membership.organizationType, id: membership.organizationId })}
              className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-sunken"
            >
              <span className="label-text w-16 shrink-0 text-muted">{t(membership.organizationType)}</span>
              <span className="min-w-0 flex-1 truncate font-semibold">{membership.organizationName}</span>
              <LuChevronRight aria-hidden className="size-4 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
