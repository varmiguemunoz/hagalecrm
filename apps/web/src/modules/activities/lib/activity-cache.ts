import type { Activity, ActivityTimeline, TaskPage } from '@hagalecrm/shared'
import type { InfiniteData } from '@tanstack/react-query'

export type TimelineData = InfiniteData<ActivityTimeline, string | null>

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

export function updateInTasks(page: TaskPage | undefined, activity: Activity): TaskPage | undefined {
  if (!page) return page
  return { ...page, items: page.items.map((item) => (item.id === activity.id ? activity : item)) }
}
