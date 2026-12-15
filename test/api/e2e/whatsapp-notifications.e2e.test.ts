import { notificationPageSchema, webhookKeySchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { WHATSAPP_SENDER } from '@/core/whatsapp/whatsapp-sender'
import { SendNewLeadWhatsapp } from '@/modules/notifications/application/send-new-lead-whatsapp'
import { SeedPipeline } from '@/modules/pipelines/application/seed-pipeline'
import type { Organization } from '@/modules/workspaces/domain/organization'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryWhatsappSender } from '@test/support/in-memory-whatsapp'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

const MARTA_PHONE = '+573001112233'

describe('WhatsApp notifications of new leads', () => {
  const whatsapps = new InMemoryWhatsappSender()
  let app: INestApplication
  let crm: Organization
  let intakeKey: string

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string) => request(app.getHttpServer()).post(path).set(authHeader(userId)),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })
  const receiveLead = async (body: object) =>
    (await request(app.getHttpServer()).post(`/intake/${intakeKey}`).send(body).expect(201)).body.leadId as string
  const processEvents = async () => {
    await drainOutbox(app)
    await drainOutbox(app)
  }

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(WHATSAPP_SENDER).useValue(whatsapps))
    const create = workspaceFactory(app)
    crm = await create.crm('Monteleone Rentals', null)
    await app.get(SeedPipeline).execute({ crmId: crm.id, template: 'rentals', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('sofia', crm.id, 'admin')
    for (const user of ['marta', 'sofia']) await as(user).get('/me').expect(200)
    await as('marta').put('/me/phone', { phone: MARTA_PHONE }).expect(200)
    intakeKey = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body).key
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('sends every detail of the lead to the admins who saved a phone', async () => {
    const leadId = await receiveLead({
      nombre: 'Camila Rojas',
      telefono: '+57 310 555 0000',
      correo: 'camila@example.com',
      ciudad: 'Houston',
      fuente: 'meta',
      casa: '3810 Hiford Dr Unit B',
      mensaje: 'Quiero verla este sábado',
    })
    await processEvents()

    expect(whatsapps.sent.map((whatsapp) => whatsapp.to)).toEqual([MARTA_PHONE])
    const text = whatsapps.sent[0]?.text
    for (const detail of [
      'Nuevo lead en Monteleone Rentals',
      'Camila Rojas',
      '+573105550000',
      'camila@example.com',
      'Houston',
      'meta',
      '3810 Hiford Dr Unit B',
      'Quiero verla este sábado',
      'Llámalo lo más pronto posible, lo recomendable es en menos de 1 minuto.',
      `/crm/${crm.id}/leads/${leadId}`,
    ]) {
      expect(text).toContain(detail)
    }
  })

  it('does not send the same WhatsApp twice when its event runs again', async () => {
    const [notification] = notificationPageSchema.parse((await as('marta').get('/notifications').expect(200)).body).items
    const leadId = notification?.link.split('/').at(-1) ?? ''

    await app.get(SendNewLeadWhatsapp).execute({ crmId: crm.id, leadId, notificationId: notification?.id ?? '', phone: MARTA_PHONE })

    expect(whatsapps.sent).toHaveLength(1)
  })

  it('stops sending once the phone is removed', async () => {
    await as('marta').put('/me/phone', { phone: null }).expect(200)

    await receiveLead({ nombre: 'Daniel Pérez', telefono: '+57 311 000 1111' })
    await processEvents()

    expect(whatsapps.sent).toHaveLength(1)
  })
})
