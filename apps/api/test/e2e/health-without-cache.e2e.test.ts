import { healthSchema } from '@hagalecrm/shared'
import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { REDIS_CLIENT } from '@/shared/infrastructure/redis/redis.client'
import { closeTestApp, createTestApp } from '@test/support/test-app'
import { createUnreachableRedis } from '@test/support/unreachable-redis'

describe('GET /health when Redis is unreachable', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp((builder) => builder.overrideProvider(REDIS_CLIENT).useValue(createUnreachableRedis()))
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('answers 503 and names the cache as down', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(503)

    expect(healthSchema.parse(response.body)).toEqual({ status: 'down', database: 'up', cache: 'down' })
  })
})
