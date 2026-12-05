import type { Guarantee } from '@hagalecrm/shared'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { formatNumber } from '@/modules/core/utils/format'
import { shareOf } from '@/modules/dashboards/lib/chart'
import { dashboardsMessages } from '@/modules/dashboards/messages'

const asPercent = (share: number) => `${Math.min(share, 1) * 100}%`

export function GuaranteeMeter({ guarantee }: { guarantee: Guarantee }) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const { guaranteedLeadsPerMonth, deliveredThisMonth, projectedThisMonth, expectedSoFar, isBelowPace } = guarantee
  const number = (value: number) => formatNumber(value, locale)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">
          {t('guaranteeDelivered', { delivered: number(deliveredThisMonth), guaranteed: number(guaranteedLeadsPerMonth) })}
        </p>
        <Badge tone={isBelowPace ? 'warning' : 'success'}>{isBelowPace ? t('belowPace') : t('onPace')}</Badge>
      </div>
      <div aria-hidden className="relative h-3 rounded-full bg-sunken">
        <div
          className={cn('h-full rounded-full', isBelowPace ? 'bg-warning' : 'bg-success')}
          style={{ width: asPercent(shareOf(deliveredThisMonth, guaranteedLeadsPerMonth)) }}
        />
        <span className="absolute -top-1 h-5 w-0.5 bg-ink" style={{ left: asPercent(shareOf(expectedSoFar, guaranteedLeadsPerMonth)) }} />
      </div>
      <p className="text-sm text-muted">{t('guaranteeExpected', { expected: number(expectedSoFar) })}</p>
      <p className="text-sm text-muted">{t('guaranteeProjected', { projected: number(projectedThisMonth) })}</p>
    </div>
  )
}
