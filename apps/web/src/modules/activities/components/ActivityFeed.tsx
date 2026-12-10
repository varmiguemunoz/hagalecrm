import type { ActivityTimeline, CrmPerson } from '@hagalecrm/shared'
import { type InfiniteData, type UseInfiniteQueryResult, useQuery } from '@tanstack/react-query'
import { ActivityItem } from '@/modules/activities/components/ActivityItem'
import { activitiesMessages } from '@/modules/activities/messages'
import { authQueries } from '@/modules/auth'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'

interface ActivityFeedProps {
  crmId: string
  timeline: UseInfiniteQueryResult<InfiniteData<ActivityTimeline>>
  people: CrmPerson[]
  caption: string
  emptyText: string
}

export function ActivityFeed({ crmId, timeline, people, caption, emptyText }: ActivityFeedProps) {
  const t = useT(activitiesMessages)
  const currentUserId = useQuery(authQueries.me()).data?.user.id ?? null
  const activities = timeline.data?.pages.flatMap((page) => page.items) ?? []

  const nameOf = (userId: string) => {
    const person = people.find((candidate) => candidate.userId === userId)
    return person?.name ?? person?.email ?? t('someone')
  }

  if (timeline.data && activities.length === 0) return <p className="text-muted">{emptyText}</p>
  if (timeline.isPending) return <Skeleton className="h-32 w-full" />
  if (timeline.isError)
    return (
      <p role="alert" className="text-danger">
        {t('loadFailed')}
      </p>
    )

  return (
    <div className="flex flex-col gap-4">
      <ol aria-label={caption} className="flex flex-col">
        {activities.map((activity) => (
          <ActivityItem
            key={activity.id}
            crmId={crmId}
            activity={activity}
            people={people}
            currentUserId={currentUserId}
            nameOf={nameOf}
            showLead
          />
        ))}
      </ol>
      {timeline.hasNextPage && (
        <Button variant="secondary" className="self-start" isLoading={timeline.isFetchingNextPage} onClick={() => timeline.fetchNextPage()}>
          {t('loadMore')}
        </Button>
      )}
    </div>
  )
}
