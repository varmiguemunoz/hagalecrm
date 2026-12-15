import { describe, expect, it } from 'vitest'
import { UpdateActivity } from '@/modules/activities/application/update-activity'
import { LogActivity } from '@/modules/activities/application/log-activity'
import { newEventActivity } from '@/modules/activities/domain/activity'
import { FakeActivityDirectory, InMemoryActivityRepository, RecordingTaskNotifier } from '@test/support/in-memory-activities'
import { immediateUnitOfWork } from '@test/support/unit-of-work'
import { DeleteActivity } from '@/modules/activities/application/delete-activity'
import { ListRecentActivity } from '@/modules/activities/application/list-recent-activity'
import { ListTasks } from '@/modules/activities/application/list-tasks'

const CRM = 'crm_1'
const LEAD = 'lead_1'
const DUE = new Date('2026-12-05T15:00:00Z')
const pedroViewer = { userId: 'pedro', canSeeAll: false }
const adminViewer = { userId: 'ana', canSeeAll: true }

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
    listTasks: new ListTasks(activities, directory),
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
    const { logActivity, updateActivity, listTasks, notifier } = setUp()
    const created = await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })
    expect(notifier.notices).toMatchObject([{ assigneeId: 'pedro', actorId: 'marta', title: 'Llamar para confirmar cita' }])

    const pendingBefore = await listTasks.execute(CRM, pedroViewer, { assigneeId: 'pedro', status: 'pending', page: 1, pageSize: 20 })
    await updateActivity.execute({ crmId: CRM, activityId: created.id, actorId: 'pedro', edits: { completed: true } })
    const completed = await listTasks.execute(CRM, pedroViewer, { assigneeId: 'pedro', status: 'completed', page: 1, pageSize: 20 })

    expect(pendingBefore.total).toBe(1)
    expect(completed.items[0]).toMatchObject({ id: created.id, leadName: `Lead ${LEAD}`, assigneeName: 'Pedro Ríos' })
    expect(completed.items[0]?.completedAt).toBeInstanceOf(Date)
  })

  it('lets only the author edit, not even an admin', async () => {
    const { logActivity, updateActivity } = setUp()
    const created = await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })

    for (const actorId of ['pedro', 'ana']) {
      await expect(
        updateActivity.execute({ crmId: CRM, activityId: created.id, actorId, edits: { title: 'Otra cosa' } }),
      ).rejects.toMatchObject({ details: { reason: 'not_author' } })
    }
    await expect(
      updateActivity.execute({ crmId: CRM, activityId: created.id, actorId: 'marta', edits: { title: 'Otra cosa' } }),
    ).resolves.toMatchObject({ title: 'Otra cosa' })
  })

  it('lets only the author delete', async () => {
    const { logActivity, deleteActivity } = setUp()
    const note = await logActivity.execute({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await expect(deleteActivity.execute(CRM, note.id, 'ana')).rejects.toMatchObject({ details: { reason: 'not_author' } })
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
      updateActivity.execute({ crmId: CRM, activityId: note.id, actorId: 'marta', edits: { completed: true } }),
    ).rejects.toMatchObject({
      code: 'INVALID',
    })
  })

  it('keeps automatic events untouched', async () => {
    const { activities, deleteActivity } = setUp()
    const event = await activities.create(newEventActivity(CRM, LEAD, 'marta', 'lead_created', { origin: 'manual' }))

    await expect(deleteActivity.execute(CRM, event.id, 'marta')).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('deletes an activity of its author', async () => {
    const { logActivity, deleteActivity, activities } = setUp()
    const note = await logActivity.execute({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await deleteActivity.execute(CRM, note.id, 'marta')

    expect(activities.activities).toHaveLength(0)
  })
})

describe('Listing tasks', () => {
  it('shows admins the tasks of everyone, of one person or unassigned', async () => {
    const { logActivity, listTasks } = setUp()
    await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })
    await logActivity.execute({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task(null) })
    const page = { status: 'pending' as const, page: 1, pageSize: 20 }

    const everyone = await listTasks.execute(CRM, adminViewer, page)
    const ofPedro = await listTasks.execute(CRM, adminViewer, { ...page, assigneeId: 'pedro' })
    const unassigned = await listTasks.execute(CRM, adminViewer, { ...page, assigneeId: null })

    expect([everyone.total, ofPedro.total, unassigned.total]).toEqual([2, 1, 1])
  })

  it('keeps sellers on their own tasks', async () => {
    const { listTasks } = setUp()
    const page = { status: 'pending' as const, page: 1, pageSize: 20 }

    await expect(listTasks.execute(CRM, pedroViewer, page)).rejects.toMatchObject({ details: { reason: 'not_allowed' } })
    await expect(listTasks.execute(CRM, pedroViewer, { ...page, assigneeId: 'marta' })).rejects.toMatchObject({ code: 'FORBIDDEN' })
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
