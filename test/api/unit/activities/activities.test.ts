import { describe, expect, it } from 'vitest'
import { newEventActivity } from '@/modules/activities'
import { ActivitiesService } from '@/modules/activities/services/activities.service'
import { TasksService } from '@/modules/activities/services/tasks.service'
import { FakeActivityDirectory, InMemoryActivityRepository, RecordingTaskNotifier } from '@test/support/in-memory-activities'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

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
    service: new ActivitiesService(activities, directory, notifier, immediateUnitOfWork),
    tasks: new TasksService(activities, directory),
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
    const { service } = setUp()

    const call = await service.log({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'call', title: null, body: 'No contestó' },
    })

    expect(call).toMatchObject({ type: 'call', body: 'No contestó', actorId: 'marta', dueAt: null })
  })

  it('refuses leads that are not in the CRM', async () => {
    const { service } = setUp()

    await expect(
      service.log({ crmId: CRM, leadId: 'other', actorId: 'marta', input: { type: 'note', title: null, body: 'Hola' } }),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })

  it('assigns tasks only to users of the CRM', async () => {
    const { service } = setUp()

    await expect(service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('stranger') })).rejects.toMatchObject({
      details: { reason: 'unknown_assignee' },
    })
  })
})

describe('Changing activities', () => {
  it('lets the assignee complete a task and lists it as completed', async () => {
    const { service, tasks, notifier } = setUp()
    const created = await service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })
    expect(notifier.notices).toMatchObject([{ assigneeId: 'pedro', actorId: 'marta', title: 'Llamar para confirmar cita' }])

    const pendingBefore = await tasks.list(CRM, pedroViewer, { assigneeId: 'pedro', status: 'pending', page: 1, pageSize: 20 })
    await service.update({ crmId: CRM, activityId: created.id, actorId: 'pedro', edits: { completed: true } })
    const completed = await tasks.list(CRM, pedroViewer, { assigneeId: 'pedro', status: 'completed', page: 1, pageSize: 20 })

    expect(pendingBefore.total).toBe(1)
    expect(completed.items[0]).toMatchObject({ id: created.id, leadName: `Lead ${LEAD}`, assigneeName: 'Pedro Ríos' })
    expect(completed.items[0]?.completedAt).toBeInstanceOf(Date)
  })

  it('lets only the author edit, not even an admin', async () => {
    const { service } = setUp()
    const created = await service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })

    for (const actorId of ['pedro', 'ana']) {
      await expect(service.update({ crmId: CRM, activityId: created.id, actorId, edits: { title: 'Otra cosa' } })).rejects.toMatchObject({
        details: { reason: 'not_author' },
      })
    }
    await expect(
      service.update({ crmId: CRM, activityId: created.id, actorId: 'marta', edits: { title: 'Otra cosa' } }),
    ).resolves.toMatchObject({ title: 'Otra cosa' })
  })

  it('lets only the author delete', async () => {
    const { service } = setUp()
    const note = await service.log({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await expect(service.delete(CRM, note.id, 'ana')).rejects.toMatchObject({ details: { reason: 'not_author' } })
  })

  it('does not complete notes', async () => {
    const { service } = setUp()
    const note = await service.log({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await expect(service.update({ crmId: CRM, activityId: note.id, actorId: 'marta', edits: { completed: true } })).rejects.toMatchObject({
      code: 'INVALID',
    })
  })

  it('keeps automatic events untouched', async () => {
    const { activities, service } = setUp()
    const event = await activities.create(newEventActivity(CRM, LEAD, 'marta', 'lead_created', { origin: 'manual' }))

    await expect(service.delete(CRM, event.id, 'marta')).rejects.toMatchObject({ code: 'CONFLICT' })
  })

  it('deletes an activity of its author', async () => {
    const { service, activities } = setUp()
    const note = await service.log({
      crmId: CRM,
      leadId: LEAD,
      actorId: 'marta',
      input: { type: 'note', title: null, body: 'Hola' },
    })

    await service.delete(CRM, note.id, 'marta')

    expect(activities.activities).toHaveLength(0)
  })
})

describe('Listing tasks', () => {
  it('shows admins the tasks of everyone, of one person or unassigned', async () => {
    const { service, tasks } = setUp()
    await service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task('pedro') })
    await service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: task(null) })
    const page = { status: 'pending' as const, page: 1, pageSize: 20 }

    const everyone = await tasks.list(CRM, adminViewer, page)
    const ofPedro = await tasks.list(CRM, adminViewer, { ...page, assigneeId: 'pedro' })
    const unassigned = await tasks.list(CRM, adminViewer, { ...page, assigneeId: null })

    expect([everyone.total, ofPedro.total, unassigned.total]).toEqual([2, 1, 1])
  })

  it('keeps sellers on their own tasks', async () => {
    const { tasks } = setUp()
    const page = { status: 'pending' as const, page: 1, pageSize: 20 }

    await expect(tasks.list(CRM, pedroViewer, page)).rejects.toMatchObject({ details: { reason: 'not_allowed' } })
    await expect(tasks.list(CRM, pedroViewer, { ...page, assigneeId: 'marta' })).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})

describe('Recent activity', () => {
  it('lists the newest activity of the CRM with lead and author names', async () => {
    const { service } = setUp()
    await service.log({ crmId: CRM, leadId: LEAD, actorId: 'marta', input: { type: 'note', title: null, body: 'Primera' } })
    await service.log({ crmId: CRM, leadId: LEAD, actorId: 'pedro', input: { type: 'call', title: null, body: 'Segunda' } })

    const { items } = await service.listRecent(CRM, { limit: 5 })

    expect(items.map((item) => item.body)).toEqual(['Segunda', 'Primera'])
    expect(items[0]).toMatchObject({ leadName: `Lead ${LEAD}`, actorName: 'Pedro Ríos' })
  })
})
