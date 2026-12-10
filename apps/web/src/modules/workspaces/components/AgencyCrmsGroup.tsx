import { useQuery } from '@tanstack/react-query'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useT } from '@/modules/core/lib/i18n'
import { OptionGroup } from '@/modules/workspaces/components/OptionGroup'
import { WorkspaceOption } from '@/modules/workspaces/components/WorkspaceOption'
import { useCurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'
import { workspacesMessages } from '@/modules/workspaces/messages'
import { crmPath } from '@/modules/workspaces/lib/workspace-paths'
import { AgencyCrmsSkeleton } from '@/modules/workspaces/skeletons/AgencyCrmsSkeleton'
import { GroupNote } from '@/modules/workspaces/components/GroupNote'
import { AgencyCrmsLoadFailure } from '@/modules/workspaces/components/AgencyCrmsLoadFailure'

interface AgencyCrmsGroupProps {
  agencyId: string
  search: string
  onPick: () => void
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
      {crmsQuery.isPending && <AgencyCrmsSkeleton />}
      {crmsQuery.isError && <AgencyCrmsLoadFailure onRetry={() => crmsQuery.refetch()} />}
      {crmsQuery.isSuccess && crms.length === 0 && <GroupNote>{emptyNote}</GroupNote>}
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
      {total > crms.length && <GroupNote>{t('showingSome', { shown: crms.length, total })}</GroupNote>}
    </OptionGroup>
  )
}
