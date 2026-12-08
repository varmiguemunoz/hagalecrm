import { describe, expect, it } from 'vitest'
import { ListMyTasks, ListRecentActivity } from '@/modules/activities/application/activity-queries'
import { DeleteActivity, UpdateActivity } from '@/modules/activities/application/change-activity'
import { LogActivity } from '@/modules/activities/application/log-activity'
import { newEventActivity } from '@/modules/activities/domain/activity'
import { FakeActivityDirectory, InMemoryActivityRepository, RecordingTaskNotifier } from '@test/support/in-memory-activities'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const CRM = 'crm_1'
const LEAD = 'lead_1'
const DUE = new Date('2026-12-05T15:00:00Z')
const marta = { userId: 'marta', canManageAll: false }
const pedro = { userId: 'pedro', canManageAll: false }
const admin = { userId: 'ana', canManageAll: true }

function setUp() {
  const activities = new InMemoryActivityRepository()
  const directory = new FakeActivityDirectory([LEAD], { marta: 'Marta Gómez', pedro: 'Pedro Ríos' })
  const notifier = new RecordingTaskNotifier()

  return {
    activities,
    notifier,
    logActivity: new LogActivity(activities, directory, notifier, immediateUnitOfWork),
    updateActivity: new UpdateActivity(activities, directory, notifier, immediateUnitOfWork),
    deleteActivity: new DeleteActivity(activities, immediateUnitOfWork),
    listMyTasks: new ListMyTasks(activities, directory),
    listRecentActivity: new ListRecentActivity(activities, directory),
  }
}

const task = (assigneeId: string | null) => ({
  type: 'task' as const,
  title: 'Llamar para confirmar cita',
  body: null,
  dueAt: DUE,
  assigneeId,
})

describe('Logging activities', () => {
  it('logs a call on a lead of the CRM', async () => {
    const { logActivity } = setUp()

    const call = await logActivity.execute({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'call', title: null, body: 'No contestó' },
    })

    expect(call).toMatchObject({ type: 'call', body: 'No contestó', actorId: 'marta', dueAt: null })
  })

  it('refuses leads that are not in the CRM', async () => {
    const { logActivity } = setUp()

    await expect(
      logActivity.execute({ crmId: CRM, leadId: 'other', actorId: 'marta', input: { type: 'note', title: null, body: 'Hola' } }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('assigns tasks only to users of the CRM', async () => {
    const { logActivity } = setUp()

    await expect(logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('stranger') })).rejects.toMatchObject({
      details: { reason: 'unknown_assignee' },
    })
  })
})

describe('Changing activities', () => {
  it('lets the assignee complete a task and lists it as completed', async () => {
    const { logActivity, updateActivity, listMyTasks, notifier } = setUp()
    const created = await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })
    expect(notifier.notices).toMatchObject([{ assigneeId: 'pedro', actorId: 'marta', title: 'Llamar para confirmar cita' }])

    const pendingBefore = await listMyTasks.execute(CRM, { assigneeId: 'pedro', status: 'pending', page: 1, pageSize: 20 })
    await updateActivity.execute({ crmId: CRM, activityId: created.id, actor: pedro, edits: { completed: true } })
    const completed = await listMyTasks.execute(CRM, { assigneeId: 'pedro', status: 'completed', page: 1, pageSize: 20 })

    expect(pendingBefore.total).toBe(1)
    expect(completed.items[0]).toMatchObject({ id: created.id, leadName: `Lead ${LEAD}`, assigneeName: 'Pedro Ríos' })
    expect(completed.items[0]?.completedAt).toBeInstanceOf(Date)
  })

  it('lets only the author or an admin edit', async () => {
    const { logActivity, updateActivity } = setUp()
    const created = await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })

    await expect(
      updateActivity.execute({ crmId: CRM, activityId: created.id, actor: pedro, edits: { title: 'Otra cosa' } }),
    ).rejects.toMatchObject({
      details: { reason: 'not_author' },
    })
    await expect(
      updateActivity.execute({ crmId: CRM, activityId: created.id, actor: admin, edits: { title: 'Otra cosa' } }),
    ).resolves.toMatchObject({
      title: 'Otra cosa',
    })
  })

  it('does not complete notes', async () => {
    const { logActivity, updateActivity } = setUp()
    const note = await logActivity.execute({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await expect(
      updateActivity.execute({ crmId: CRM, activityId: note.id, actor: marta, edits: { completed: true } }),
    ).rejects.toMatchObject({
      code: 'INVALID',
    })
  })

  it('keeps automatic events untouched', async () => {
    const { activities, deleteActivity } = setUp()
    const event = await activities.create(newEventActivity(CRM, LEAD, 'marta', 'lead_created', { origin: 'manual' }))

    await expect(deleteActivity.execute(CRM, event.id, admin)).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('deletes an activity of its author', async () => {
    const { logActivity, deleteActivity, activities } = setUp()
    const note = await logActivity.execute({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await deleteActivity.execute(CRM, note.id, marta)

    expect(activities.activities).toHaveLength(0)
  })
})

describe('Recent activity', () => {
  it('lists the newest activity of the CRM with lead and author names', async () => {
    const { logActivity, listRecentActivity } = setUp()
    await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: { type: 'note', title: null, body: 'Primera' } })
    await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'pedro', input: { type: 'call', title: null, body: 'Segunda' } })

    const { items } = await listRecentActivity.execute(CRM, { limit: 5 })

    expect(items.map((item) => item.body)).toEqual(['Segunda', 'Primera'])
    expect(items[0]).toMatchObject({ leadName: `Lead ${LEAD}`, actorName: 'Pedro Ríos' })
  })
})
