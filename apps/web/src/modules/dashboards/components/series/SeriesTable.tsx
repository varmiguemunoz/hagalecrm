import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { bucketLabel } from '@/modules/dashboards/lib/chart'
import type { SeriesChartProps } from '@/modules/dashboards/types/dashboards.types'

export function SeriesTable({ points, granularity, timeZone }: SeriesChartProps) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()

  return (
    <details className="text-sm">
      <summary className="cursor-pointer font-semibold text-muted select-none hover:text-ink">{t('viewData')}</summary>
      <div tabIndex={0} role="region" aria-label={t('viewData')} className="mt-3 max-h-72 overflow-auto rounded-ui border border-line">
        <table className="w-full border-collapse">
          <caption className="sr-only">{t('seriesTitle')}</caption>
          <thead className="sticky top-0 bg-surface">
            <tr className="border-b border-line">
              <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
                {t('columnPeriod')}
              </th>
              {(['received', 'delivered', 'won'] as const).map((key) => (
                <th key={key} scope="col" className="label-text px-3 py-2 text-end font-normal text-muted">
                  {t(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.bucket} className="border-b border-line last:border-0">
                <th scope="row" className="px-3 py-2 text-start font-normal whitespace-nowrap">
                  {bucketLabel(point.bucket, granularity, locale, timeZone)}
                </th>
                <td className="px-3 py-2 text-end tabular-nums">{formatNumber(point.received, locale)}</td>
                <td className="px-3 py-2 text-end tabular-nums">{formatNumber(point.delivered, locale)}</td>
                <td className="px-3 py-2 text-end tabular-nums">{formatNumber(point.won, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
