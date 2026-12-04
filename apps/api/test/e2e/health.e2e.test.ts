import { healthSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeTestApp, createTestApp } from '@test/support/test-app'

describe('GET /health', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('answers without a session and reports every dependency as up', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200)

    expect(healthSchema.parse(response.body)).toEqual({ status: 'ok', database: 'up', cache: 'up' })
  })
})
