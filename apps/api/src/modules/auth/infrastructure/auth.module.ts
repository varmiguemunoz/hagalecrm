import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { MongooseModule } from '@nestjs/mongoose'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { SyncUser } from '@/modules/auth/application/sync-user'
import { IDENTITY_PROVIDER, type IdentityProvider } from '@/modules/auth/domain/identity-provider'
import { SESSION_VERIFIER } from '@/modules/auth/domain/session-verifier'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { ClerkIdentityProvider } from './clerk/clerk-identity.provider'
import { ClerkSessionVerifier } from './clerk/clerk-session.verifier'
import { ClerkAuthGuard } from './http/clerk-auth.guard'
import { ClerkWebhookController } from './http/clerk-webhook.controller'
import { MeController } from './http/me.controller'
import { MongoUserRepository } from './persistence/mongo-user.repository'
import { USER_MODEL, UserSchema } from './persistence/user.schema'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [MongooseModule.forFeature([{ name: USER_MODEL, schema: UserSchema }]), OrganizationsModule],
  controllers: [MeController, ClerkWebhookController],
  providers: [
    { provide: APP_GUARD, useClass: ClerkAuthGuard },
    { provide: USER_REPOSITORY, useClass: MongoUserRepository },
    { provide: IDENTITY_PROVIDER, useClass: ClerkIdentityProvider },
    { provide: SESSION_VERIFIER, useClass: ClerkSessionVerifier },
    {
      provide: EnsureUser,
      inject: [USER_REPOSITORY, IDENTITY_PROVIDER, UNIT_OF_WORK],
      useFactory: (users: UserRepository, identityProvider: IdentityProvider, unitOfWork: UnitOfWork) =>
        new EnsureUser(users, identityProvider, unitOfWork),
    },
    {
      provide: SyncUser,
      inject: [USER_REPOSITORY, UNIT_OF_WORK],
      useFactory: (users: UserRepository, unitOfWork: UnitOfWork) => new SyncUser(users, unitOfWork),
    },
  ],
  exports: [EnsureUser, USER_REPOSITORY],
})
export class AuthModule {}
