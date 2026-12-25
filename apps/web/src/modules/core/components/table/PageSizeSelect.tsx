import { useT } from '@/modules/core/lib/i18n'
import { useId } from 'react'
import { PAGE_SIZES } from '@/modules/core/lib/pagination'
import { coreMessages } from '@/modules/core/messages'
import type { PageSize } from '@/modules/core/types/table.types'

export function PageSizeSelect({ pageSize, onChange }: { pageSize: number; onChange: (pageSize: PageSize) => void }) {
  const t = useT(coreMessages)
  const selectId = useId()

  return (
    <span className="flex items-center gap-2 text-sm text-muted">
      <label htmlFor={selectId}>{t('rowsPerPage')}</label>
      <select
        id={selectId}
        value={pageSize}
        onChange={(event) => onChange(PAGE_SIZES.find((size) => String(size) === event.target.value) ?? PAGE_SIZES[0])}
        className="h-8 rounded-ui border border-line-strong bg-paper px-2 text-ink max-sm:text-base tabular-nums"
      >
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </span>
  )
}
