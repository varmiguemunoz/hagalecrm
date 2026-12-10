import { LEAD_COLUMNS } from '@/modules/capture/lib/column-mapping'
import { captureMessages } from '@/modules/capture/messages'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { controlClasses } from '@/modules/core/lib/form-field-classes'
import type { ColumnTarget, CsvTable } from '@/modules/capture/types/capture.types'

interface ColumnMappingStepProps {
  table: CsvTable
  targets: ColumnTarget[]
  onTargetChange: (column: number, target: ColumnTarget) => void
}

const TARGETS: ColumnTarget[] = [...LEAD_COLUMNS, 'attribute', 'ignore']

export function ColumnMappingStep({ table, targets, onTargetChange }: ColumnMappingStepProps) {
  const t = useT(captureMessages)
  const example = (column: number) => table.rows.find((row) => row[column])?.[column] ?? ''

  return (
    <div className="overflow-x-auto rounded-ui border border-line">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{t('columnsCaption')}</caption>
        <thead className="bg-sunken/60">
          <tr>
            <th scope="col" className="label-text px-4 py-3 text-muted">
              {t('columnHeader')}
            </th>
            <th scope="col" className="label-text px-4 py-3 text-muted">
              {t('columnExample')}
            </th>
            <th scope="col" className="label-text px-4 py-3 text-muted">
              {t('columnTarget')}
            </th>
          </tr>
        </thead>
        <tbody>
          {table.headers.map((header, column) => (
            <tr key={`${header}-${column}`} className="border-t border-line">
              <th scope="row" className="px-4 py-2.5 font-semibold">
                {header}
              </th>
              <td className="max-w-56 truncate px-4 py-2.5 text-muted">{example(column)}</td>
              <td className="px-4 py-2">
                <select
                  aria-label={t('targetFor', { name: header })}
                  value={targets[column]}
                  onChange={(event) => onTargetChange(column, TARGETS.find((target) => target === event.target.value) ?? 'ignore')}
                  className={cn(controlClasses, 'h-9 w-48')}
                >
                  {TARGETS.map((target) => (
                    <option key={target} value={target}>
                      {t(target)}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
