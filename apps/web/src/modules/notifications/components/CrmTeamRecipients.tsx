import type { CrmPerson } from '@hagalecrm/shared'
import { notificationsMessages } from '@/modules/notifications/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useT } from '@/modules/core/lib/i18n'
import { personOptions } from '@/modules/workspaces'

export function CrmTeamRecipients({ team }: { team: CrmPerson[] }) {
  const t = useT(notificationsMessages)
  const labels = personOptions(team)

  if (team.length === 0) return <p className="text-sm text-muted">{t('crmTeamEmpty')}</p>

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{t('crmTeamAlwaysGetsIt')}</p>
      <ul className="flex flex-col divide-y divide-line rounded-ui border border-line">
        {team.map((person, index) => (
          <li key={person.userId} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
            {labels[index]?.label}
            {!person.hasPhone && <Badge tone="warning">{t('noWhatsappPhone')}</Badge>}
          </li>
        ))}
      </ul>
      {team.some((person) => !person.hasPhone) && <p className="text-sm text-muted">{t('noWhatsappPhoneHint')}</p>}
    </div>
  )
}
