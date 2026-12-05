import { type IntakeEvent, type IntakeStatus, intakeStatusSchema } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { LuInbox, LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { captureMessages } from '@/modules/capture/messages'
import { EVENTS_PAGE_SIZE } from '@/modules/capture/services/capture.service'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Badge, type BadgeTone } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatDateTime } from '@/modules/core/utils/format'
import { leadPath } from '@/modules/leads'
import { FilterSelect } from '@/modules/core/components/form/FilterSelect'

const STATUS_TONES: Record<IntakeStatus, BadgeTone> = { created: 'success', duplicate: 'warning', error: 'danger' }
const KNOWN_ERRORS = ['missing_contact', 'invalid_email', 'not_an_object'] as const

function useEventColumns(crmId: string): Column<IntakeEvent>[] {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const errorText = (error: string | null) => KNOWN_ERRORS.find((known) => known === error)

  return [
    {
      key: 'received',
      header: t('columnReceived'),
      cell: (event) => <span className="whitespace-nowrap">{formatDateTime(event.receivedAt, locale)}</span>,
    },
    { key: 'result', header: t('columnResult'), cell: (event) => <Badge tone={STATUS_TONES[event.status]}>{t(event.status)}</Badge> },
    {
      key: 'detail',
      header: t('columnDetail'),
      cell: (event) => {
        const known = errorText(event.error)
        return (
          <div className="flex flex-col gap-1">
            {event.leadId && (
              <Link to={leadPath(crmId, event.leadId)} className="font-semibold underline-offset-4 hover:underline">
                {t('viewLead')}
              </Link>
            )}
            {event.error && <span className="text-danger">{known ? t(known) : event.error}</span>}
            <details className="text-sm text-muted">
              <summary className="cursor-pointer select-none">{t('viewPayload')}</summary>
              <pre className="mt-2 max-w-xl overflow-x-auto rounded-ui bg-sunken p-3 font-mono text-xs whitespace-pre-wrap break-all text-ink">
                {event.payload}
              </pre>
            </details>
          </div>
        )
      },
    },
  ]
}

export function IntakeEventsTable({ crmId }: { crmId: string }) {
  const t = useT(captureMessages)
  const [statusParam] = useSearchParamState('result')
  const [pageParam] = useSearchParamState('page')
  const patchSearchParams = useSearchParamsPatch()
  const status = intakeStatusSchema.safeParse(statusParam).data ?? ''
  const page = Math.max(1, Number(pageParam) || 1)
  const eventsQuery = useQuery(captureQueries.events(crmId, { status, page }))
  const columns = useEventColumns(crmId)

  const statusOptions = [
    { value: '', label: t('allStatuses') },
    ...intakeStatusSchema.options.map((option) => ({ value: option, label: t(option) })),
  ]

  if (eventsQuery.isError && !eventsQuery.data) {
    return (
      <StateMessage
        tone="danger"
        icon={<LuTriangleAlert aria-hidden className="size-5" />}
        title={t('eventsFailedTitle')}
        body={t('eventsFailedBody')}
        action={
          <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} onClick={() => eventsQuery.refetch()}>
            {t('retry')}
          </Button>
        }
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex">
        <FilterSelect
          label={t('filterStatus')}
          value={status}
          options={statusOptions}
          onChange={(value) => patchSearchParams({ result: value, page: '' })}
        />
      </div>
      <div>
        <DataTable
          caption={t('eventsCaption')}
          columns={columns}
          rows={eventsQuery.data?.items ?? []}
          getRowKey={(event) => event.id}
          isLoading={eventsQuery.isPending}
          isRefreshing={eventsQuery.isPlaceholderData}
          emptyState={
            <StateMessage icon={<LuInbox aria-hidden className="size-5" />} title={t('noEventsTitle')} body={t('noEventsBody')} />
          }
        />
        <Pagination
          page={page}
          pageSize={EVENTS_PAGE_SIZE}
          total={eventsQuery.data?.total ?? 0}
          onPageChange={(nextPage) => patchSearchParams({ page: String(nextPage) })}
        />
      </div>
    </div>
  )
}
