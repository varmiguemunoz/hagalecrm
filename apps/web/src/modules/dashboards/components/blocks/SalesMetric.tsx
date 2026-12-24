import type { BlockKind, SalesSummary } from '@hagalecrm/shared'
import { formatMoneyList, formatPercent } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface SalesMetricProps {
  kind: Extract<BlockKind, 'revenue_won' | 'pipeline_value' | 'win_rate' | 'average_ticket'>
  sales: SalesSummary
}

export function SalesMetric({ kind, sales }: SalesMetricProps) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const money = (amounts: SalesSummary['wonValue']) => formatMoneyList(amounts, locale, t('empty'))

  if (kind === 'revenue_won') return <MetricCard label={t('block_revenue_won')} value={money(sales.wonValue)} hint={t('revenueWonHint')} />
  if (kind === 'pipeline_value')
    return <MetricCard label={t('block_pipeline_value')} value={money(sales.pipelineValue)} hint={t('pipelineValueHint')} />
  if (kind === 'average_ticket')
    return <MetricCard label={t('block_average_ticket')} value={money(sales.averageTicket)} hint={t('averageTicketHint')} />
  const winRate = sales.winRate === null ? t('empty') : formatPercent(sales.winRate / 100, locale)
  return <MetricCard label={t('block_win_rate')} value={winRate} hint={t('winRateHint')} />
}
