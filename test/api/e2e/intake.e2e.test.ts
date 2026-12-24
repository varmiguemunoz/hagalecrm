import {
  activityTimelineSchema,
  apiErrorSchema,
  importReportSchema,
  intakeEventPageSchema,
  intakeResultSchema,
  leadPageSchema,
  leadSchema,
  webhookIntegrationSchema,
  webhookKeySchema,
} from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/workspaces'
import { EmailSender } from '@/core/email/email-sender'
import { PipelineSeedService } from '@/modules/pipelines'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Lead capture', () => {
  let app: INestApplication
  let crm: Organization
  let otherCrm: Organization
  let key: string
  const emails = new InMemoryEmailSender()

  const as = (userId: string) => ({
    get: (path: string) => request(app.getHttpServer()).get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body),
    put: (path: string, body: object) => request(app.getHttpServer()).put(path).set(authHeader(userId)).send(body),
  })
  const intake = (body: unknown) =>
    request(app.getHttpServer())
      .post(`/intake/${key}`)
      .send(body as object)
  const leadsOf = async (crmId: string, userId: string) =>
    leadPageSchema.parse((await as(userId).get(`/crms/${crmId}/leads`).expect(200)).body)

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EmailSender).useValue(emails))
    const create = workspaceFactory(app)
    crm = await create.crm('Clínica Sonrisa', null)
    otherCrm = await create.crm('Taller Ruiz', null)
    await app.get(PipelineSeedService).seed({ crmId: crm.id, template: 'generic', language: 'es' })
    await create.member('marta', crm.id, 'admin')
    await create.member('pedro', crm.id, 'seller')
    await create.member('tom', otherCrm.id, 'admin')
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('lets only admins create the webhook key, and shows it once', async () => {
    await as('pedro').post(`/crms/${crm.id}/integrations/webhook/key`).expect(403)
    const created = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body)
    const integration = webhookIntegrationSchema.parse((await as('marta').get(`/crms/${crm.id}/integrations/webhook`).expect(200)).body)
    key = created.key

    expect(integration).toMatchObject({ isConfigured: true, keyPrefix: created.keyPrefix, lastReceivedAt: null })
    expect(JSON.stringify(integration)).not.toContain(created.key)
  })

  it('creates the lead in the CRM of the key, whatever the payload says', async () => {
    const response = await intake({ nombre: 'Valentina', telefono: '3001234567', crmId: otherCrm.id, tratamiento: 'Ortodoncia' }).expect(
      201,
    )

    expect(intakeResultSchema.parse(response.body).status).toBe('created')
    expect((await leadsOf(crm.id, 'pedro')).items[0]).toMatchObject({
      name: 'Valentina',
      origin: 'webhook',
      attributes: { tratamiento: 'Ortodoncia' },
    })
    expect((await leadsOf(otherCrm.id, 'tom')).total).toBe(0)
  })

  it('adds an activity instead of a second lead when it arrives again', async () => {
    const response = await intake({ name: 'Valentina R.', phone: '+57 300 123 4567', utm_source: 'Instagram' }).expect(200)
    const result = intakeResultSchema.parse(response.body)
    const timeline = activityTimelineSchema.parse(
      (await as('pedro').get(`/crms/${crm.id}/leads/${result.leadId}/activities`).expect(200)).body,
    )

    expect(result.status).toBe('duplicate')
    expect((await leadsOf(crm.id, 'pedro')).total).toBe(1)
    expect(timeline.items[0]).toMatchObject({ event: 'duplicate_received', data: { origin: 'webhook', source: 'Instagram' } })
  })

  it('answers 400 for an invalid payload and keeps a record of it', async () => {
    const response = await intake({ nombre: 'Sin contacto' }).expect(400)
    const events = intakeEventPageSchema.parse((await as('marta').get(`/crms/${crm.id}/intake-events`).expect(200)).body)

    expect(apiErrorSchema.parse(response.body).reason).toBe('invalid_payload')
    expect(events.items.map((event) => event.status)).toEqual(['error', 'duplicate', 'created'])
    expect(events.items[0]).toMatchObject({ error: 'missing_contact' })
    expect(events.items[0]?.payload).toContain('Sin contacto')
  })

  it('emails an alarm when a webhook lead cannot get in', async () => {
    const alarm = emails.sent.find((email) => email.to === 'alerts@hagale.test')

    expect(alarm?.subject).toBe('Alarma: Un lead del webhook no entró en Clínica Sonrisa')
    expect(alarm?.text).toContain('missing_contact')
    expect(alarm?.text).toContain(`/crm/${crm.id}`)
    expect(alarm?.text).toContain('Recepciones')
  })

  it('rejects unknown keys and allows posts from any website', async () => {
    await request(app.getHttpServer()).post('/intake/hk_unknown').send({ email: 'ana@example.com' }).expect(404)
    const preflight = await request(app.getHttpServer())
      .options(`/intake/${key}`)
      .set('Origin', 'https://clinica.example')
      .set('Access-Control-Request-Method', 'POST')

    expect(preflight.headers['access-control-allow-origin']).toBe('*')
  })

  it('stops the old key when the key is regenerated', async () => {
    const oldKey = key
    key = webhookKeySchema.parse((await as('marta').post(`/crms/${crm.id}/integrations/webhook/key`).expect(201)).body).key

    await request(app.getHttpServer()).post(`/intake/${oldKey}`).send({ email: 'ana@example.com' }).expect(404)
    await intake({ email: 'ana@example.com' }).expect(201)
  })

  it('imports 1.000 rows with a report per row', async () => {
    const rows = Array.from({ length: 1000 }, (_, index) => ({ name: `Lead ${index}`, phone: `+1713555${String(index).padStart(4, '0')}` }))
    rows[3] = { name: 'Sin teléfono' } as (typeof rows)[number]
    rows[7] = { name: 'Repetido', phone: '+17135550001' }

    const reports = []
    for (let start = 0; start < rows.length; start += 500) {
      const body = { firstRowNumber: start + 1, rows: rows.slice(start, start + 500) }
      reports.push(...importReportSchema.parse((await as('marta').post(`/crms/${crm.id}/leads-import`, body).expect(200)).body).results)
    }

    expect(reports).toHaveLength(1000)
    expect(reports[3]).toMatchObject({ rowNumber: 4, status: 'error', error: 'missing_contact' })
    expect(reports[7]).toMatchObject({ rowNumber: 8, status: 'duplicate' })
    expect(reports.filter((report) => report.status === 'created')).toHaveLength(998)
  }, 60_000)

  it('exports the leads as CSV for admins only', async () => {
    await as('pedro').get(`/crms/${crm.id}/leads-export`).expect(403)
    const response = await as('marta').get(`/crms/${crm.id}/leads-export?search=valentina`).expect(200)

    expect(response.headers['content-type']).toContain('text/csv')
    expect(response.text.split('\r\n')).toHaveLength(2)
    expect(response.text).toContain('Valentina')
    expect(response.text.split('\r\n')[0]).toContain('first_contacted_at,qualified_at,won_at,lost_at,discarded_at,discard_category,discard_reason')
  })

  describe('leads sent inside objects', () => {
    const leadOf = async (leadId: string | null) =>
      leadSchema.parse((await as('marta').get(`/crms/${crm.id}/leads/${leadId}`).expect(200)).body)

    it('takes the name from the object that holds the phone or email, never from other objects', async () => {
      const body = {
        form: { id: 'form-1', name: 'Houston Rentals (EN)' },
        submission: { score: 100, outcome: 'Lead' },
        data: { firstname: 'Camila', lastname: 'Rojas', phone: '+13465550101', house: '3810 Hiford Dr Unit B', 'move.date': '2027-01-15' },
        utm: { utm_source: 'meta', utm_content: 'prueba' },
      }

      const result = intakeResultSchema.parse((await intake(body).expect(201)).body)
      const lead = await leadOf(result.leadId)

      expect(lead).toMatchObject({ name: 'Camila Rojas', phone: '+13465550101', source: 'meta' })
      expect(lead.attributes).toMatchObject({
        house: '3810 Hiford Dr Unit B',
        form_name: 'Houston Rentals (EN)',
        move_date: '2027-01-15',
        score: '100',
        outcome: 'Lead',
        utm_content: 'prueba',
      })
    })

    it('does not confuse the company name with the contact name', async () => {
      const body = { company: { name: 'Acme' }, contact: { name: 'Daniel Pérez', email: 'daniel@example.com' } }

      const result = intakeResultSchema.parse((await intake(body).expect(201)).body)

      expect(await leadOf(result.leadId)).toMatchObject({ name: 'Daniel Pérez', attributes: { company_name: 'Acme' } })
    })
  })

  describe('webhook settings', () => {
    const settingsPath = () => `/crms/${crm.id}/integrations/webhook/settings`
    const leadById = async (leadId: string | null) =>
      leadSchema.parse((await as('marta').get(`/crms/${crm.id}/leads/${leadId}`).expect(200)).body)

    it('needs a key before saving settings and only accepts people of the CRM', async () => {
      await as('tom')
        .put(`/crms/${otherCrm.id}/integrations/webhook/settings`, { defaultOwnerId: null })
        .expect(409)
      const unknown = await as('marta')
        .put(settingsPath(), { defaultOwnerId: 'tom' })
        .expect(400)
      expect(apiErrorSchema.parse(unknown.body).reason).toBe('unknown_owner')
      await as('pedro').put(settingsPath(), { defaultOwnerId: null }).expect(403)
    })

    it('fills the owner from the settings and takes source and campaign only from the form', async () => {
      const saved = await as('marta').put(settingsPath(), { defaultOwnerId: 'pedro' }).expect(200)
      expect(webhookIntegrationSchema.parse(saved.body).settings).toEqual({ defaultOwnerId: 'pedro' })

      const sent = intakeResultSchema.parse(
        (await intake({ nombre: 'Rosa', telefono: '3017770001', utm_source: 'meta', utm_campaign: 'Enero' }).expect(201)).body,
      )
      const bare = intakeResultSchema.parse((await intake({ nombre: 'Inés', telefono: '3017770002' }).expect(201)).body)

      expect(await leadById(sent.leadId)).toMatchObject({ ownerId: 'pedro', source: 'meta', campaign: 'Enero' })
      expect(await leadById(bare.leadId)).toMatchObject({ ownerId: 'pedro', source: null, campaign: null })
    })

    it('assigns the person named in the form, with value, message and additional data', async () => {
      await as('marta').get('/me').expect(200)
      const payload = {
        nombre: 'Laura',
        correo: 'laura@example.com',
        fuente: 'Instagram',
        responsable: 'MARTA@example.com',
        valor: '2.500.000',
        moneda: 'COP',
        mensaje: 'Busco apartamento para enero',
        datos_adicionales: { mascotas: '2', presupuesto: '3.000.000' },
      }
      const result = intakeResultSchema.parse((await intake(payload).expect(201)).body)
      const lead = await leadById(result.leadId)
      const history = activityTimelineSchema.parse(
        (await as('marta').get(`/crms/${crm.id}/leads/${result.leadId}/activities`).expect(200)).body,
      )

      expect(lead).toMatchObject({
        ownerId: 'marta',
        source: 'Instagram',
        valueCents: 250_000_000,
        currency: 'COP',
        attributes: { mascotas: '2', presupuesto: '3.000.000' },
      })
      expect(history.items).toContainEqual(expect.objectContaining({ type: 'note', body: 'Busco apartamento para enero' }))
    })
  })
})
