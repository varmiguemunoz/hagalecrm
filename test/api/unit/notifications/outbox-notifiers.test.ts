import { describe, expect, it } from 'vitest'
import type { NewLeadWhatsappService } from '@/modules/notifications/services/new-lead-whatsapp.service'
import type { NotificationEventsService } from '@/modules/notifications/services/notification-events.service'
import { NotificationEventsSubscriber } from '@/modules/notifications/subscribers/notification-events.subscriber'
import { LEAD_EVENTS } from '@/modules/leads/events/lead.events'
import { TaskNotifierService } from '@/modules/activities/services/task-notifier.service'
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
  } as unknown as NotificationEventsService
  const outbox = new InMemoryOutbox()
  const handlers = new OutboxHandlers()
  const sendNewLeadWhatsapp = {
    send: async (...args: unknown[]) => void calls.push(['newLeadWhatsapp', ...args]),
  } as unknown as NewLeadWhatsappService
  new NotificationEventsSubscriber(handlers, events, sendNewLeadWhatsapp).onModuleInit()
  return { calls, outbox, processor: new OutboxProcessor(outbox, handlers) }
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
      ['newLead', notice, 'event-1'],
      ['leadAssigned', notice, 'pedro', 'event-2'],
      ['taskAssigned', task, 'event-3'],
    ])
  })
})
