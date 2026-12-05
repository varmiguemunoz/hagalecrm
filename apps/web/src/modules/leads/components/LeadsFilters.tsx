import { leadStatusSchema, UNASSIGNED_OWNER } from '@hagalecrm/shared'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { FiltersButton } from '@/modules/core/components/filters/FiltersButton'
import { FiltersDrawer } from '@/modules/core/components/filters/FiltersDrawer'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { useFiltersPanel } from '@/modules/core/hooks/useFiltersPanel'
import { useT } from '@/modules/core/lib/i18n'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import type { useLeadFilters } from '@/modules/leads/hooks/useLeadFilters'
import { leadsMessages } from '@/modules/leads/messages'

interface LeadsFiltersProps {
  crmId: string
  filters: ReturnType<typeof useLeadFilters>
}

function useLeadFilterOptions(crmId: string) {
  const t = useT(leadsMessages)
  const { people, stages } = useCrmDirectory(crmId)

  return {
    stages: [{ value: '', label: t('allStages') }, ...stages.map((stage) => ({ value: stage.id, label: stage.name }))],
    owners: [
      { value: '', label: t('allOwners') },
      { value: UNASSIGNED_OWNER, label: t('unassigned') },
      ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
    ],
    statuses: [{ value: '', label: t('allStatuses') }, ...leadStatusSchema.options.map((status) => ({ value: status, label: t(status) }))],
  }
}

export function LeadsFilters({ crmId, filters }: LeadsFiltersProps) {
  const t = useT(leadsMessages)
  const options = useLeadFilterOptions(crmId)
  const panel = useFiltersPanel(filters.panel, filters.applyPanel)

  return (
    <search aria-label={t('filters')} className="flex items-center gap-3">
      <SearchInput label={t('searchLeads')} value={filters.search} onValueChange={filters.changeSearch} className="w-full sm:w-80" />
      <FiltersButton activeCount={panel.activeCount} onClick={panel.open} />
      <FiltersDrawer isOpen={panel.isOpen} onClose={panel.close} onApply={panel.apply} onClear={panel.clear}>
        <SelectField
          label={t('filterStage')}
          options={options.stages}
          value={panel.draft.stage}
          onChange={(event) => panel.change('stage', event.target.value)}
        />
        <SelectField
          label={t('filterOwner')}
          options={options.owners}
          value={panel.draft.owner}
          onChange={(event) => panel.change('owner', event.target.value)}
        />
        <SelectField
          label={t('filterStatus')}
          options={options.statuses}
          value={panel.draft.status}
          onChange={(event) => panel.change('status', event.target.value)}
        />
      </FiltersDrawer>
    </search>
  )
}
