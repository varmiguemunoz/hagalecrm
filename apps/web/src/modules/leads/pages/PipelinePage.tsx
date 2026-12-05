import { UNASSIGNED_OWNER } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuRotateCcw, LuSlidersHorizontal, LuTriangleAlert } from 'react-icons/lu'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useSearchParamState } from '@/modules/core/hooks/useSearchParamState'
import { useT } from '@/modules/core/lib/i18n'
import { BoardColumnSkeleton } from '@/modules/leads/components/BoardColumn'
import { FiltersButton } from '@/modules/core/components/filters/FiltersButton'
import { FiltersDrawer } from '@/modules/core/components/filters/FiltersDrawer'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { useFiltersPanel } from '@/modules/core/hooks/useFiltersPanel'
import { PipelineBoard } from '@/modules/leads/components/PipelineBoard'
import { StagesEditorModal } from '@/modules/leads/components/StagesEditorModal'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import { leadsMessages } from '@/modules/leads/messages'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { useCurrentWorkspace, usePermission } from '@/modules/workspaces'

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
  const canEditStages = usePermission('crm:settings:manage')
  const [isEditingStages, setIsEditingStages] = useState(false)
  const [search, setSearch] = useSearchParamState('q')
  const [ownerId, setOwnerId] = useSearchParamState('owner')
  const filter = { search: useDebouncedValue(search.trim()), ownerId }
  const boardQuery = useQuery(leadsQueries.board(crm.id, filter))
  const { people, stages, personName } = useCrmDirectory(crm.id)
  const ownerName = (userId: string | null) => (userId ? personName(userId) : null)
  const panel = useFiltersPanel({ owner: ownerId }, (values) => setOwnerId(values.owner))

  const ownerOptions = [
    { value: '', label: tLeads('allOwners') },
    { value: UNASSIGNED_OWNER, label: tLeads('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={
          canEditStages && (
            <Button variant="secondary" icon={<LuSlidersHorizontal aria-hidden />} onClick={() => setIsEditingStages(true)}>
              {t('editStages')}
            </Button>
          )
        }
      />
      <StagesEditorModal crmId={crm.id} isOpen={isEditingStages} onClose={() => setIsEditingStages(false)} />

      <div className="flex flex-col gap-4">
        <search aria-label={tLeads('filters')} className="flex items-center gap-3">
          <SearchInput label={tLeads('searchLeads')} value={search} onValueChange={setSearch} className="w-full sm:w-80" />
          <FiltersButton activeCount={panel.activeCount} onClick={panel.open} />
          <FiltersDrawer isOpen={panel.isOpen} onClose={panel.close} onApply={panel.apply} onClear={panel.clear}>
            <SelectField
              label={tLeads('filterOwner')}
              options={ownerOptions}
              value={panel.draft.owner}
              onChange={(event) => panel.change('owner', event.target.value)}
            />
          </FiltersDrawer>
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
