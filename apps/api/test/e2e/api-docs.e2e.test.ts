import type { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { closeTestApp, createTestApp } from '@test/support/test-app'

interface ExpressLayer {
  route?: { path: string; methods: Record<string, boolean> }
}

interface Operation {
  summary?: string
  security?: unknown[]
  responses: Record<string, { content?: unknown }>
}

const UNDOCUMENTED_PREFIXES = ['/docs']

function registeredRoutes(app: INestApplication) {
  const router = app.getHttpAdapter().getInstance().router as { stack: ExpressLayer[] }
  return router.stack
    .flatMap((layer) => (layer.route ? Object.keys(layer.route.methods).map((method) => ({ method, path: layer.route?.path ?? '' })) : []))
    .filter(({ path }) => !UNDOCUMENTED_PREFIXES.some((prefix) => path.startsWith(prefix)))
    .map(({ method, path }) => ({ method, path: path.replace(/:(\w+)/g, '{$1}') }))
}

describe('API docs', () => {
  let app: INestApplication
  let paths: Record<string, Record<string, Operation>>

  beforeAll(async () => {
    app = await createTestApp()
    paths = (await request(app.getHttpServer()).get('/docs/json').expect(200)).body.paths
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('serves the interactive docs', async () => {
    const response = await request(app.getHttpServer()).get('/docs').expect(200)

    expect(response.text).toContain('swagger')
  })

  it('documents every route with a summary', () => {
    const routes = registeredRoutes(app)
    const undocumented = routes.filter(({ method, path }) => !paths[path]?.[method]?.summary)

    expect(routes.length).toBeGreaterThan(55)
    expect(undocumented).toEqual([])
  })

  it('shows the shape of the answers', () => {
    const lead = paths['/crms/{crmId}/leads/{leadId}']?.get
    const deleted = paths['/crms/{crmId}/leads/{leadId}']?.delete

    expect(lead?.responses['200']?.content).toBeDefined()
    expect(Object.keys(deleted?.responses ?? {})).toEqual(['204'])
  })

  it('marks the public routes as not needing a token', () => {
    expect(paths['/health']?.get?.security).toEqual([])
    expect(paths['/intake/{key}']?.post?.security).toEqual([])
    expect(paths['/me']?.get?.security).toBeUndefined()
  })
})
