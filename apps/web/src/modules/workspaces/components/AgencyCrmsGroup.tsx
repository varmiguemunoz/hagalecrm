import { useQuery } from '@tanstack/react-query'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'
import { OptionGroup } from '@/modules/workspaces/components/OptionGroup'
import { WorkspaceOption } from '@/modules/workspaces/components/WorkspaceOption'
import { useCurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'
import { workspacesMessages } from '@/modules/workspaces/messages'
import { crmPath } from '@/modules/workspaces/lib/workspace-paths'

interface AgencyCrmsGroupProps {
  agencyId: string
  search: string
  onPick: () => void
}

function LoadingRows() {
  return (
    <li className="flex flex-col gap-1 px-2 py-1">
      <Skeleton className="h-7" />
      <Skeleton className="h-7 w-4/5" />
      <Skeleton className="h-7 w-3/5" />
    </li>
  )
}

function Note({ children }: { children: string }) {
  return <li className="px-2 py-1.5 text-sm text-muted">{children}</li>
}

function LoadFailure({ onRetry }: { onRetry: () => void }) {
  const t = useT(workspacesMessages)
  const tCore = useT(coreMessages)

  return (
    <li className="flex items-center justify-between gap-2 py-1 pl-2">
      <span className="text-sm text-muted">{t('clientCrmsError')}</span>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        {tCore('retry')}
      </Button>
    </li>
  )
}

export function AgencyCrmsGroup({ agencyId, search, onPick }: AgencyCrmsGroupProps) {
  const t = useT(workspacesMessages)
  const workspace = useCurrentWorkspace()
  const debouncedSearch = useDebouncedValue(search.trim())
  const crmsQuery = useQuery(workspacesQueries.agencyCrms(agencyId, { search: debouncedSearch, page: 1 }))

  const crms = crmsQuery.data?.items ?? []
  const total = crmsQuery.data?.total ?? 0
  const emptyNote = debouncedSearch ? t('noResults', { search: debouncedSearch }) : t('noClientCrms')

  return (
    <OptionGroup title={t('clientCrms')}>
      {crmsQuery.isPending && <LoadingRows />}
      {crmsQuery.isError && <LoadFailure onRetry={() => crmsQuery.refetch()} />}
      {crmsQuery.isSuccess && crms.length === 0 && <Note>{emptyNote}</Note>}
      {crms.map((crm) => (
        <WorkspaceOption
          key={crm.id}
          to={crmPath(crm.id)}
          name={crm.name}
          isCurrent={workspace.id === crm.id}
          isInactive={crm.status === 'inactive'}
          onPick={onPick}
        />
      ))}
      {total > crms.length && <Note>{t('showingSome', { shown: crms.length, total })}</Note>}
    </OptionGroup>
  )
}
