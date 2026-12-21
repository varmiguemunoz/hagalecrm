import { Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { MongooseModule } from '@nestjs/mongoose'
import { ClerkClient } from '@/modules/auth/clients/clerk.client'
import { ClerkWebhookController } from '@/modules/auth/controllers/clerk-webhook.controller'
import { MeController } from '@/modules/auth/controllers/me.controller'
import { ClerkAuthGuard } from '@/modules/auth/guards/clerk-auth.guard'
import { UserRepository } from '@/modules/auth/repositories/user.repository'
import { USER_MODEL, UserSchema } from '@/modules/auth/schemas/user.schema'
import { UsersService } from '@/modules/auth/services/users.service'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [MongooseModule.forFeature([{ name: USER_MODEL, schema: UserSchema }]), WorkspacesModule],
  controllers: [ClerkWebhookController, MeController],
  providers: [UsersService, UserRepository, ClerkClient, { provide: APP_GUARD, useClass: ClerkAuthGuard }],
  exports: [UsersService, UserRepository],
})
class AuthModule {}

export { AuthModule }
