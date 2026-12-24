import type { CrmPerson, NotificationSettings } from '@hagalecrm/shared'
import { type FormEvent, useState } from 'react'
import { LuSave } from 'react-icons/lu'
import { toast } from 'sonner'
import { CrmTeamRecipients } from '@/modules/notifications/components/CrmTeamRecipients'
import { RecipientsField } from '@/modules/notifications/components/RecipientsField'
import { useSaveNotificationSettings } from '@/modules/notifications/hooks/notifications.mutations'
import { agencyPeopleOf, chosenAgencyPeople, crmTeamOf, isMissingPeople } from '@/modules/notifications/lib/recipients'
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
  const agencyPeople = agencyPeopleOf(people)
  const crmTeam = crmTeamOf(people)
  const [newLeadRecipients, setNewLeadRecipients] = useState(chosenAgencyPeople(settings.newLeadRecipients, people))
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
    <form onSubmit={submit} className="flex flex-col gap-8">
      {agencyPeople.length > 0 ? (
        <RecipientsField
          legend={t('newLeadLegend')}
          hint={t('newLeadHint')}
          defaultLabel={t('newLeadCrmTeam')}
          defaultHint={t('newLeadCrmTeamHint')}
          chosenLabel={t('newLeadAgencyPeople')}
          chosenHint={t('newLeadAgencyPeopleHint')}
          value={newLeadRecipients}
          people={agencyPeople}
          onChange={setNewLeadRecipients}
        >
          <CrmTeamRecipients team={crmTeam} />
        </RecipientsField>
      ) : (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">{t('newLeadLegend')}</h3>
          <p className="text-sm text-muted">{t('newLeadHint')}</p>
          <CrmTeamRecipients team={crmTeam} />
        </div>
      )}
      <RecipientsField
        legend={t('weeklyReportLegend')}
        hint={t('weeklyReportHint')}
        defaultLabel={t('defaultRecipients')}
        defaultHint={t('defaultRecipientsHint')}
        chosenLabel={t('chosenRecipients')}
        chosenHint={t('chosenRecipientsHint')}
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
