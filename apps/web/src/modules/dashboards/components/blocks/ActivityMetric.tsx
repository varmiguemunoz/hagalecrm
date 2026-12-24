import type { ActivitySummary } from '@hagalecrm/shared'
import { formatNumber } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { MetricCard } from '@/modules/dashboards/components/metrics/MetricCard'
import { dashboardsMessages } from '@/modules/dashboards/messages'

interface ActivityMetricProps {
  kind: 'calls_and_meetings' | 'overdue_tasks'
  activity: ActivitySummary
}

export function ActivityMetric({ kind, activity }: ActivityMetricProps) {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const number = (value: number) => formatNumber(value, locale)

  if (kind === 'overdue_tasks') {
    return (
      <MetricCard
        label={t('block_overdue_tasks')}
        value={number(activity.overdueTasks)}
        hint={t('overdueTasksHint')}
        isHighlighted={activity.overdueTasks > 0}
      />
    )
  }
  return (
    <MetricCard
      label={t('block_calls_and_meetings')}
      value={number(activity.calls)}
      hint={t('meetingsHint', { meetings: number(activity.meetings) })}
    />
  )
}
