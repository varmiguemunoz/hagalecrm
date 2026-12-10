import type { Activity, TaskPage, UpdateActivity } from '@hagalecrm/shared'
import type { TimelineData } from '@/modules/activities/types/activities.types'

export function prependToTimeline(data: TimelineData | undefined, activity: Activity): TimelineData | undefined {
  if (!data) return data
  const [first, ...rest] = data.pages
  if (!first) return data
  return { ...data, pages: [{ ...first, items: [activity, ...first.items] }, ...rest] }
}

export function replaceInTimeline(data: TimelineData | undefined, activityId: string, activity: Activity): TimelineData | undefined {
  if (!data) return data
  const pages = data.pages.map((page) => ({ ...page, items: page.items.map((item) => (item.id === activityId ? activity : item)) }))
  return { ...data, pages }
}

export function removeFromTimeline(data: TimelineData | undefined, activityId: string): TimelineData | undefined {
  if (!data) return data
  const pages = data.pages.map((page) => ({ ...page, items: page.items.filter((item) => item.id !== activityId) }))
  return { ...data, pages }
}

export function removeFromTasks(page: TaskPage | undefined, activityId: string): TaskPage | undefined {
  if (!page) return page
  return { ...page, items: page.items.filter((item) => item.id !== activityId), total: Math.max(page.total - 1, 0) }
}

export function withTextChanges(activity: Activity, changes: UpdateActivity): Activity {
  const title = changes.title === undefined ? activity.title : changes.title
  const body = changes.body === undefined ? activity.body : changes.body
  return { ...activity, title, body, updatedAt: new Date().toISOString() }
}

export function updateInTasks(page: TaskPage | undefined, activity: Activity): TaskPage | undefined {
  if (!page) return page
  return { ...page, items: page.items.map((item) => (item.id === activity.id ? activity : item)) }
}
