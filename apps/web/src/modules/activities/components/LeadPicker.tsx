import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { FormError } from '@/modules/core/components/form/FormError'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useDebouncedValue } from '@/modules/core/hooks/useDebouncedValue'
import { useT } from '@/modules/core/lib/i18n'
import { leadsQueries } from '@/modules/leads'
import { activitiesMessages } from '@/modules/activities/messages'
import type { PickedLead } from '@/modules/activities/types/activities.types'

const RESULTS = 6

interface LeadPickerProps {
  crmId: string
  value: PickedLead | null
  error?: string
  onChange: (lead: PickedLead | null) => void
}

export function LeadPicker({ crmId, value, error, onChange }: LeadPickerProps) {
  const t = useT(activitiesMessages)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search)
  const filter = { search: debouncedSearch, page: 1, pageSize: RESULTS, stageId: '', ownerId: '', status: '' }
  const leadsQuery = useQuery({ ...leadsQueries.list(crmId, filter), enabled: value === null })
  const leads = leadsQuery.data?.items ?? []

  if (value) {
    return (
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">{t('lead')}</span>
        <div className="flex h-10 items-center justify-between gap-3 rounded-ui border border-line-strong bg-paper pr-1 pl-3">
          <span className="truncate font-semibold">{value.name}</span>
          <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
            {t('changeLead')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-semibold">{t('lead')}</legend>
      <SearchInput label={t('searchLead')} value={search} onValueChange={setSearch} />
      <ul
        aria-label={t('leadResults')}
        aria-busy={leadsQuery.isFetching}
        className="flex flex-col overflow-hidden rounded-ui border border-line"
      >
        {leadsQuery.isPending && (
          <li className="flex flex-col gap-2 p-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </li>
        )}
        {leadsQuery.data && leads.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">{t('noLeadsFound')}</li>}
        {leads.map((lead) => (
          <li key={lead.id} className="border-b border-line last:border-b-0">
            <button
              type="button"
              onClick={() => onChange({ id: lead.id, name: lead.name })}
              className="flex w-full items-baseline justify-between gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-sunken"
            >
              <span className="truncate font-semibold">{lead.name}</span>
              <span className="shrink-0 text-muted tabular-nums">{lead.phone ?? lead.email}</span>
            </button>
          </li>
        ))}
      </ul>
      <FormError message={error} />
    </fieldset>
  )
}
