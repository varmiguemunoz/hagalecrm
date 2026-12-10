import { agencyCrmPageSchema, agencyWorkspaceSchema, crmWorkspaceSchema, meSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { authHeader } from '@test/support/fake-auth'
import { fakeObjectId } from '@test/support/fake-object-id'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Workspace access', () => {
  let app: INestApplication
  let agencyA: Organization
  let agencyB: Organization
  let monteleone: Organization
  let riverside: Organization
  let crmOfAgencyB: Organization
  let standaloneCrm: Organization

  const get = (path: string, userId: string) => request(app.getHttpServer()).get(path).set(authHeader(userId))

  beforeAll(async () => {
    app = await createTestApp()
    const create = workspaceFactory(app)

    agencyA = await create.agency('Ali Muñoz Advisory')
    agencyB = await create.agency('Other Agency')
    monteleone = await create.crm('Monteleone Investments', agencyA.id)
    riverside = await create.crm('Riverside Homes', agencyA.id)
    crmOfAgencyB = await create.crm('Client of B', agencyB.id)
    standaloneCrm = await create.crm('Solo Realty', null)

    await create.member('alice', agencyA.id, 'owner')
    await create.member('amy', agencyA.id, 'agency_admin')
    await create.member('carl', monteleone.id, 'admin')
    await create.member('sam', monteleone.id, 'seller')
    await create.member('bob', agencyB.id, 'owner')
    await create.member('stan', standaloneCrm.id, 'admin')
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  describe('GET /me', () => {
    it('lists the memberships of the user with their organizations', async () => {
      const response = await get('/me', 'sam').expect(200)

      expect(meSchema.parse(response.body).memberships).toEqual([
        {
          organizationType: 'crm',
          organizationId: monteleone.id,
          organizationName: 'Monteleone Investments',
          parentAgencyId: agencyA.id,
          role: 'seller',
        },
      ])
    })

    it('starts without a last context', async () => {
      const response = await get('/me', 'alice').expect(200)

      expect(meSchema.parse(response.body).lastContext).toBeNull()
    })
  })

  describe('GET /agencies/:agencyId', () => {
    it('opens the agency for its owner and its admin', async () => {
      const ownerView = await get(`/agencies/${agencyA.id}`, 'alice').expect(200)
      const adminView = await get(`/agencies/${agencyA.id}`, 'amy').expect(200)

      expect(agencyWorkspaceSchema.parse(ownerView.body).myRole).toBe('owner')
      expect(agencyWorkspaceSchema.parse(adminView.body).myRole).toBe('agency_admin')
    })

    it('refuses the owner of another agency', async () => {
      await get(`/agencies/${agencyA.id}`, 'bob').expect(403)
    })

    it('refuses a member of one of its CRMs', async () => {
      await get(`/agencies/${agencyA.id}`, 'sam').expect(403)
    })

    it('answers 403 for an id that does not exist or is not valid', async () => {
      await get(`/agencies/${fakeObjectId()}`, 'alice').expect(403)
      await get('/agencies/not-an-id', 'alice').expect(403)
    })
  })

  describe('GET /agencies/:agencyId/crms', () => {
    it('lists only the CRMs of the agency, sorted by name', async () => {
      const response = await get(`/agencies/${agencyA.id}/crms`, 'amy').expect(200)

      const page = agencyCrmPageSchema.parse(response.body)
      expect(page.items.map((crm) => crm.name)).toEqual(['Monteleone Investments', 'Riverside Homes'])
      expect(page.total).toBe(2)
    })

    it('filters by name', async () => {
      const response = await get(`/agencies/${agencyA.id}/crms?search=river`, 'alice').expect(200)

      expect(agencyCrmPageSchema.parse(response.body).items.map((crm) => crm.id)).toEqual([riverside.id])
    })

    it('refuses another agency', async () => {
      await get(`/agencies/${agencyA.id}/crms`, 'bob').expect(403)
    })
  })

  describe('GET /crms/:crmId', () => {
    it('gives each member the role of their membership', async () => {
      const sellerView = await get(`/crms/${monteleone.id}`, 'sam').expect(200)
      const adminView = await get(`/crms/${monteleone.id}`, 'carl').expect(200)

      expect(crmWorkspaceSchema.parse(sellerView.body).myRole).toBe('seller')
      expect(crmWorkspaceSchema.parse(adminView.body).myRole).toBe('admin')
    })

    it('opens every CRM of the agency to its owner and admin as admins', async () => {
      const ownerView = await get(`/crms/${riverside.id}`, 'alice').expect(200)
      const agencyAdminView = await get(`/crms/${riverside.id}`, 'amy').expect(200)

      expect(crmWorkspaceSchema.parse(ownerView.body).myRole).toBe('admin')
      expect(crmWorkspaceSchema.parse(agencyAdminView.body).myRole).toBe('admin')
    })

    it('keeps a CRM member out of the other CRMs of the same agency', async () => {
      await get(`/crms/${riverside.id}`, 'sam').expect(403)
    })

    it('keeps an agency out of the CRMs of another agency', async () => {
      await get(`/crms/${crmOfAgencyB.id}`, 'alice').expect(403)
      await get(`/crms/${monteleone.id}`, 'bob').expect(403)
    })

    it('opens a standalone CRM only to its own members', async () => {
      const response = await get(`/crms/${standaloneCrm.id}`, 'stan').expect(200)
      await get(`/crms/${standaloneCrm.id}`, 'alice').expect(403)

      expect(crmWorkspaceSchema.parse(response.body).parentAgencyId).toBeNull()
    })
  })

  describe('PUT /me/last-context', () => {
    const put = (userId: string, body: object) => request(app.getHttpServer()).put('/me/last-context').set(authHeader(userId)).send(body)

    it('remembers a workspace the user can open and returns it in /me', async () => {
      await put('sam', { kind: 'crm', id: monteleone.id }).expect(204)

      const response = await get('/me', 'sam').expect(200)
      expect(meSchema.parse(response.body).lastContext).toEqual({ kind: 'crm', id: monteleone.id })
    })

    it('refuses a workspace the user cannot open', async () => {
      await put('sam', { kind: 'crm', id: crmOfAgencyB.id }).expect(403)
    })

    it('rejects a body that is not a workspace reference', async () => {
      await put('sam', { kind: 'planet', id: monteleone.id }).expect(400)
    })
  })
})
