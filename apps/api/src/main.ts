import { NestFactory } from '@nestjs/core'
import { AppModule } from '@/app.module'
import { configureApp } from '@/configure-app'
import { env } from '@/shared/infrastructure/config/env'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true })
  configureApp(app)
  await app.listen(env.PORT)
}

void bootstrap()
