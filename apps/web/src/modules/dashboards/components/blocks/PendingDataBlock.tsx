import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function PendingDataBlock({ label }: { label: string }) {
  const t = useT(dashboardsMessages)

  return (
    <div className="flex h-full flex-col gap-2 rounded-ui border border-dashed border-line-strong p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="text-sm text-muted">{t('saveToSeeData')}</p>
    </div>
  )
}
