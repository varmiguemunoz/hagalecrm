import type { INestApplication } from '@nestjs/common'
import { getConnectionToken } from '@nestjs/mongoose'
import { Test } from '@nestjs/testing'
import type { Connection } from 'mongoose'
import { AppModule } from '@/app.module'
import { IDENTITY_PROVIDER } from '@/modules/auth/domain/identity-provider'
import { SESSION_VERIFIER } from '@/modules/auth/domain/session-verifier'
import { fakeIdentityProvider, fakeSessionVerifier } from '@test/support/fake-auth'

export async function createTestApp() {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(SESSION_VERIFIER)
    .useValue(fakeSessionVerifier)
    .overrideProvider(IDENTITY_PROVIDER)
    .useValue(fakeIdentityProvider)
    .compile()

  const app = moduleRef.createNestApplication({ rawBody: true })
  await app.init()
  return app
}

export async function closeTestApp(app: INestApplication) {
  await app.get<Connection>(getConnectionToken()).dropDatabase()
  await app.close()
}
