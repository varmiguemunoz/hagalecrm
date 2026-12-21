import { describe, expect, it } from 'vitest'
import { NotificationDispatcher } from '@/core/notifications/notification.dispatcher'
import type { NotificationEvent } from '@/core/notifications/notification.types'
import { LEAD_EVENTS } from '@/modules/leads/events/lead.events'
import { TaskNotifierService } from '@/modules/activities/services/task-notifier.service'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'

const notice = { crmId: 'crm-1', leadId: 'lead-1', leadName: 'Valentina', actorId: 'marta' }

class RecordingDispatcher extends NotificationDispatcher {
  readonly calls: unknown[][] = []

  constructor(handlers: OutboxHandlers) {
    super(handlers, null as never, null as never, null as never, null as never)
  }

  override async dispatch(event: NotificationEvent, payload: unknown, sourceId?: string) {
    this.calls.push([event, payload, sourceId])
    return { sent: 0, failures: [] }
  }
}

function setup() {
  const outbox = new InMemoryOutbox()
  const handlers = new OutboxHandlers()
  const dispatcher = new RecordingDispatcher(handlers)
  dispatcher.onModuleInit()
  return { calls: dispatcher.calls, outbox, processor: new OutboxProcessor(outbox, handlers) }
}

describe('Notifications through the outbox', () => {
  it('only writes events while the request runs', async () => {
    const { calls, outbox } = setup()

    await outbox.add(LEAD_EVENTS.created, notice)
    await outbox.add(LEAD_EVENTS.ownerChanged, { ...notice, ownerId: 'pedro' })

    expect(outbox.events.map((event) => event.type)).toEqual(['lead.created', 'lead.owner_changed'])
    expect(calls).toEqual([])
  })

  it('turns each event into the matching notification', async () => {
    const { calls, outbox, processor } = setup()
    const task = { crmId: 'crm-1', leadId: 'lead-1', title: 'Llamar', assigneeId: 'luis', actorId: 'marta' }
    await outbox.add(LEAD_EVENTS.created, notice)
    await outbox.add(LEAD_EVENTS.ownerChanged, { ...notice, ownerId: 'pedro' })
    await new TaskNotifierService(outbox).taskAssigned(task)

    await processor.drain()

    expect(calls).toEqual([
      ['lead.created', notice, 'event-1'],
      ['lead.owner_changed', { ...notice, ownerId: 'pedro' }, 'event-2'],
      ['task.assigned', task, 'event-3'],
    ])
  })
})
