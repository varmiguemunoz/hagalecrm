import { describe, expect, it } from 'vitest'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { EmailChannel } from '@/core/notifications/channels/email.channel'
import { InAppChannel } from '@/core/notifications/channels/in-app.channel'
import { WhatsappChannel } from '@/core/notifications/channels/whatsapp.channel'
import { NotificationDispatcher } from '@/core/notifications/notification.dispatcher'
import type { LeadStatsRepository } from '@/modules/leads'
import type { CrmGuaranteesService } from '@/modules/notifications/services/crm-guarantees.service'
import { DueTasksService } from '@/modules/notifications/services/due-tasks.service'
import { LeadDetailsService } from '@/modules/notifications/services/lead-details.service'
import { NoticeRecipientsService } from '@/modules/notifications/services/notice-recipients.service'
import { NotificationAudienceService } from '@/modules/notifications/services/notification-audience.service'
import { NotificationInboxService } from '@/modules/notifications/services/notification-inbox.service'
import { WeeklyReportService } from '@/modules/notifications/services/weekly-report.service'
import { InMemoryActivityRepository } from '@test/support/in-memory-activities'
import {
  FakeNotificationDirectory,
  InMemoryNotificationRepository,
  InMemoryNotificationSettings,
} from '@test/support/in-memory-notifications'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { InMemoryWhatsappSender } from '@test/support/in-memory-whatsapp'

const CRM = 'crm_1'

type Roles = ConstructorParameters<typeof FakeNotificationDirectory>[1]
const CRM_TEAM: Roles = { marta: 'admin', pedro: 'seller', luis: 'seller' }

class FakeLeadDetails extends LeadDetailsService {
  constructor() {
    super(null as never, null as never, null as never)
  }

  override async find() {
    return {
      name: 'Valentina',
      phone: '+573001234567',
      email: 'valentina@example.com',
      company: null,
      city: 'Medellín',
      source: 'meta',
      campaign: null,
      valueCents: 250_000_000,
      currency: 'COP' as const,
      attributes: { servicio: 'Ortodoncia' },
      ownerName: null,
      message: 'Quiero una <b>cita</b>',
    }
  }
}

function setUp(agencyPeople: Roles = {}, crmTeam: Roles = CRM_TEAM) {
  const notifications = new InMemoryNotificationRepository()
  const settings = new InMemoryNotificationSettings()
  const directory = new FakeNotificationDirectory(CRM, { ...crmTeam, ...agencyPeople })
  const emails = new InMemoryEmailSender()
  const audience = new NotificationAudienceService(new NoticeRecipientsService(directory, new FakeLeadDetails()), settings, directory)
  const inbox = new NotificationInboxService(notifications)
  const whatsapp = new WhatsappChannel(new InMemoryWhatsappSender(), inbox, () => new Date())
  const dispatcher = new NotificationDispatcher(new OutboxHandlers(), audience, new InAppChannel(inbox), new EmailChannel(emails), whatsapp)
  return { notifications, settings, directory, emails, dispatcher }
}

const lead = { crmId: CRM, leadId: 'lead_1', leadName: 'Valentina', actorId: 'pedro' }

