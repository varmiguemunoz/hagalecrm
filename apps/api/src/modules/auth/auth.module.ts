import { Module } from '@nestjs/common'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { SetMyPhone } from '@/modules/auth/application/set-my-phone'
import { SyncUser } from '@/modules/auth/application/sync-user'
import { ClerkIdentityProvider } from '@/modules/auth/adapters/identity-provider.clerk'
import { IDENTITY_PROVIDER } from '@/modules/auth/ports/identity-provider'
import { ClerkSessionVerifier } from '@/modules/auth/adapters/session-verifier.clerk'
import { SESSION_VERIFIER } from '@/modules/auth/ports/session-verifier'
import { MongoUserRepository } from '@/modules/auth/adapters/user.repository.mongo'
import { USER_REPOSITORY } from '@/modules/auth/ports/user.repository'
import { USER_MODEL, UserSchema } from '@/modules/auth/adapters/user.schema'
import { ClerkWebhookController } from '@/modules/auth/http/clerk-webhook.controller'
import { MeController } from '@/modules/auth/http/me.controller'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { APP_GUARD } from '@nestjs/core'
import { ClerkAuthGuard } from '@/modules/auth/http/clerk-auth.guard'
import { MongooseModule } from '@nestjs/mongoose'

@Module({
  imports: [MongooseModule.forFeature([{ name: USER_MODEL, schema: UserSchema }]), WorkspacesModule],
  controllers: [ClerkWebhookController, MeController],
  providers: [
    EnsureUser,
    SetMyPhone,
    SyncUser,
    { provide: IDENTITY_PROVIDER, useClass: ClerkIdentityProvider },
    { provide: SESSION_VERIFIER, useClass: ClerkSessionVerifier },
    { provide: USER_REPOSITORY, useClass: MongoUserRepository },
    { provide: APP_GUARD, useClass: ClerkAuthGuard },
  ],
  exports: [EnsureUser, USER_REPOSITORY],
})
export class AuthModule {}
