import type { ImportRowResult } from '@hagalecrm/shared'
import { LuCircleCheck, LuCopy, LuTriangleAlert } from 'react-icons/lu'
import { captureMessages } from '@/modules/capture/messages'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import type { Column } from '@/modules/core/types/table.types'
import { KNOWN_ERRORS } from '@/modules/capture/lib/intake-errors'
import { ImportSummary } from '@/modules/capture/components/ImportSummary'

const HEADER_ROWS = 1

export function ImportResult({ results }: { results: ImportRowResult[] }) {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const count = (status: ImportRowResult['status']) => formatNumber(results.filter((result) => result.status === status).length, locale)
  const issues = results.filter((result) => result.status !== 'created')

  const detailOf = (result: ImportRowResult) => {
    if (result.status === 'duplicate') return t('duplicateDetail')
    const known = KNOWN_ERRORS.find((error) => error === result.error)
    return known ? t(known) : (result.error ?? '')
  }

  const columns: Column<ImportRowResult>[] = [
    { key: 'row', header: t('columnRow'), cell: (result) => <span className="tabular-nums">{result.rowNumber + HEADER_ROWS}</span> },
    { key: 'status', header: t('columnResult'), cell: (result) => t(result.status) },
    { key: 'detail', header: t('columnDetail'), cell: detailOf },
  ]

  return (
    <div className="flex flex-col gap-6">
      <ul className="grid gap-3 sm:grid-cols-3">
        <ImportSummary
          icon={<LuCircleCheck aria-hidden className="size-5 text-success" />}
          text={t('summaryCreated', { count: count('created') })}
        />
        <ImportSummary
          icon={<LuCopy aria-hidden className="size-5 text-warning" />}
          text={t('summaryDuplicates', { count: count('duplicate') })}
        />
        <ImportSummary
          icon={<LuTriangleAlert aria-hidden className="size-5 text-danger" />}
          text={t('summaryErrors', { count: count('error') })}
        />
      </ul>
      {issues.length > 0 && (
        <DataTable
          caption={t('issuesCaption')}
          columns={columns}
          rows={issues}
          getRowKey={(result) => String(result.rowNumber)}
          emptyState={null}
        />
      )}
    </div>
  )
}