describe('NotificationDispatcher', () => {
  it('tells every member of the CRM about a new lead, in the app and by email', async () => {
    const { dispatcher, notifications, emails } = setUp()

    await dispatcher.dispatch('lead.created', { ...lead, actorId: 'system' })

    expect(notifications.items).toMatchObject([
      { userId: 'marta', type: 'new_lead', params: { leadName: 'Valentina', crmName: 'Clínica' } },
      { userId: 'pedro', type: 'new_lead' },
      { userId: 'luis', type: 'new_lead' },
    ])
    expect(emails.sent.map((email) => email.to)).toEqual(['marta@example.com', 'pedro@example.com', 'luis@example.com'])
  })

  it('emails every detail of the lead even when nobody saved a phone', async () => {
    const { dispatcher, emails } = setUp()

    await dispatcher.dispatch('lead.created', { ...lead, actorId: 'system' })

    const [email] = emails.sent
    for (const detail of [
      'Teléfono: +573001234567',
      'Email: valentina@example.com',
      'Ciudad: Medellín',
      'Fuente: meta',
      'Valor: 2.500.000 COP',
      'servicio: Ortodoncia',
      'Mensaje: Quiero una <b>cita</b>',
    ]) {
      expect(email?.text).toContain(detail)
    }
    expect(email?.text).not.toContain('Empresa')
    expect(email?.html).toContain('href="tel:+573001234567"')
    expect(email?.html).toContain('Quiero una &lt;b&gt;cita&lt;/b&gt;')
  })

  it('creates the notice only once when the same event runs again', async () => {
    const { dispatcher, notifications } = setUp()

    await dispatcher.dispatch('lead.created', { ...lead, actorId: 'system' }, 'event-1')
    await dispatcher.dispatch('lead.created', { ...lead, actorId: 'system' }, 'event-1')

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['marta', 'pedro', 'luis'])
  })

  it('adds the chosen agency people to the CRM team and never notifies the person who acted', async () => {
    const { dispatcher, notifications, settings } = setUp({ ana: 'agency_admin', amy: 'agency_admin' })
    await settings.save({ crmId: CRM, newLeadRecipients: ['amy'], weeklyReportRecipients: null })

    await dispatcher.dispatch('lead.created', lead)

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['marta', 'luis', 'amy'])
  })

  it('tells nobody about a lead, its owner or its tasks once the lead was deleted', async () => {
    const { dispatcher, notifications, directory, emails } = setUp()
    directory.deletedLeadIds.add('lead_1')

    await dispatcher.dispatch('lead.created', lead, 'event-1')
    await dispatcher.dispatch('lead.owner_changed', { ...lead, ownerId: 'luis' }, 'event-2')
    await dispatcher.dispatch(
      'task.assigned',
      { crmId: CRM, leadId: 'lead_1', title: 'Llamar', assigneeId: 'luis', actorId: 'pedro' },
      'event-3',
    )

    expect(notifications.items).toEqual([])
    expect(emails.sent).toEqual([])
  })

  it('keeps the agency people out unless they are chosen', async () => {
    const { dispatcher, notifications } = setUp({ ana: 'agency_admin' })

    await dispatcher.dispatch('lead.created', lead)

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['marta', 'luis'])
  })

  it('tells the agency people while the CRM has no team of its own', async () => {
    const { dispatcher, notifications } = setUp({}, { ana: 'agency_admin', amy: 'agency_admin' })

    await dispatcher.dispatch('lead.created', { ...lead, actorId: 'system' })

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['ana', 'amy'])
  })

  it('ignores people who are no longer in the CRM', async () => {
    const { dispatcher, notifications } = setUp()

    await dispatcher.dispatch('lead.owner_changed', { ...lead, ownerId: 'former_member' })

    expect(notifications.items).toHaveLength(0)
  })
})

describe('Scheduled jobs', () => {
  it('reminds the assignee once about a task that is about to be due', async () => {
    const { dispatcher, directory, notifications } = setUp()
    const activities = new InMemoryActivityRepository()
    const now = new Date('2026-12-07T14:00:00Z')
    await activities.create({
      crmId: CRM,
      leadId: 'lead_1',
      type: 'task',
      event: null,
      title: 'Llamar',
      body: null,
      data: {},
      dueAt: new Date('2026-12-07T14:30:00Z'),
      assigneeId: 'luis',
      completedAt: null,
      actorId: 'marta',
    })

    const notified = await new DueTasksService(directory, activities, dispatcher).notify(now)

    expect(notified).toBe(1)
    expect(notifications.items).toMatchObject([{ userId: 'luis', type: 'task_due', params: { title: 'Llamar' } }])
  })

  it('sends the weekly report to the admins with the week numbers and the guarantee', async () => {
    const { directory, dispatcher, emails } = setUp()
    const stats = {
      summary: async () => ({ received: 12, delivered: 10, contacted: 8, qualified: 4, won: 1, pending: 2 }),
    } as unknown as LeadStatsRepository
    const guarantees = { guaranteedLeadsPerMonth: async () => 25 } as unknown as CrmGuaranteesService

    const sent = await new WeeklyReportService(directory, stats, guarantees, dispatcher).send(new Date('2026-12-07T13:00:00Z'))

    expect(sent).toBe(1)
    expect(emails.sent[0]).toMatchObject({ to: 'marta@example.com', subject: 'Reporte semanal de Clínica' })
    expect(emails.sent[0]?.text).toContain('Leads entregados: 10')
    expect(emails.sent[0]?.text).toContain('Entregados este mes / garantizados: 10 / 25')
  })
})
