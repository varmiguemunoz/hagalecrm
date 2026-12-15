import type { INestApplication } from '@nestjs/common'
import helmet from 'helmet'
import { env } from '@/config/env'
import { setupApiDocs } from '@/config/api-docs'
import { corsFor } from '@/config/cors'

export function configureApp(app: INestApplication) {
  app.use(helmet())
  app.enableCors(corsFor(env.FRONTEND_URL))
  app.enableShutdownHooks()
  setupApiDocs(app)
}
