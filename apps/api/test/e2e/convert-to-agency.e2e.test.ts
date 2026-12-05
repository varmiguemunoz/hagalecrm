import { agencyCrmPageSchema, apiErrorSchema, meSchema, workspaceRefSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Turning a standalone CRM into an agency', () => {
  let app: INestApplication
  let standaloneCrm: Organization
  let clientCrm: Organization

  const post = (path: string, userId: string, body: object) => request(app.getHttpServer()).post(path).set(authHeader(userId)).send(body)
  const get = (path: string, userId: string) => request(app.getHttpServer()).get(path).set(authHeader(userId))

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)
    const agency = await create.agency('Agencia Faro')
    standaloneCrm = await create.crm('Panadería La Espiga', null)
    clientCrm = await create.crm('Clínica Sonrisa', agency.id)
    await create.member('luis', standaloneCrm.id, 'admin')
    await create.member('sofi', standaloneCrm.id, 'seller')
    await create.member('carl', clientCrm.id, 'admin')
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('keeps sellers from converting the CRM', async () => {
    await post(`/crms/${standaloneCrm.id}/convert-to-agency`, 'sofi', { name: 'Espiga Agencia' }).expect(403)
  })

  it('creates the agency with the admin as owner and the CRM as its first client', async () => {
    const response = await post(`/crms/${standaloneCrm.id}/convert-to-agency`, 'luis', { name: 'Espiga Agencia' }).expect(200)
    const agency = workspaceRefSchema.parse(response.body)

    const me = meSchema.parse((await get('/me', 'luis').expect(200)).body)
    const crms = agencyCrmPageSchema.parse((await get(`/agencies/${agency.id}/crms`, 'luis').expect(200)).body)
    expect(agency.kind).toBe('agency')
    expect(me.memberships).toContainEqual({
      organizationType: 'agency',
      organizationId: agency.id,
      organizationName: 'Espiga Agencia',
      role: 'owner',
    })
    expect(crms.items.map((crm) => crm.id)).toEqual([standaloneCrm.id])
  })

  it('keeps the seller inside the CRM only', async () => {
    await get(`/crms/${standaloneCrm.id}`, 'sofi').expect(200)
    const me = meSchema.parse((await get('/me', 'sofi').expect(200)).body)
    expect(me.memberships).toHaveLength(1)
  })

  it('never converts a CRM that belongs to an agency', async () => {
    const response = await post(`/crms/${clientCrm.id}/convert-to-agency`, 'carl', { name: 'Mía' }).expect(409)

    expect(apiErrorSchema.parse(response.body).reason).toBe('crm_has_agency')
  })
})
