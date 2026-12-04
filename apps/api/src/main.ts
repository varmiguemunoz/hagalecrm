import { NestFactory } from '@nestjs/core'
import helmet from 'helmet'
import { AppModule } from '@/app.module'
import { env } from '@/shared/infrastructure/config/env'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true })
  app.use(helmet())
  app.enableCors({ origin: env.FRONTEND_URL })
  app.enableShutdownHooks()
  await app.listen(env.PORT)
}

void bootstrap()
