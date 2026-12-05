import { leadStatusSchema, UNASSIGNED_OWNER } from '@hagalecrm/shared'
import { LuX } from 'react-icons/lu'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { useCrmDirectory } from '@/modules/leads/hooks/useCrmDirectory'
import type { useLeadFilters } from '@/modules/leads/hooks/useLeadFilters'
import { leadsMessages } from '@/modules/leads/messages'

interface LeadsFiltersProps {
  crmId: string
  filters: ReturnType<typeof useLeadFilters>
}

export function LeadsFilters({ crmId, filters }: LeadsFiltersProps) {
  const t = useT(leadsMessages)
  const { people, stages } = useCrmDirectory(crmId)
  const { filter, search, change, clear, hasFilters } = filters

  const stageOptions = [{ value: '', label: t('allStages') }, ...stages.map((stage) => ({ value: stage.id, label: stage.name }))]
  const ownerOptions = [
    { value: '', label: t('allOwners') },
    { value: UNASSIGNED_OWNER, label: t('unassigned') },
    ...people.map((person) => ({ value: person.userId, label: person.name ?? person.email ?? person.userId })),
  ]
  const statusOptions = [
    { value: '', label: t('allStatuses') },
    ...leadStatusSchema.options.map((status) => ({ value: status, label: t(status) })),
  ]

  return (
    <search aria-label={t('filters')} className="flex flex-wrap items-center gap-3">
      <SearchInput label={t('searchLeads')} value={search} onValueChange={(value) => change('q', value)} className="w-full sm:w-80" />
      <FilterSelect label={t('filterStage')} value={filter.stageId} options={stageOptions} onChange={(value) => change('stage', value)} />
      <FilterSelect label={t('filterOwner')} value={filter.ownerId} options={ownerOptions} onChange={(value) => change('owner', value)} />
      <FilterSelect label={t('filterStatus')} value={filter.status} options={statusOptions} onChange={(value) => change('status', value)} />
      {hasFilters && (
        <Button variant="ghost" icon={<LuX aria-hidden />} onClick={clear}>
          {t('clearFilters')}
        </Button>
      )}
    </search>
  )
}
