import {
  inviteMembersResultSchema,
  apiErrorSchema,
  invitationPreviewSchema,
  meSchema,
  teamSchema,
  workspaceRefSchema,
} from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Organization } from '@/modules/organizations/domain/organization'
import { EMAIL_SENDER } from '@/shared/domain/email-sender'
import { authHeader } from '@test/support/fake-auth'
import { InMemoryEmailSender } from '@test/support/in-memory-team'
import { drainOutbox } from '@test/support/outbox'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { workspaceFactory } from '@test/support/workspace-factory'

describe('Teams and invitations', () => {
  let app: INestApplication
  let agency: Organization
  let clientCrm: Organization
  let otherCrm: Organization
  const emails = new InMemoryEmailSender()

  const server = () => request(app.getHttpServer())
  const as = (userId: string) => ({
    get: (path: string) => server().get(path).set(authHeader(userId)),
    post: (path: string, body: object = {}) => server().post(path).set(authHeader(userId)).send(body),
    patch: (path: string, body: object) => server().patch(path).set(authHeader(userId)).send(body),
    delete: (path: string) => server().delete(path).set(authHeader(userId)),
  })
  const reasonOf = (body: unknown) => apiErrorSchema.parse(body).reason

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(EMAIL_SENDER).useValue(emails))
    const create = workspaceFactory(app)
    agency = await create.agency('Agencia Faro')
    clientCrm = await create.crm('Clínica Sonrisa', agency.id)
    otherCrm = await create.crm('Taller Ruiz', agency.id)
    await create.member('ana', agency.id, 'owner')
    await create.member('carl', clientCrm.id, 'admin')
    await as('ana').get('/me').expect(200)
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  describe('agency team', () => {
    it('invites an agency admin by email', async () => {
      await as('ana')
        .post(`/agencies/${agency.id}/team/invitations`, { email: 'Amy@Example.com', role: 'agency_admin', language: 'es' })
        .expect(201)

      const team = teamSchema.parse((await as('ana').get(`/agencies/${agency.id}/team`).expect(200)).body)
      expect(team.members.map((member) => member.userId)).toEqual(['ana'])
      expect(team.invitations).toEqual([expect.objectContaining({ email: 'amy@example.com', role: 'agency_admin', isExpired: false })])
      await drainOutbox(app)
      expect(emails.sent.at(-1)).toMatchObject({ to: 'amy@example.com', subject: 'Te invitaron a Agencia Faro en HágaleCRM' })
    })

    it('shows the invitation to anyone with the link', async () => {
      const response = await server()
        .get(`/invitations/${emails.tokenSentTo('amy@example.com')}`)
        .expect(200)

      expect(invitationPreviewSchema.parse(response.body)).toEqual({
        organizationName: 'Agencia Faro',
        organizationType: 'agency',
        role: 'agency_admin',
        email: 'amy@example.com',
        inviterName: 'Test ana',
        status: 'pending',
      })
    })

    it('does not let another account accept it', async () => {
      const response = await as('mallory')
        .post(`/invitations/${emails.tokenSentTo('amy@example.com')}/accept`)
        .expect(403)

      expect(reasonOf(response.body)).toBe('email_mismatch')
    })

    it('adds the invited person when they accept', async () => {
      const response = await as('amy')
        .post(`/invitations/${emails.tokenSentTo('amy@example.com')}/accept`)
        .expect(200)

      expect(workspaceRefSchema.parse(response.body)).toEqual({ kind: 'agency', id: agency.id })
      const me = meSchema.parse((await as('amy').get('/me').expect(200)).body)
      expect(me.memberships).toEqual([expect.objectContaining({ organizationId: agency.id, role: 'agency_admin' })])
    })

    it('does not invite someone who is already in the team', async () => {
      const response = await as('ana')
        .post(`/agencies/${agency.id}/team/invitations`, { email: 'amy@example.com', role: 'owner', language: 'es' })
        .expect(409)

      expect(reasonOf(response.body)).toBe('already_member')
    })

    it('keeps the team settings for the owner only', async () => {
      await as('amy').get(`/agencies/${agency.id}/team`).expect(403)
      await as('carl').get(`/agencies/${agency.id}/team`).expect(403)
    })

    it('keeps at least one owner', async () => {
      const response = await as('ana').delete(`/agencies/${agency.id}/team/members/ana`).expect(409)

      expect(reasonOf(response.body)).toBe('last_owner')
    })

    it('changes a role and removes a member', async () => {
      await as('ana').patch(`/agencies/${agency.id}/team/members/amy`, { role: 'owner' }).expect(204)
      await as('amy').delete(`/agencies/${agency.id}/team/members/ana`).expect(204)

      await as('ana').get(`/agencies/${agency.id}`).expect(403)
    })

    it('cancels a pending invitation', async () => {
      const created = await as('amy')
        .post(`/agencies/${agency.id}/team/invitations`, { email: 'zed@example.com', role: 'agency_admin', language: 'en' })
        .expect(201)
      await drainOutbox(app)
      await as('amy').delete(`/agencies/${agency.id}/team/invitations/${created.body.id}`).expect(204)

      const response = await as('zed')
        .post(`/invitations/${emails.tokenSentTo('zed@example.com')}/accept`)
        .expect(400)
      expect(reasonOf(response.body)).toBe('invitation_revoked')
    })

    it('does not email an invitation cancelled before it went out', async () => {
      const created = await as('amy')
        .post(`/agencies/${agency.id}/team/invitations`, { email: 'kim@example.com', role: 'agency_admin', language: 'en' })
        .expect(201)
      await as('amy').delete(`/agencies/${agency.id}/team/invitations/${created.body.id}`).expect(204)

      await drainOutbox(app)

      expect(() => emails.tokenSentTo('kim@example.com')).toThrow()
    })
  })

  describe('users of a client CRM', () => {
    it('lets the client admin invite a seller who then enters only that CRM', async () => {
      await as('carl')
        .post(`/crms/${clientCrm.id}/team/invitations`, { email: 'sam@example.com', role: 'seller', language: 'es' })
        .expect(201)
      await drainOutbox(app)
      await as('sam')
        .post(`/invitations/${emails.tokenSentTo('sam@example.com')}/accept`)
        .expect(200)

      await as('sam').get(`/crms/${clientCrm.id}`).expect(200)
      await as('sam').get(`/crms/${otherCrm.id}`).expect(403)
      await as('sam').get(`/agencies/${agency.id}`).expect(403)
    })

    it('lets the agency manage the users of its client CRMs', async () => {
      const team = teamSchema.parse((await as('amy').get(`/crms/${clientCrm.id}/team`).expect(200)).body)

      expect(team.members.map((member) => [member.userId, member.role, member.source])).toEqual([
        ['amy', 'owner', 'agency'],
        ['carl', 'admin', 'direct'],
        ['sam', 'seller', 'direct'],
      ])
    })

    it('leaves the agency people out of reach from the CRM page', async () => {
      await as('carl').delete(`/crms/${clientCrm.id}/team/members/amy`).expect(404)
      const response = await as('carl')
        .post(`/crms/${clientCrm.id}/team/invitations`, { email: 'amy@example.com', role: 'seller', language: 'es' })
        .expect(409)

      expect(reasonOf(response.body)).toBe('already_member')
    })

    it('keeps the user list away from sellers', async () => {
      await as('sam').get(`/crms/${clientCrm.id}/team`).expect(403)
    })

    it('invites several people at once and reports each one', async () => {
      const invitations = [
        { email: 'ines@example.com', role: 'seller' },
        { email: 'sam@example.com', role: 'seller' },
        { email: 'olga@example.com', role: 'admin' },
      ]
      const response = await as('carl').post(`/crms/${clientCrm.id}/team/invitations/batch`, { invitations, language: 'es' }).expect(201)

      expect(inviteMembersResultSchema.parse(response.body).results).toEqual([
        { email: 'ines@example.com', outcome: 'sent' },
        { email: 'sam@example.com', outcome: 'already_member' },
        { email: 'olga@example.com', outcome: 'sent' },
      ])
      const team = teamSchema.parse((await as('carl').get(`/crms/${clientCrm.id}/team`).expect(200)).body)
      expect(team.invitations.map((invitation) => invitation.email).sort()).toEqual(['ines@example.com', 'olga@example.com'])
    })

    it('sends nothing when the batch repeats an email or brings a wrong role', async () => {
      await drainOutbox(app)
      const sentBefore = emails.sent.length
      const repeated = [
        { email: 'paz@example.com', role: 'seller' },
        { email: 'PAZ@example.com', role: 'admin' },
      ]
      await as('carl').post(`/crms/${clientCrm.id}/team/invitations/batch`, { invitations: repeated, language: 'es' }).expect(400)
      const wrongRole = [
        { email: 'paz@example.com', role: 'seller' },
        { email: 'rui@example.com', role: 'owner' },
      ]
      const response = await as('carl')
        .post(`/crms/${clientCrm.id}/team/invitations/batch`, { invitations: wrongRole, language: 'es' })
        .expect(400)

      expect(reasonOf(response.body)).toBe('role_mismatch')
      await drainOutbox(app)
      expect(emails.sent.length).toBe(sentBefore)
    })

    it('rejects agency roles inside a CRM', async () => {
      const response = await as('carl')
        .post(`/crms/${clientCrm.id}/team/invitations`, { email: 'owner@example.com', role: 'owner', language: 'es' })
        .expect(400)

      expect(reasonOf(response.body)).toBe('role_mismatch')
    })
  })
})
