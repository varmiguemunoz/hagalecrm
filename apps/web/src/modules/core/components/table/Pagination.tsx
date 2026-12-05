import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { countPages, describeRange } from '@/modules/core/lib/pagination'
import { coreMessages } from '@/modules/core/messages'
import { formatNumber } from '@/modules/core/utils/format'

interface PaginationProps {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const t = useT(coreMessages)
  const { locale } = useLocale()
  const pageCount = countPages(total, pageSize)
  const { from, to } = describeRange(page, pageSize, total)
  const format = (value: number) => formatNumber(value, locale)
  if (total === 0) return null

  return (
    <nav aria-label={t('pagination')} className="flex flex-wrap items-center justify-between gap-3 pt-4">
      <p className="text-sm text-muted tabular-nums">{t('showingRange', { from: format(from), to: format(to), total: format(total) })}</p>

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
