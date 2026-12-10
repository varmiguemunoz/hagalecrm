import type { INestApplication } from '@nestjs/common'
import helmet from 'helmet'
import { env } from '@/shared/infrastructure/config/env'
import { setupApiDocs } from '@/shared/infrastructure/http/api-docs'
import { corsFor } from '@/shared/infrastructure/http/cors'

export function configureApp(app: INestApplication) {
  app.use(helmet())
  app.enableCors(corsFor(env.FRONTEND_URL))
  app.enableShutdownHooks()
  setupApiDocs(app)
}
