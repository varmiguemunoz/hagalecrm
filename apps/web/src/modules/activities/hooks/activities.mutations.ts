import type { Activity, CreateActivity, TaskPage, UpdateActivity } from '@hagalecrm/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { activitiesKeys } from '@/modules/activities/hooks/activities.queries'
import { prependToTimeline, removeFromTimeline, replaceInTimeline, updateInTasks } from '@/modules/activities/lib/activity-cache'
import { activitiesMessages } from '@/modules/activities/messages'
import { activitiesService } from '@/modules/activities/services/activities.service'
import { authQueries } from '@/modules/auth'
import { useT } from '@/modules/core/lib/i18n'
import type { TimelineData } from '@/modules/activities/types/activities.types'

function draftActivity(crmId: string, leadId: string, activity: CreateActivity, actor: { id: string; name: string | null }): Activity {
  const now = new Date().toISOString()
  const isTask = activity.type === 'task'

  return {
    id: `draft-${crypto.randomUUID()}`,
    crmId,
    leadId,
    leadName: null,
    type: activity.type,
    event: null,
    title: activity.title,
    body: activity.body,
    data: {},
    dueAt: isTask ? activity.dueAt : null,
    assigneeId: isTask ? activity.assigneeId : null,
    assigneeName: null,
    completedAt: null,
    actorId: actor.id,
    actorName: actor.name,
    createdAt: now,
    updatedAt: now,
  }
}

export function useLogActivity(crmId: string, leadId: string) {
  const queryClient = useQueryClient()
  const me = useQuery(authQueries.me()).data?.user
  const timelineKey = activitiesKeys.timeline(crmId, leadId)

  return useMutation({
    mutationFn: (activity: CreateActivity) => activitiesService.create(crmId, leadId, activity),
    onMutate: async (activity) => {
      await queryClient.cancelQueries({ queryKey: timelineKey })
      const draft = draftActivity(crmId, leadId, activity, { id: me?.id ?? '', name: me?.name ?? null })
      queryClient.setQueryData<TimelineData>(timelineKey, (data) => prependToTimeline(data, draft))
      return { draftId: draft.id }
    },
    onError: (_error, _activity, context) => {
      if (context) queryClient.setQueryData<TimelineData>(timelineKey, (data) => removeFromTimeline(data, context.draftId))
    },
    onSuccess: (saved, _activity, context) => {
      queryClient.setQueryData<TimelineData>(timelineKey, (data) => replaceInTimeline(data, context.draftId, saved))
      if (saved.type === 'task') void queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) })
    },
  })
}

function useApplyActivity(crmId: string) {
  const queryClient = useQueryClient()

  return (activity: Activity) => {
    queryClient.setQueryData<TimelineData>(activitiesKeys.timeline(crmId, activity.leadId), (data) =>
      replaceInTimeline(data, activity.id, activity),
    )
    queryClient.setQueriesData<TaskPage>({ queryKey: activitiesKeys.tasks(crmId) }, (page) => updateInTasks(page, activity))
  }
}

export function useToggleTask(crmId: string) {
  const t = useT(activitiesMessages)
  const queryClient = useQueryClient()
  const applyActivity = useApplyActivity(crmId)

  return useMutation({
    mutationFn: ({ task, completed }: { task: Activity; completed: boolean }) => activitiesService.update(crmId, task.id, { completed }),
    onMutate: async ({ task, completed }) => {
      await queryClient.cancelQueries({ queryKey: activitiesKeys.all(crmId) })
      applyActivity({ ...task, completedAt: completed ? new Date().toISOString() : null })
      return { previous: task }
    },
    onError: (_error, _variables, context) => {
      if (context) applyActivity(context.previous)
      toast.error(t('taskFailed'))
    },
    onSuccess: (saved) => applyActivity(saved),
    onSettled: () => queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) }),
  })
}

export function useUpdateActivity(crmId: string) {
  const queryClient = useQueryClient()
  const applyActivity = useApplyActivity(crmId)

  return useMutation({
    mutationFn: ({ activity, changes }: { activity: Activity; changes: UpdateActivity }) =>
      activitiesService.update(crmId, activity.id, changes),
    onSuccess: async (saved) => {
      applyActivity(saved)
      await queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) })
    },
  })
}

export function useDeleteActivity(crmId: string) {
  const t = useT(activitiesMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (activity: Activity) => activitiesService.remove(crmId, activity.id),
    onMutate: async (activity) => {
      const timelineKey = activitiesKeys.timeline(crmId, activity.leadId)
      await queryClient.cancelQueries({ queryKey: timelineKey })
      const previous = queryClient.getQueryData<TimelineData>(timelineKey)
      queryClient.setQueryData<TimelineData>(timelineKey, (data) => removeFromTimeline(data, activity.id))
      return { previous, timelineKey }
    },
    onError: (_error, _activity, context) => {
      if (context) queryClient.setQueryData(context.timelineKey, context.previous)
      toast.error(t('deleteFailed'))
    },
    onSuccess: () => toast.success(t('activityDeleted')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) }),
  })
}
