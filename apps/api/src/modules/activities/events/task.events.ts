const TASK_EVENTS = {
  assigned: 'task.assigned',
} as const

interface TaskNotice {
  crmId: string
  leadId: string
  title: string
  assigneeId: string
  actorId: string
}

export { TASK_EVENTS, type TaskNotice }
