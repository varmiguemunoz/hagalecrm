import { SearchInput } from '@/modules/core/components/SearchInput'
import { FiltersButton } from '@/modules/core/components/filters/FiltersButton'
import { FiltersDrawer } from '@/modules/core/components/filters/FiltersDrawer'
import { SelectField } from '@/modules/core/components/form/SelectField'
import { useFiltersPanel } from '@/modules/core/hooks/useFiltersPanel'
import { useT } from '@/modules/core/lib/i18n'
import type { useLeadFilters } from '@/modules/leads/hooks/useLeadFilters'
import { leadsMessages } from '@/modules/leads/messages'
import { useLeadFilterOptions } from '@/modules/leads/hooks/useLeadFilterOptions'

interface LeadsFiltersProps {
  crmId: string
  filters: ReturnType<typeof useLeadFilters>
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
