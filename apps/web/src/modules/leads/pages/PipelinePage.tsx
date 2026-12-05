import { UNASSIGNED_OWNER } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useSearchParamState } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { BoardColumnSkeleton } from '@/modules/leads/components/BoardColumn'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { PipelineBoard } from '@/modules/leads/components/PipelineBoard'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadsMessages } from '@/modules/leads/messages'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

const SKELETON_COLUMNS = 4

function BoardSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: SKELETON_COLUMNS }, (_, index) => (
        <BoardColumnSkeleton key={index} />
      ))}
    </div>
  )
}

export function PipelinePage() {
  const t = useT(pipelineMessages)
  const tLeads = useT(leadsMessages)
  const crm = useCurrentWorkspace()
  const [search, setSearch] = useSearchParamState('q')
  const [ownerId, setOwnerId] = useSearchParamState('owner')
  const filter = { search: useDebouncedValue(search.trim()), ownerId }
  const boardQuery = useQuery(leadsQueries.board(crm.id, filter))
  const { people, stages, personName } = useCrmDirectory(crm.id)
  const ownerName = (userId: string | null) => (userId ? personName(userId) : null)

  const ownerOptions = [
    { value: '', label: tLeads('allOwners') },
    { value: UNASSIGNED_OWNER, label: tLeads('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />

      <div className="flex flex-col gap-4">
        <search aria-label={tLeads('filters')} className="flex flex-wrap items-center gap-3">
          <SearchInput label={tLeads('searchLeads')} value={search} onValueChange={setSearch} className="w-full sm:w-80" />
          <FilterSelect label={tLeads('filterOwner')} value={ownerId} options={ownerOptions} onChange={setOwnerId} />
        </search>

        {boardQuery.isError && !boardQuery.data && (
          <StateMessage
            tone="danger"
            icon={<LuTriangleAlert aria-hidden className="size-5" />}
            title={t('loadFailedTitle')}
            body={t('loadFailedBody')}
            action={
              <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => boardQuery.refetch()}>
                {t('retry')}
              </Button>
            }
          />
        )}
        {boardQuery.isPending && <BoardSkeleton />}
        {boardQuery.data && (
          <PipelineBoard crmId={crm.id} stages={stages} columns={boardQuery.data} filter={filter} ownerName={ownerName} />
        )}
      </div>
    </>
  )
}
