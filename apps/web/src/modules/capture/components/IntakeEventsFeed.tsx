import { intakeStatusSchema } from '@hagalecrm/shared'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { LuRotateCcw } from 'react-icons/lu'
import { IntakeEventItem } from '@/modules/capture/components/IntakeEventItem'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { captureMessages } from '@/modules/capture/messages'
import type { IntakeStatusFilter } from '@/modules/capture/types/capture.types'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'

export function IntakeEventsFeed({ crmId, onNavigate }: { crmId: string; onNavigate: () => void }) {
  const t = useT(captureMessages)
  const titleId = useId()
  const [status, setStatus] = useState<IntakeStatusFilter>('')
  const events = useInfiniteQuery(captureQueries.events(crmId, status))
  const items = events.data?.pages.flatMap((page) => page.items) ?? []

  const statusOptions = [
    { value: '', label: t('allStatuses') },
    ...intakeStatusSchema.options.map((option) => ({ value: option, label: t(option) })),
  ]
  const changeStatus = (value: string) => setStatus(intakeStatusSchema.safeParse(value).data ?? '')

  return (
    <section aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <div className="flex min-w-0 flex-col">
          <h2 id={titleId} className="font-semibold">
            {t('eventsTitle')}
          </h2>
          <p className="text-xs text-muted">{t('eventsBody')}</p>
        </div>
        <FilterSelect label={t('filterStatus')} value={status} options={statusOptions} onChange={changeStatus} />
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {events.isPending && (
          <div className="flex flex-col gap-3 p-5">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        )}
        {events.isError && !events.data && (
          <div role="alert" className="flex flex-col items-start gap-3 p-5 text-sm text-danger">
            {t('eventsFailedTitle')}
            <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={() => events.refetch()}>
              {t('retry')}
            </Button>
          </div>
        )}
        {events.data && items.length === 0 && (
          <div className="flex flex-col gap-1 p-5 text-sm">
            <p className="font-semibold">{t('noEventsTitle')}</p>
            <p className="text-muted">{t('noEventsBody')}</p>
          </div>
        )}
        {items.length > 0 && (
          <ul aria-label={t('eventsCaption')} className="divide-y divide-line">
            {items.map((event) => (
              <IntakeEventItem key={event.id} crmId={crmId} event={event} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
        {events.hasNextPage && (
          <div className="p-5">
            <Button variant="secondary" size="sm" isLoading={events.isFetchingNextPage} onClick={() => events.fetchNextPage()}>
              {t('loadMore')}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
