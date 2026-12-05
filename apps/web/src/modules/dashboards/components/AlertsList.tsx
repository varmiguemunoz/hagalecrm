import type { AlertKind, DashboardAlert } from '@hagalecrm/shared'
import { LuCircleCheck, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { formatNumber } from '@/modules/core/utils/format'
import { dashboardsMessages } from '@/modules/dashboards/messages'

const DANGER_KINDS: AlertKind[] = ['intake_errors']

interface AlertsListProps {
  alerts: DashboardAlert[]
  linkTo?: (crmId: string) => string
}

function useAlertText() {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()

  return ({ kind, crmName, value }: DashboardAlert) => {
    const values = { crm: crmName, value: formatNumber(value, locale) }
    if (kind === 'no_leads_48h' && value === 0) return t('no_leads_48h_never', values)
    return t(kind, values)
  }
}

export function AlertsList({ alerts, linkTo }: AlertsListProps) {
  const t = useT(dashboardsMessages)
  const textOf = useAlertText()

  if (alerts.length === 0)
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <LuCircleCheck aria-hidden className="size-4 shrink-0 text-success" />
        {t('noAlerts')}
      </p>
    )

  return (
    <ul className="flex flex-col gap-3">
      {alerts.map((alert) => {
        const isDanger = DANGER_KINDS.includes(alert.kind)
        return (
          <li
            key={`${alert.crmId}-${alert.kind}`}
            className={cn('flex gap-3 rounded-ui p-3 text-sm', isDanger ? 'bg-danger-soft' : 'bg-warning-soft')}
          >
            <LuTriangleAlert aria-hidden className={cn('mt-0.5 size-4 shrink-0', isDanger ? 'text-danger' : 'text-warning')} />
            <div className="flex flex-col gap-1">
              <p>{textOf(alert)}</p>
              {linkTo && (
                <Link to={linkTo(alert.crmId)} className="self-start font-semibold underline underline-offset-4">
                  {t('openCrm', { crm: alert.crmName })}
                </Link>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
