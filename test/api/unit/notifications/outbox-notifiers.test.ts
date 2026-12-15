import { describe, expect, it } from 'vitest'
import type { NotificationEvents } from '@/modules/notifications/application/notification-events'
import type { SendNewLeadWhatsapp } from '@/modules/notifications/application/send-new-lead-whatsapp'
import { NotificationEventsSubscriber } from '@/modules/notifications/adapters/notification-events.subscriber'
import { OutboxLeadNotifier } from '@/modules/leads/adapters/lead-notifier.outbox'
import { OutboxTaskNotifier } from '@/modules/activities/adapters/task-notifier.outbox'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'

const notice = { crmId: 'crm-1', leadId: 'lead-1', leadName: 'Valentina', actorId: 'marta' }

function setup() {
  const calls: unknown[][] = []
  const events = {
    newLead: async (...args: unknown[]) => void calls.push(['newLead', ...args]),
    leadAssigned: async (...args: unknown[]) => void calls.push(['leadAssigned', ...args]),
    taskAssigned: async (...args: unknown[]) => void calls.push(['taskAssigned', ...args]),
  } as unknown as NotificationEvents
  const outbox = new InMemoryOutbox()
  const handlers = new OutboxHandlers()
  const sendNewLeadWhatsapp = {
    execute: async (...args: unknown[]) => void calls.push(['newLeadWhatsapp', ...args]),
  } as unknown as SendNewLeadWhatsapp
  new NotificationEventsSubscriber(handlers, events, sendNewLeadWhatsapp).onModuleInit()
  return { calls, outbox, processor: new OutboxProcessor(outbox, handlers) }
}

describe('Notifications through the outbox', () => {
  it('only writes events while the request runs', async () => {
    const { calls, outbox } = setup()

    await new OutboxLeadNotifier(outbox).leadCreated(notice)
    await new OutboxLeadNotifier(outbox).ownerChanged(notice, 'pedro')

    expect(outbox.events.map((event) => event.type)).toEqual(['lead.created', 'lead.owner_changed'])
    expect(calls).toEqual([])
  })

  it('turns each event into the matching notification', async () => {
    const { calls, outbox, processor } = setup()
    const task = { crmId: 'crm-1', leadId: 'lead-1', title: 'Llamar', assigneeId: 'luis', actorId: 'marta' }
    await new OutboxLeadNotifier(outbox).leadCreated(notice)
    await new OutboxLeadNotifier(outbox).ownerChanged(notice, 'pedro')
    await new OutboxTaskNotifier(outbox).taskAssigned(task)

    await processor.drain()

    expect(calls).toEqual([
      ['newLead', notice, 'event-1'],
      ['leadAssigned', notice, 'pedro', 'event-2'],
      ['taskAssigned', task, 'event-3'],
    ])
  })
})
