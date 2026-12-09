import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { niceCeiling, bucketLabel } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { SeriesBars } from '@/modules/dashboards/components/series/SeriesBars'
import { SeriesLegend } from '@/modules/dashboards/components/series/SeriesLegend'
import type { SeriesChartProps } from '@/modules/dashboards/types/dashboards.types'
import { SeriesTable } from '@/modules/dashboards/components/series/SeriesTable'

export function SeriesChart({ points, granularity, timeZone }: SeriesChartProps) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const scale = niceCeiling(Math.max(0, ...points.map((point) => point.received)))
  const first = points.at(0)
  const last = points.at(-1)

  if (!first || !last || points.every((point) => point.received === 0)) return <p className="text-sm text-muted">{t('emptyChart')}</p>

  return (
    <figure className="flex flex-col gap-4">
      <div className="flex gap-3">
        <div aria-hidden className="label-text flex h-40 flex-col justify-between text-end text-muted">
          <span className="-translate-y-1/2">{formatNumber(scale, locale)}</span>
          <span>{formatNumber(scale / 2, locale)}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="min-w-0 flex-1">
          <SeriesBars points={points} scale={scale} />
          <div aria-hidden className="label-text mt-2 flex justify-between text-muted">
            <span>{bucketLabel(first.bucket, granularity, locale, timeZone)}</span>
            <span>{bucketLabel(last.bucket, granularity, locale, timeZone)}</span>
          </div>
        </div>
      </div>
      <SeriesLegend />
      <SeriesTable points={points} granularity={granularity} timeZone={timeZone} />
    </figure>
  )
}
