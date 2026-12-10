import type { CrmPerson, NotificationSettings } from '@hagalecrm/shared'
import { type FormEvent, useState } from 'react'
import { LuSave } from 'react-icons/lu'
import { toast } from 'sonner'
import { RecipientsField } from '@/modules/notifications/components/RecipientsField'
import { useSaveNotificationSettings } from '@/modules/notifications/hooks/notifications.mutations'
import { isMissingPeople } from '@/modules/notifications/lib/recipients'
import { notificationsMessages } from '@/modules/notifications/messages'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'

interface NotificationSettingsFormProps {
  crmId: string
  settings: NotificationSettings
  people: CrmPerson[]
}

export function NotificationSettingsForm({ crmId, settings, people }: NotificationSettingsFormProps) {
  const t = useT(notificationsMessages)
  const saveSettings = useSaveNotificationSettings(crmId)
  const [newLeadRecipients, setNewLeadRecipients] = useState(settings.newLeadRecipients)
  const [weeklyReportRecipients, setWeeklyReportRecipients] = useState(settings.weeklyReportRecipients)
  const isIncomplete = isMissingPeople(newLeadRecipients) || isMissingPeople(weeklyReportRecipients)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (isIncomplete) return
    saveSettings.mutate(
      { newLeadRecipients, weeklyReportRecipients },
      {
        onSuccess: () => toast.success(t('settingsSaved')),
        onError: () => toast.error(t('settingsFailed')),
      },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <RecipientsField
        legend={t('newLeadLegend')}
        hint={t('newLeadHint')}
        value={newLeadRecipients}
        people={people}
        onChange={setNewLeadRecipients}
      />
      <RecipientsField
        legend={t('weeklyReportLegend')}
        hint={t('weeklyReportHint')}
        value={weeklyReportRecipients}
        people={people}
        onChange={setWeeklyReportRecipients}
      />
      <Button type="submit" className="self-start" icon={<LuSave aria-hidden />} isLoading={saveSettings.isPending} disabled={isIncomplete}>
        {t('saveSettings')}
      </Button>
    </form>
  )
}
