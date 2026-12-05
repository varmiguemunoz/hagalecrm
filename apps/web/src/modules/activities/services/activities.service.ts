import {
  activitySchema,
  activityTimelineSchema,
  type CreateActivity,
  type TaskStatus,
  taskPageSchema,
  type UpdateActivity,
} from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export const TIMELINE_PAGE_SIZE = 20
export const TASKS_PAGE_SIZE = 25
export const RECENT_PAGE_SIZE = 8

export interface TaskFilter {
  status: TaskStatus
  page: number
}

const activityPath = (crmId: string, activityId: string) => `/crms/${crmId}/activities/${activityId}`
const leadActivitiesPath = (crmId: string, leadId: string) => `/crms/${crmId}/leads/${leadId}/activities`

export const activitiesService = {
  timeline: async (crmId: string, leadId: string, cursor: string | null) => {
    const params = { limit: TIMELINE_PAGE_SIZE, cursor: cursor ?? undefined }
    const response = await http.get(leadActivitiesPath(crmId, leadId), { params })
    return activityTimelineSchema.parse(response.data)
  },

  timelineOfLeads: async (crmId: string, leadIds: string[], cursor: string | null) => {
    const params = { leadIds: leadIds.join(','), limit: TIMELINE_PAGE_SIZE, cursor: cursor ?? undefined }
    const response = await http.get(`/crms/${crmId}/activities`, { params })
    return activityTimelineSchema.parse(response.data)
  },

  recent: async (crmId: string, cursor: string | null) => {
    const params = { limit: RECENT_PAGE_SIZE, cursor: cursor ?? undefined }
    const response = await http.get(`/crms/${crmId}/activities/recent`, { params })
    return activityTimelineSchema.parse(response.data)
  },

  create: async (crmId: string, leadId: string, activity: CreateActivity) => {
    const response = await http.post(leadActivitiesPath(crmId, leadId), activity)
    return activitySchema.parse(response.data)
  },

  update: async (crmId: string, activityId: string, changes: UpdateActivity) => {
    const response = await http.patch(activityPath(crmId, activityId), changes)
    return activitySchema.parse(response.data)
  },

  remove: async (crmId: string, activityId: string) => {
    await http.delete(activityPath(crmId, activityId))
  },

  myTasks: async (crmId: string, { status, page }: TaskFilter) => {
    const response = await http.get(`/crms/${crmId}/my-tasks`, { params: { status, page, pageSize: TASKS_PAGE_SIZE } })
    return taskPageSchema.parse(response.data)
  },
}
