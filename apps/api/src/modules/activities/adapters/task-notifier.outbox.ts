import { Inject, Injectable } from '@nestjs/common'
import { EVENT_OUTBOX, type EventOutbox } from '@/core/events/event-outbox'
import { TASK_EVENTS } from '@/modules/activities/ports/task-events'
import type { TaskNotice, TaskNotifier } from '@/modules/activities/ports/task-notifier'

@Injectable()
export class OutboxTaskNotifier implements TaskNotifier {
  constructor(@Inject(EVENT_OUTBOX) private readonly outbox: EventOutbox) {}

  taskAssigned(notice: TaskNotice) {
    return this.outbox.add(TASK_EVENTS.assigned, notice)
  }
}
