export const TASK_NOTIFIER = Symbol('TaskNotifier')

export interface TaskNotice {
  crmId: string
  leadId: string
  title: string
  assigneeId: string
  actorId: string
}

export interface TaskNotifier {
  taskAssigned(notice: TaskNotice): Promise<void>
}
