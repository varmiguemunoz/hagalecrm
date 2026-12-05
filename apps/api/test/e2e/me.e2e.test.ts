import { meSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { authHeader } from '@test/support/fake-auth'
import { closeTestApp, createTestApp } from '@test/support/test-app'

describe('GET /me', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('rejects a request without a session', async () => {
    await request(app.getHttpServer()).get('/me').expect(401)
  })

  it('rejects a token the session verifier does not accept', async () => {
    await request(app.getHttpServer()).get('/me').set('Authorization', 'Bearer not-valid').expect(401)
  })

  it('returns the signed-in user in the contract shape', async () => {
    const response = await request(app.getHttpServer()).get('/me').set(authHeader('user_ana')).expect(200)

    const me = meSchema.parse(response.body)
    expect(me.user).toMatchObject({ id: 'user_ana', email: 'user_ana@example.com' })
  })

  it('returns no memberships for a user who has not joined anything yet', async () => {
    const response = await request(app.getHttpServer()).get('/me').set(authHeader('user_new')).expect(200)

    expect(meSchema.parse(response.body)).toMatchObject({ memberships: [], lastContext: null })
  })

  it('keeps the same user on the next request', async () => {
    const first = await request(app.getHttpServer()).get('/me').set(authHeader('user_bo')).expect(200)
    const second = await request(app.getHttpServer()).get('/me').set(authHeader('user_bo')).expect(200)

    expect(second.body).toEqual(first.body)
  })
})
