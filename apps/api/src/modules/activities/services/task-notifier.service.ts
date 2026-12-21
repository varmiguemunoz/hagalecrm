import { Injectable } from '@nestjs/common'
import { EventOutbox } from '@/core/events/event-outbox'
import { TASK_EVENTS, type TaskNotice } from '@/modules/activities/events/task.events'

@Injectable()
class TaskNotifierService {
  constructor(private readonly outbox: EventOutbox) {}

  taskAssigned(notice: TaskNotice) {
    return this.outbox.add(TASK_EVENTS.assigned, notice)
  }
}

export { TaskNotifierService }
