import type { DashboardAlert } from '@hagalecrm/shared'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function useAlertText() {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()

  return ({ kind, crmName, value }: DashboardAlert) => {
    const values = { crm: crmName, value: formatNumber(value, locale) }
    if (kind === 'no_leads_48h' && value === 0) return t('no_leads_48h_never', values)
    return t(kind, values)
  }
}
