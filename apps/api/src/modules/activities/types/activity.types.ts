type ActivityType = 'note' | 'comment' | 'call' | 'meeting' | 'task' | 'event'
type LoggedActivityType = Exclude<ActivityType, 'task' | 'event'>
type LeadEvent = 'lead_created' | 'stage_changed' | 'owner_changed' | 'lead_discarded' | 'lead_restored' | 'duplicate_received'
type ActivityData = Record<string, string | null>
type TaskStatus = 'pending' | 'completed'

interface Activity {
  id: string
  crmId: string
  leadId: string
  type: ActivityType
  event: LeadEvent | null
  title: string | null
  body: string | null
  data: ActivityData
  dueAt: Date | null
  assigneeId: string | null
  completedAt: Date | null
  actorId: string
  createdAt: Date
  updatedAt: Date
}

type NewActivity = Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>

type ActivityChanges = Partial<Pick<Activity, 'title' | 'body' | 'dueAt' | 'assigneeId' | 'completedAt'>>

interface ActivityView extends Activity {
  leadName: string | null
  actorName: string | null
  assigneeName: string | null
}

interface TimelinePage {
  cursor?: string
  limit: number
}

interface TaskQuery {
  assigneeId?: string | null
  status: TaskStatus
  page: number
  pageSize: number
}

interface TaskViewer {
  userId: string
  canSeeAll: boolean
}

type ActivityInput =
  | { type: LoggedActivityType; title: string | null; body: string }
  | { type: 'task'; title: string; body: string | null; dueAt: Date; assigneeId: string | null }

interface LogActivityCommand {
  crmId: string
  leadId: string
  actorId: string
  input: ActivityInput
}

interface ActivityEdits {
  title?: string | null
  body?: string | null
  dueAt?: Date
  assigneeId?: string | null
  completed?: boolean
}

interface UpdateActivityCommand {
  crmId: string
  activityId: string
  actorId: string
  edits: ActivityEdits
}

export type {
  Activity,
  ActivityChanges,
  ActivityData,
  ActivityEdits,
  ActivityInput,
  ActivityType,
  ActivityView,
  LeadEvent,
  LogActivityCommand,
  LoggedActivityType,
  NewActivity,
  TaskQuery,
  TaskStatus,
  TaskViewer,
  TimelinePage,
  UpdateActivityCommand,
}
