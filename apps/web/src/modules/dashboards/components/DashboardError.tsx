import { LuRotateCcw, LuTriangleAlert } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function DashboardError({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  const t = useT(dashboardsMessages)

  return (
    <StateMessage
      tone="danger"
      icon={<LuTriangleAlert aria-hidden className="size-5" />}
      title={t('loadFailedTitle')}
      body={t('loadFailedBody')}
      action={
        <Button variant="secondary" icon={<LuRotateCcw aria-hidden />} isLoading={isRetrying} onClick={onRetry}>
          {t('retry')}
        </Button>
      }
    />
  )
}
