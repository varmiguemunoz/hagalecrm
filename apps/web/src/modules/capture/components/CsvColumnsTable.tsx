import { COLUMN_ALIASES, LEAD_COLUMNS } from '@/modules/capture/lib/column-mapping'
import { captureMessages } from '@/modules/capture/messages'
import { useT } from '@/modules/core/lib/i18n'
import type { LeadColumn } from '@/modules/capture/types/capture.types'

const CONTACT_COLUMNS: LeadColumn[] = ['phone', 'email']

export function CsvColumnsTable() {
  const t = useT(captureMessages)
  const requiredOf = (column: LeadColumn) => {
    if (column === 'name') return t('csvGuideNameRequired')
    return CONTACT_COLUMNS.includes(column) ? t('csvGuideContactRequired') : t('csvGuideOptional')
  }

  return (
    <div className="overflow-x-auto rounded-ui border border-line">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t('csvGuideColumns')}</caption>
        <thead className="bg-paper">
          <tr className="border-b border-line">
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideField')}
            </th>
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideNames')}
            </th>
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideRequired')}
            </th>
          </tr>
        </thead>
        <tbody>
          {LEAD_COLUMNS.map((column) => (
            <tr key={column} className="border-b border-line align-top last:border-0">
              <th scope="row" className="px-3 py-2 text-start font-semibold whitespace-nowrap">
                {t(column)}
              </th>
              <td className="px-3 py-2 font-mono text-xs text-muted">{COLUMN_ALIASES[column].slice(0, 4).join(', ')}</td>
              <td className="px-3 py-2 whitespace-nowrap">{requiredOf(column)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
