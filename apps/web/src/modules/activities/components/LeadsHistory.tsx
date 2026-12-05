import type { CrmPerson } from '@hagalecrm/shared'
import { useInfiniteQuery } from '@tanstack/react-query'
import { ActivityFeed } from '@/modules/activities/components/ActivityFeed'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { activitiesMessages } from '@/modules/activities/messages'
import { useT } from '@/modules/core/lib/i18n'

interface LeadsHistoryProps {
  crmId: string
  leadIds: string[]
  people: CrmPerson[]
}

export function LeadsHistory({ crmId, leadIds, people }: LeadsHistoryProps) {
  const t = useT(activitiesMessages)
  const timeline = useInfiniteQuery(activitiesQueries.leadsTimeline(crmId, leadIds))

  if (leadIds.length === 0) return <p className="text-muted">{t('emptyHistory')}</p>
  return <ActivityFeed crmId={crmId} timeline={timeline} people={people} caption={t('historyCaption')} emptyText={t('emptyHistory')} />
}
