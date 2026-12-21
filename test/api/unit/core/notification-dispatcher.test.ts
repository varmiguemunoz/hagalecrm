import { describe, expect, it } from 'vitest'
import type { Email } from '@/core/email/email-sender'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { EmailChannel } from '@/core/notifications/channels/email.channel'
import { InAppChannel } from '@/core/notifications/channels/in-app.channel'
import { WhatsappChannel } from '@/core/notifications/channels/whatsapp.channel'
import { NotificationAudience } from '@/core/notifications/notification-audience'
import { NotificationDispatcher } from '@/core/notifications/notification.dispatcher'
import { NotificationInbox } from '@/core/notifications/notification-inbox'
import type { NotificationMessage } from '@/core/notifications/notification.types'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { InMemoryWhatsappSender } from '@test/support/in-memory-whatsapp'

const SENT_AT = new Date('2026-12-07T14:00:00Z')
const lead = {
  name: 'Vale',
  phone: null,
  email: null,
  company: null,
  city: null,
  source: null,
  campaign: null,
  valueCents: null,
  currency: 'COP',
  attributes: {},
  ownerName: null,
  message: null,
}

class FixedAudience extends NotificationAudience {
  constructor(private readonly messages: NotificationMessage[]) {
    super()
  }

  async messagesFor() {
    return this.messages
  }
}

class RecordingInbox extends NotificationInbox {
  readonly whatsappSent: string[] = []

  async save(messages: NotificationMessage[]) {
    return messages.map((message, index) => ({ ...message, notificationId: `n${index}`, idempotencyKey: `notification-n${index}` }))
  }

  async markWhatsappSent(notificationId: string) {
    this.whatsappSent.push(notificationId)
  }
}

function setUp(messages: NotificationMessage[], emailSender = new InMemoryEmailSender()) {
  const handlers = new OutboxHandlers()
  const inbox = new RecordingInbox()
  const whatsapps = new InMemoryWhatsappSender()
  const whatsapp = new WhatsappChannel(whatsapps, inbox, () => SENT_AT)
  const dispatcher = new NotificationDispatcher(
    handlers,
    new FixedAudience(messages),
    new InAppChannel(inbox),
    new EmailChannel(emailSender),
    whatsapp,
  )
  dispatcher.onModuleInit()
  return { dispatcher, handlers, inbox, emails: emailSender, whatsapps }
}

const newLeadMessage = (userId: string, phone: string | null): NotificationMessage => ({
  recipient: { userId, email: `${userId}@example.com`, phone },
  data: { crmName: 'Clínica', leadName: 'Vale', lead, link: 'https://app/crm/c/leads/l' },
  inApp: { crmId: 'c', type: 'new_lead', params: { leadName: 'Vale' }, link: '/crm/c/leads/l' },
})

describe('NotificationDispatcher', () => {
  it('sends each channel of the event with its own template', async () => {
    const { dispatcher, emails, whatsapps, inbox } = setUp([newLeadMessage('marta', '+57300'), newLeadMessage('pedro', null)])

    const result = await dispatcher.dispatch('lead.created', {}, 'event-1')

    expect(emails.sent.map(({ to, subject, idempotencyKey }) => ({ to, subject, idempotencyKey }))).toEqual([
      { to: 'marta@example.com', subject: 'Nuevo lead en Clínica: Vale', idempotencyKey: 'notification-n0' },
      { to: 'pedro@example.com', subject: 'Nuevo lead en Clínica: Vale', idempotencyKey: 'notification-n1' },
    ])
    expect(whatsapps.sent.map((whatsapp) => whatsapp.to)).toEqual(['+57300'])
    expect(inbox.whatsappSent).toEqual(['n0'])
    expect(result).toEqual({ sent: 3, failures: [] })
  })

  it('does not send a WhatsApp that already went out', async () => {
    const { dispatcher, whatsapps, emails } = setUp([{ ...newLeadMessage('marta', '+57300'), whatsappSentAt: SENT_AT }])

    await dispatcher.dispatch('lead.created', {}, 'event-1')

    expect(emails.sent).toHaveLength(1)
    expect(whatsapps.sent).toEqual([])
  })

  it('emails an invitation with the key of its event', async () => {
    const invitation = { recipient: { userId: null, email: 'amy@example.com', phone: null }, idempotencyKey: 'invitation-event-9' }
    const data = { organizationName: 'Faro', role: 'admin', inviterName: null, language: 'en', link: 'https://app/invitations/tok' }
    const { dispatcher, emails } = setUp([{ ...invitation, data }])

    await dispatcher.dispatch('invitation.sent', {}, 'event-9')

    expect(emails.sent).toMatchObject([
      { to: 'amy@example.com', subject: "You're invited to Faro on HágaleCRM", idempotencyKey: 'invitation-event-9' },
    ])
    expect(emails.sent[0]?.text).toContain('https://app/invitations/tok')
  })

  it('keeps sending to everyone and fails the event so the outbox retries it', async () => {
    const sentTo: string[] = []
    const failing = new InMemoryEmailSender()
    failing.send = async ({ to }: Email) => {
      if (to === 'marta@example.com') throw new Error('provider down')
      sentTo.push(to)
    }
    const { handlers } = setUp([newLeadMessage('marta', null), newLeadMessage('pedro', null)], failing)

    await expect(handlers.find('lead.created')?.({}, 'event-1')).rejects.toThrow('provider down')
    expect(sentTo).toEqual(['pedro@example.com'])
  })
})
