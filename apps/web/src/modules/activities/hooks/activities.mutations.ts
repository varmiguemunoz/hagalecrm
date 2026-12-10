import type { Activity, CreateActivity, CreateTask, TaskPage, UpdateActivity } from '@hagalecrm/shared'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { activitiesKeys } from '@/modules/activities/hooks/activities.queries'
import {
  prependToTimeline,
  removeFromTasks,
  removeFromTimeline,
  replaceInTimeline,
  updateInTasks,
  withTextChanges,
} from '@/modules/activities/lib/activity-cache'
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
      void queryClient.invalidateQueries({ queryKey: activitiesKeys.recent(crmId) })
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
    queryClient.setQueryData<TimelineData>(activitiesKeys.recent(crmId), (data) => replaceInTimeline(data, activity.id, activity))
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

export function useCreateTask(crmId: string) {
  const t = useT(activitiesMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ leadId, task }: { leadId: string; task: CreateTask }) => activitiesService.create(crmId, leadId, task),
    onSuccess: async (saved) => {
      toast.success(t('taskCreated'))
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) }),
        queryClient.invalidateQueries({ queryKey: activitiesKeys.timeline(crmId, saved.leadId) }),
        queryClient.invalidateQueries({ queryKey: activitiesKeys.recent(crmId) }),
      ])
    },
  })
}

export function useUpdateActivity(crmId: string) {
  const t = useT(activitiesMessages)
  const queryClient = useQueryClient()
  const applyActivity = useApplyActivity(crmId)

  return useMutation({
    mutationFn: ({ activity, changes }: { activity: Activity; changes: UpdateActivity }) =>
      activitiesService.update(crmId, activity.id, changes),
    onMutate: async ({ activity, changes }) => {
      await queryClient.cancelQueries({ queryKey: activitiesKeys.all(crmId) })
      applyActivity(withTextChanges(activity, changes))
      return { previous: activity }
    },
    onError: (_error, _variables, context) => {
      if (context) applyActivity(context.previous)
      toast.error(t('saveFailed'))
    },
    onSuccess: (saved) => applyActivity(saved),
    onSettled: () => queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) }),
  })
}

export function useDeleteActivity(crmId: string) {
  const t = useT(activitiesMessages)
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (activity: Activity) => activitiesService.remove(crmId, activity.id),
    onMutate: async (activity) => {
      const timelineKey = activitiesKeys.timeline(crmId, activity.leadId)
      await queryClient.cancelQueries({ queryKey: activitiesKeys.all(crmId) })
      const previousTimeline = queryClient.getQueryData<TimelineData>(timelineKey)
      const previousRecent = queryClient.getQueryData<TimelineData>(activitiesKeys.recent(crmId))
      const previousTasks = queryClient.getQueriesData<TaskPage>({ queryKey: activitiesKeys.tasks(crmId) })
      queryClient.setQueryData<TimelineData>(timelineKey, (data) => removeFromTimeline(data, activity.id))
      queryClient.setQueryData<TimelineData>(activitiesKeys.recent(crmId), (data) => removeFromTimeline(data, activity.id))
      queryClient.setQueriesData<TaskPage>({ queryKey: activitiesKeys.tasks(crmId) }, (page) => removeFromTasks(page, activity.id))
      return { previousTimeline, previousRecent, previousTasks, timelineKey }
    },
    onError: (_error, _activity, context) => {
      if (context) {
        queryClient.setQueryData(context.timelineKey, context.previousTimeline)
        queryClient.setQueryData(activitiesKeys.recent(crmId), context.previousRecent)
        context.previousTasks.forEach(([key, page]) => queryClient.setQueryData(key, page))
      }
      toast.error(t('deleteFailed'))
    },
    onSuccess: () => toast.success(t('activityDeleted')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: activitiesKeys.tasks(crmId) }),
  })
}
