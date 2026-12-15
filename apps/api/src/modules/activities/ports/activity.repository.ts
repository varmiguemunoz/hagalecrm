import type { Activity, ActivityChanges, NewActivity } from '@/modules/activities/domain/activity'

export const ACTIVITY_REPOSITORY = Symbol('ActivityRepository')

export type TaskStatus = 'pending' | 'completed'

export interface TimelinePage {
  cursor?: string
  limit: number
}

export interface TaskQuery {
  assigneeId?: string | null
  status: TaskStatus
  page: number
  pageSize: number
}

export interface ActivityRepository {
  create(activity: NewActivity): Promise<Activity>
  findById(crmId: string, activityId: string): Promise<Activity | null>
  update(crmId: string, activityId: string, changes: ActivityChanges): Promise<Activity>
  delete(crmId: string, activityId: string): Promise<void>
  timeline(crmId: string, leadIds: string[] | 'all', page: TimelinePage): Promise<{ items: Activity[]; nextCursor: string | null }>
  tasks(crmId: string, query: TaskQuery): Promise<{ items: Activity[]; total: number }>
  dueTasks(crmId: string, until: Date): Promise<Activity[]>
  markDueNotified(crmId: string, activityIds: string[], notifiedAt: Date): Promise<void>
}
