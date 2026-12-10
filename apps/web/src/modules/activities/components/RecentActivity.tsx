import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { ActivityFeed } from '@/modules/activities/components/ActivityFeed'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { activitiesMessages } from '@/modules/activities/messages'
import { useT } from '@/modules/core/lib/i18n'
import { crmPeopleQuery } from '@/modules/workspaces'

export function RecentActivity({ crmId }: { crmId: string }) {
  const t = useT(activitiesMessages)
  const timeline = useInfiniteQuery(activitiesQueries.recent(crmId))
  const people = useQuery(crmPeopleQuery(crmId)).data ?? []

  return <ActivityFeed crmId={crmId} timeline={timeline} people={people} caption={t('recentCaption')} emptyText={t('emptyRecent')} />
}
