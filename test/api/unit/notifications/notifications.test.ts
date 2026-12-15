import { describe, expect, it } from 'vitest'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { NotifyUsers } from '@/modules/notifications/application/notify-users'
import { SendWeeklyReports } from '@/modules/notifications/application/send-weekly-reports'
import { InMemoryActivityRepository } from '@test/support/in-memory-activities'
import {
  FakeNotificationDirectory,
  InMemoryNotificationRepository,
  InMemoryNotificationSettings,
  RecordingNotificationMailer,
  RecordingReportMailer,
  RecordingWhatsappQueue,
} from '@test/support/in-memory-notifications'
import { NotifyDueTasks } from '@/modules/notifications/application/notify-due-tasks'

const CRM = 'crm_1'

function setUp() {
  const notifications = new InMemoryNotificationRepository()
  const settings = new InMemoryNotificationSettings()
  const directory = new FakeNotificationDirectory(CRM, { marta: 'admin', pedro: 'seller', luis: 'seller' })
  const mailer = new RecordingNotificationMailer()
  const notifyUsers = new NotifyUsers(notifications, directory, mailer)
  const events = new NotificationEvents(notifyUsers, settings, directory, new RecordingWhatsappQueue())
  return { notifications, settings, directory, mailer, events }
}

const lead = { crmId: CRM, leadId: 'lead_1', leadName: 'Valentina', actorId: 'pedro' }

describe('NotificationEvents', () => {
  it('tells the admins about a new lead, in the app and by email', async () => {
    const { events, notifications, mailer } = setUp()

    await events.newLead({ ...lead, actorId: 'system' })

    expect(notifications.items).toMatchObject([
      { userId: 'marta', type: 'new_lead', params: { leadName: 'Valentina', crmName: 'Clínica' } },
    ])
    expect(mailer.sent.map((email) => email.to)).toEqual(['marta@example.com'])
  })

  it('creates the notice only once when the same event runs again', async () => {
    const { events, notifications } = setUp()

    await events.newLead({ ...lead, actorId: 'system' }, 'event-1')
    await events.newLead({ ...lead, actorId: 'system' }, 'event-1')

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['marta'])
  })

  it('uses the chosen recipients and never notifies the person who acted', async () => {
    const { events, notifications, settings } = setUp()
    await settings.save({ crmId: CRM, newLeadRecipients: ['pedro', 'luis'], weeklyReportRecipients: null })

    await events.newLead(lead)

    expect(notifications.items.map((notification) => notification.userId)).toEqual(['luis'])
  })

  it('ignores people who are no longer in the CRM', async () => {
    const { events, notifications } = setUp()

    await events.leadAssigned(lead, 'former_member')

    expect(notifications.items).toHaveLength(0)
  })
})

describe('Scheduled jobs', () => {
  it('reminds the assignee once about a task that is about to be due', async () => {
    const { events, directory, notifications } = setUp()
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

    const notified = await new NotifyDueTasks(directory, activities, events).execute(now)

    expect(notified).toBe(1)
    expect(notifications.items).toMatchObject([{ userId: 'luis', type: 'task_due', params: { title: 'Llamar' } }])
  })

  it('sends the weekly report to the admins with the week numbers and the guarantee', async () => {
    const { directory, settings } = setUp()
    const mailer = new RecordingReportMailer()
    const stats = { summary: async () => ({ received: 12, delivered: 10, contacted: 8, qualified: 4, won: 1, pending: 2 }) }
    const guarantees = { guaranteedLeadsPerMonth: async () => 25 }

    const sent = await new SendWeeklyReports(directory, settings, stats, guarantees, mailer).execute(new Date('2026-12-07T13:00:00Z'))

    expect(sent).toBe(1)
    expect(mailer.reports[0]).toMatchObject({
      to: 'marta@example.com',
      report: { crmName: 'Clínica', week: { delivered: 10 }, guaranteedLeadsPerMonth: 25 },
    })
  })
})
