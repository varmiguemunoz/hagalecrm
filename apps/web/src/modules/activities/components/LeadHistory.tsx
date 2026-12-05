import type { CrmPerson } from '@hagalecrm/shared'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useId } from 'react'
import { LuRotateCcw } from 'react-icons/lu'
import { ActivityComposer } from '@/modules/activities/components/ActivityComposer'
import { ActivityItem } from '@/modules/activities/components/ActivityItem'
import { activitiesQueries } from '@/modules/activities/hooks/activities.queries'
import { activitiesMessages } from '@/modules/activities/messages'
import { authQueries } from '@/modules/auth'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'

interface LeadHistoryProps {
  crmId: string
  leadId: string
  people: CrmPerson[]
}

function HistorySkeleton() {
  return (
    <div className="flex flex-col gap-5">
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="size-5 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function LeadHistory({ crmId, leadId, people }: LeadHistoryProps) {
  const t = useT(activitiesMessages)
  const titleId = useId()
  const currentUserId = useQuery(authQueries.me()).data?.user.id ?? null
  const timeline = useInfiniteQuery(activitiesQueries.timeline(crmId, leadId))
  const activities = timeline.data?.pages.flatMap((page) => page.items) ?? []

  const nameOf = (userId: string) => {
    const person = people.find((candidate) => candidate.userId === userId)
    return person?.name ?? person?.email ?? t('someone')
  }

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <h2 id={titleId} className="title-display text-section-title">
        {t('historyTitle')}
      </h2>
      <ActivityComposer crmId={crmId} leadId={leadId} people={people} currentUserId={currentUserId} />

      {timeline.isPending && <HistorySkeleton />}
      {timeline.isError && !timeline.data && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-danger">
          {t('loadFailed')}
          <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={() => timeline.refetch()}>
            {t('retry')}
          </Button>
        </div>
      )}
      {timeline.data && activities.length === 0 && <p className="text-muted">{t('emptyHistory')}</p>}
      {activities.length > 0 && (
        <ol aria-label={t('historyCaption')} className="flex flex-col pt-2">
          {activities.map((activity) => (
            <ActivityItem key={activity.id} crmId={crmId} activity={activity} nameOf={nameOf} />
          ))}
        </ol>
      )}
      {timeline.hasNextPage && (
        <Button variant="secondary" className="self-start" isLoading={timeline.isFetchingNextPage} onClick={() => timeline.fetchNextPage()}>
          {t('loadMore')}
        </Button>
      )}
    </section>
  )
}
