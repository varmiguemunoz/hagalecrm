import { activitySchema, activityTimelineSchema, apiErrorSchema, leadSchema, stageListSchema, taskPageSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Activities', () => {
  let app: INestApplication
  let crm: Organization
  let otherCrm: Organization
  let leadId: string
  let taskId: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => request(app.getHttpServer()).patch(path).set(authHeader(userId)).send(body),
    delete: (path: string) => request(app.getHttpServer()).delete(path).set(authHeader(userId)),
  })

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    otherCrm = await create.crm('Taller Ruiz', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    await create.member('luis', crm.id, 'seller')
    await create.member('tom', otherCrm.id, 'admin')
    for (const user of ['marta', 'pedro', 'luis']) await as(user).get('/me').expect(200)

    const lead = { name: 'Valentina', company: null, phone: '3001234567', email: null, city: null, source: null, campaign: null }
    const body = { ...lead, valueCents: null, currency: 'USD', ownerId: null, attributes: {} }
    leadId = leadSchema.parse((await as('pedro').post(`/crms/${crm.id}/leads`, body).expect(201)).body).id
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('records lead events automatically', async () => {
    const stages = stageListSchema.parse((await as('pedro').get(`/crms/${crm.id}/stages`).expect(200)).body).stages
    await as('pedro').patch(`/crms/${crm.id}/leads/${leadId}`, { ownerId: 'pedro' }).expect(200)
    await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/move`, { stageId: stages[1]?.id }).expect(200)

    const timeline = activityTimelineSchema.parse((await as('pedro').get(`/crms/${crm.id}/leads/${leadId}/activities`).expect(200)).body)

    expect(timeline.items.map((activity) => activity.event)).toEqual(['stage_changed', 'owner_changed', 'lead_created'])
    expect(timeline.items[0]?.data).toMatchObject({ fromStage: 'Nuevo', toStage: 'Contactado' })
  })

  it('logs a note with its author name', async () => {
    const note = activitySchema.parse(
      (
        await as('pedro')
          .post(`/crms/${crm.id}/leads/${leadId}/activities`, { type: 'note', title: null, body: 'Quiere cita el sábado' })
          .expect(201)
      ).body,
    )

    expect(note).toMatchObject({ type: 'note', actorId: 'pedro' })
    expect(note.actorName).not.toBeNull()
  })

  it('creates a task for someone else and shows it in their tasks', async () => {
    const body = { type: 'task', title: 'Confirmar cita', body: null, dueAt: '2026-12-06T15:00:00.000Z', assigneeId: 'luis' }
    taskId = activitySchema.parse((await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/activities`, body).expect(201)).body).id

    const luisTasks = taskPageSchema.parse((await as('luis').get(`/crms/${crm.id}/tasks`).expect(200)).body)
    const pedroTasks = taskPageSchema.parse((await as('pedro').get(`/crms/${crm.id}/tasks`).expect(200)).body)

    expect(luisTasks.items[0]).toMatchObject({ id: taskId, leadName: 'Valentina' })
    expect(pedroTasks.total).toBe(0)
  })

  it('rejects assignees outside the CRM', async () => {
    const body = { type: 'task', title: 'Confirmar cita', body: null, dueAt: '2026-12-06T15:00:00.000Z', assigneeId: 'tom' }
    const response = await as('pedro').post(`/crms/${crm.id}/leads/${leadId}/activities`, body).expect(400)

    expect(apiErrorSchema.parse(response.body).reason).toBe('unknown_assignee')
  })

  it('lets the assignee complete the task but not rename it', async () => {
    await as('luis').patch(`/crms/${crm.id}/activities/${taskId}`, { title: 'Otra' }).expect(403)
    const done = activitySchema.parse(
      (await as('luis').patch(`/crms/${crm.id}/activities/${taskId}`, { completed: true }).expect(200)).body,
    )
    const completed = taskPageSchema.parse((await as('luis').get(`/crms/${crm.id}/tasks?status=completed`).expect(200)).body)

    expect(done.completedAt).not.toBeNull()
    expect(completed.total).toBe(1)
  })

  it('pages the history with a cursor', async () => {
    const first = activityTimelineSchema.parse(
      (await as('pedro').get(`/crms/${crm.id}/leads/${leadId}/activities?limit=2`).expect(200)).body,
    )
    const second = activityTimelineSchema.parse(
      (await as('pedro').get(`/crms/${crm.id}/leads/${leadId}/activities?limit=2&cursor=${first.nextCursor}`).expect(200)).body,
    )

    expect(first.items).toHaveLength(2)
    expect(first.nextCursor).not.toBeNull()
    expect(second.items[0]?.id).not.toBe(first.items[1]?.id)
  })

  it('lists the latest activity of the whole CRM with lead names', async () => {
    const recent = activityTimelineSchema.parse((await as('marta').get(`/crms/${crm.id}/activities/recent?limit=3`).expect(200)).body)
    const otherRecent = activityTimelineSchema.parse((await as('tom').get(`/crms/${otherCrm.id}/activities/recent`).expect(200)).body)

    expect(recent.items).toHaveLength(3)
    expect(recent.items.every((item) => item.leadName === 'Valentina')).toBe(true)
    expect(otherRecent.items).toEqual([])
  })

  it('lets admins see the tasks of everyone and keeps sellers on their own', async () => {
    const all = taskPageSchema.parse((await as('marta').get(`/crms/${crm.id}/tasks?assignee=all&status=completed`).expect(200)).body)
    const ofLuis = taskPageSchema.parse((await as('marta').get(`/crms/${crm.id}/tasks?assignee=luis&status=completed`).expect(200)).body)

    expect(all.items[0]).toMatchObject({ id: taskId, assigneeId: 'luis', leadName: 'Valentina' })
    expect(ofLuis.total).toBe(1)
    await as('pedro').get(`/crms/${crm.id}/tasks?assignee=all`).expect(403)
    await as('pedro').get(`/crms/${crm.id}/tasks?assignee=luis`).expect(403)
  })

  it('lets only the author edit or delete, not even an admin', async () => {
    await as('marta').patch(`/crms/${crm.id}/activities/${taskId}`, { title: 'Otra' }).expect(403)
    await as('marta').delete(`/crms/${crm.id}/activities/${taskId}`).expect(403)
    const edited = activitySchema.parse(
      (await as('pedro').patch(`/crms/${crm.id}/activities/${taskId}`, { title: 'Confirmar visita' }).expect(200)).body,
    )

    expect(edited.title).toBe('Confirmar visita')
  })

  it('lets the author delete and keeps other CRMs out', async () => {
    await as('tom').get(`/crms/${crm.id}/leads/${leadId}/activities`).expect(403)
    await as('pedro').delete(`/crms/${crm.id}/activities/${taskId}`).expect(204)
    await as('pedro').delete(`/crms/${crm.id}/activities/${taskId}`).expect(404)
  })
})
