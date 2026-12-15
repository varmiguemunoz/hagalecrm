import type { INestApplication } from '@nestjs/common'
import { getConnectionToken } from '@nestjs/mongoose'
import { Test, type TestingModuleBuilder } from '@nestjs/testing'
import type { Connection } from 'mongoose'
import { AppModule } from '@/app.module'
import { configureApp } from '@/config/configure-app'
import { IDENTITY_PROVIDER } from '@/modules/auth/ports/identity-provider'
import { SESSION_VERIFIER } from '@/modules/auth/ports/session-verifier'
import { fakeIdentityProvider, fakeSessionVerifier } from '@test/support/fake-auth'

type CustomizeTestModule = (builder: TestingModuleBuilder) => TestingModuleBuilder

export async function createTestApp(customize: CustomizeTestModule = (builder) => builder) {
  const builder = Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(SESSION_VERIFIER)
    .useValue(fakeSessionVerifier)
    .overrideProvider(IDENTITY_PROVIDER)
    .useValue(fakeIdentityProvider)

  const moduleRef = await customize(builder).compile()
  const app = moduleRef.createNestApplication({ rawBody: true })
  configureApp(app)
  await app.init()
  return app
}

export async function closeTestApp(app: INestApplication) {
  await app.get<Connection>(getConnectionToken()).dropDatabase()
  await app.close()
}
