import type { Granularity, SeriesPoint } from '@hagalecrm/shared'
import { type Locale, useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMonth, formatNumber, formatShortDate } from '@/modules/core/utils/format'
import { niceCeiling } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface SeriesChartProps {
  points: SeriesPoint[]
  granularity: Granularity
  timeZone: string
}

const SLOT = 10
const BAR_GAP = 1.5
const HEIGHT = 100

function bucketLabel(bucket: string, granularity: Granularity, locale: Locale, timeZone: string) {
  return granularity === 'month' ? formatMonth(bucket, locale, timeZone) : formatShortDate(bucket, locale, timeZone)
}

function Bars({ points, scale }: { points: SeriesPoint[]; scale: number }) {
  const heightOf = (value: number) => (value / scale) * HEIGHT

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${points.length * SLOT} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="h-40 w-full overflow-visible border-b border-line-strong"
    >
      <line x1={0} x2={points.length * SLOT} y1={HEIGHT / 2} y2={HEIGHT / 2} className="stroke-line" vectorEffect="non-scaling-stroke" />
      <line x1={0} x2={points.length * SLOT} y1={0} y2={0} className="stroke-line" vectorEffect="non-scaling-stroke" />
      {points.map((point, index) => (
        <g key={point.bucket}>
          <rect
            x={index * SLOT + BAR_GAP}
            width={SLOT - BAR_GAP * 2}
            y={HEIGHT - heightOf(point.received)}
            height={heightOf(point.received)}
            className="fill-line-strong"
          />
          <rect
            x={index * SLOT + BAR_GAP}
            width={SLOT - BAR_GAP * 2}
            y={HEIGHT - heightOf(point.won)}
            height={heightOf(point.won)}
            className="fill-success"
          />
        </g>
      ))}
    </svg>
  )
}

function Legend() {
  const t = useT(dashboardsMessages)

  return (
    <ul aria-hidden className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
      <li className="flex items-center gap-2">
        <span className="size-3 rounded-sm bg-line-strong" />
        {t('received')}
      </li>
      <li className="flex items-center gap-2">
        <span className="size-3 rounded-sm bg-success" />
        {t('won')}
      </li>
    </ul>
  )
}

function SeriesTable({ points, granularity, timeZone }: SeriesChartProps) {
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
          <Bars points={points} scale={scale} />
          <div aria-hidden className="label-text mt-2 flex justify-between text-muted">
            <span>{bucketLabel(first.bucket, granularity, locale, timeZone)}</span>
            <span>{bucketLabel(last.bucket, granularity, locale, timeZone)}</span>
          </div>
        </div>
      </div>
      <Legend />
      <SeriesTable points={points} granularity={granularity} timeZone={timeZone} />
    </figure>
  )
}
