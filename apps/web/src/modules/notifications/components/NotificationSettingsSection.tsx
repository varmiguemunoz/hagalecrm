import { useQuery } from '@tanstack/react-query'
import { LuRotateCcw } from 'react-icons/lu'
import { NotificationSettingsForm } from '@/modules/notifications/components/NotificationSettingsForm'
import { notificationsQueries } from '@/modules/notifications/hooks/notifications.queries'
import { notificationsMessages } from '@/modules/notifications/messages'
import { NotificationSettingsSkeleton } from '@/modules/notifications/skeletons/NotificationSettingsSkeleton'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { crmPeopleQuery, useCurrentWorkspace } from '@/modules/workspaces'

export function NotificationSettingsSection() {
  const t = useT(notificationsMessages)
  const crm = useCurrentWorkspace()
  const settingsQuery = useQuery(notificationsQueries.settings(crm.id))
  const peopleQuery = useQuery(crmPeopleQuery(crm.id))
  const isLoading = settingsQuery.isPending || peopleQuery.isPending
  const hasFailed = settingsQuery.isError || peopleQuery.isError

  const retry = () => {
    void settingsQuery.refetch()
    void peopleQuery.refetch()
  }

  return (
    <SettingsSection title={t('settingsTitle')} description={t('settingsBody')}>
      {isLoading && !hasFailed && <NotificationSettingsSkeleton />}
      {hasFailed && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-danger">
          {t('settingsLoadFailed')}
          <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={retry}>
            {t('retry')}
          </Button>
        </div>
      )}
      {settingsQuery.data && peopleQuery.data && (
        <NotificationSettingsForm crmId={crm.id} settings={settingsQuery.data} people={peopleQuery.data} />
      )}
    </SettingsSection>
  )
}
