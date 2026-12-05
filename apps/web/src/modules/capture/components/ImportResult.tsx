import type { ImportRowResult } from '@hagalecrm/shared'
import type { ReactNode } from 'react'
import { LuCircleCheck, LuCopy, LuTriangleAlert } from 'react-icons/lu'
import { captureMessages } from '@/modules/capture/messages'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/utils/format'

const KNOWN_ERRORS = ['missing_contact', 'invalid_email', 'not_an_object'] as const
const HEADER_ROWS = 1

function Summary({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <li className="flex items-center gap-2 rounded-ui border border-line bg-surface px-4 py-3 font-semibold">
      {icon}
      {text}
    </li>
  )
}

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
        <Summary
          icon={<LuCircleCheck aria-hidden className="size-5 text-success" />}
          text={t('summaryCreated', { count: count('created') })}
        />
        <Summary
          icon={<LuCopy aria-hidden className="size-5 text-warning" />}
          text={t('summaryDuplicates', { count: count('duplicate') })}
        />
        <Summary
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
