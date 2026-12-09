import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function SeriesLegend() {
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
