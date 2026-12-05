import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { useId } from 'react'
import { countPages, describeRange, PAGE_SIZES, type PageSize } from '@/modules/core/lib/pagination'
import { coreMessages } from '@/modules/core/messages'
import { formatNumber } from '@/modules/core/utils/format'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (pageSize: PageSize) => void
}

function PageSizeSelect({ pageSize, onChange }: { pageSize: number; onChange: (pageSize: PageSize) => void }) {
  const t = useT(coreMessages)
  const selectId = useId()

  return (
    <span className="flex items-center gap-2 text-sm text-muted">
      <label htmlFor={selectId}>{t('rowsPerPage')}</label>
      <select
        id={selectId}
        value={pageSize}
        onChange={(event) => onChange(PAGE_SIZES.find((size) => String(size) === event.target.value) ?? PAGE_SIZES[0])}
        className="h-8 rounded-ui border border-line-strong bg-paper px-2 text-ink tabular-nums"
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

export function Pagination({ page, pageSize, total, onPageChange, onPageSizeChange }: PaginationProps) {
  const t = useT(coreMessages)
  const { locale } = useLocale()
  const pageCount = countPages(total, pageSize)
  const { from, to } = describeRange(page, pageSize, total)
  const format = (value: number) => formatNumber(value, locale)
  if (total === 0) return null

  return (
    <nav aria-label={t('pagination')} className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="text-sm text-muted tabular-nums">{t('showingRange', { from: format(from), to: format(to), total: format(total) })}</p>
        {onPageSizeChange && <PageSizeSelect pageSize={pageSize} onChange={onPageSizeChange} />}
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          icon={<LuChevronLeft aria-hidden />}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          {t('previousPage')}
        </Button>
        <span className="text-sm tabular-nums" aria-live="polite">
          {t('pageOf', { page: format(page), pageCount: format(pageCount) })}
        </span>
        <Button variant="secondary" size="sm" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          {t('nextPage')}
          <LuChevronRight aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
